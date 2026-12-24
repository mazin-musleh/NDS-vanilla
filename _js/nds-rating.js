/* NDS.Rating — public surface
 * Rides: nds-validation (the group's rule) · nds-field (a form reset restores the score) · nds-form (validate shows
 *   the outcome)
 * Requires:
 *   .nds-rating needs .nds-rating-star — there is nothing to show
 * Methods:
 *   NDS.Rating.init()              scan + initialize .nds-rating
 *   NDS.Rating.create(el)           instance one rating (returns the live one if there is
 *                                   already one)
 *   NDS.Rating.validate(el, opts)   the rating group's check → {valid, message, rating}; opts {showMessage}
 *   NDS.Rating.destroy(el)          undo create()
 *   NDS.Rating.enable(el)           build it if needed, then take it out of disabled
 *   NDS.Rating.getValue(el)         the score (0 for none, '' on a missed ref); el is the rating, its group or the hidden input
 *   NDS.Rating.setValue(el, value)  set the score (fires the event) → true; false when not 0..max or a missed ref
 *   NDS.Rating.clear(el)            no stars (0), fires the event → true; false on a missed ref
 *   instance.setValue(v)            set the rating (fires the event) → true; false when not 0..max
 *   instance.getValue()             the current value
 *   instance.clear()                no stars (0)
 *   instance.enable() / .disable()
 *   instance.isDisabled()           true for a disabled group or fieldset around it too
 *   instance.destroy()
 * Events (bubble from the .nds-rating):
 *   nds:rating:change   detail {rating, value, element} — on every pick that changes the value
 * Hooks:
 *   data-rating   the current value on the root; the component writes the new value back
 *                 here on every pick, and follows a value your code writes here (no event)
 *   data-rating-value   a hidden input in the root or its .nds-form-group: the component
 *                 writes the score into it (0 for none), so it posts with the form; a form
 *                 reset restores the first score. With no data-rating, the first score is
 *                 the input's. User Feedback shares the hook
 *   written by the component: data-value on each .nds-rating-star (its 1-based position);
 *                 on a display rating, role img and its score as the name, or aria-hidden
 *                 inside a button or a link; on an interactive one, role radiogroup, and on
 *                 each star role radio, aria-checked and one tab stop; aria-required in a
 *                 required group; data-state="preview" on the root and the stars up to the
 *                 hovered one; disabled on the stars and the hidden input
 * Gotchas:
 *   - Interactive mode is auto-detected: <button> stars on a root that is not disabled
 *     gain data-state="interactive". Non-button stars stay display-only.
 *   - The stars show the score rounded to the nearest half: 4.2 is 4, 4.3 is 4.5, 4.8 is 5.
 *   - On an interactive rating the arrow keys pick the next or previous score. Up is more, down is less.
 *   - A first score outside 0..max shows as the nearest end.
 *   - In a group with an average and a vote, the hidden input and the required check are the vote's.
 *   - Ratings added to or removed from the page are wired and torn down automatically.
 *   - The instance lives on the element as el.ndsRating.
 */
(() => {
  'use strict';

  // English defaults; the assets/i18n/{lang}.json pack overrides them.
  const strings = NDS.i18n.getStrings('rating', {
    stars: { one: '{n} star', other: '{n} stars' },
    score: '{n} of {total}',
    rating_required: 'Please choose a rating',
  });

  // State helpers — delegated to NDS.state (nds-core.js)
  const { add: addState, remove: removeState, has: hasState } = NDS.state;

  const DISABLED_GROUP = ':is(.nds-form-group, .nds-form-container)[data-state~="disabled"]';

  // The stars and inputs this file disabled: a group that lets go leaves the author's own disabled ones.
  const heldParts = new WeakSet();

  // The group's own rating: the one with buttons, whatever average sits beside it.
  const findGroupRating = (group) => group.querySelector('button.nds-rating-star')?.closest('.nds-rating') || group.querySelector('.nds-rating');

  class NdsRating {
    constructor(element) {
      this.rating = element;
      this._currentRating = parseFloat(element.dataset.rating ?? this._findValueInput()?.value) || 0;
      this._startRating = this._currentRating;
      this._setupStars();
    }

    // At create, and again when a framework re-renders the stars.
    _setupStars() {
      this._stars = this.rating.querySelectorAll('.nds-rating-star');
      if (!this._stars.length) return;
      if (this._isButtons && this._stars[0].tagName !== 'BUTTON') this._cleanupRadios();
      this._isButtons = this._stars[0].tagName === 'BUTTON';
      // From the attribute: stars that arrive in steps must not lower the score for good.
      this._currentRating = this._toScore(this.rating.dataset.rating ?? this._currentRating);
      if (this._isButtons) this._setupRadios();
      for (let i = 0; i < this._stars.length; i++) this._stars[i].dataset.value = i + 1;
      this._labelScore();
      this._syncValue();
      if (hasState(this.rating, 'interactive') && !hasState(this.rating, 'disabled')) this._addListeners();
      this._syncDisabled();
      this._hidePreview();
      this._syncVisualState();
    }

    // Interactive stars are radios: one tab stop, and the picked one is announced as checked.
    _setupRadios() {
      const role = this.rating.getAttribute('role');
      if (!role || role === 'img') this.rating.setAttribute('role', 'radiogroup');
      // Span stars were here before: their score is not the group's name.
      if (this.rating.dataset.i18nAriaLabel === 'rating.score') ['aria-label', 'data-i18n-aria-label', 'data-i18n-vars'].forEach((name) => this.rating.removeAttribute(name));
      const group = this.rating.closest('.nds-form-group');
      if (group && NDS.validation.isRequired(group)) this.rating.setAttribute('aria-required', 'true');
      for (let i = 0; i < this._stars.length; i++) {
        this._stars[i].setAttribute('role', 'radio');
        strings.set(this._stars[i], 'aria-label', 'stars', { n: i + 1 });
      }
      if (!hasState(this.rating, 'disabled')) addState(this.rating, 'interactive');
    }

    // The buttons became spans: an average again, not a vote.
    _cleanupRadios() {
      this._removeListeners();
      removeState(this.rating, 'interactive');
      if (this.rating.getAttribute('role') === 'radiogroup') this.rating.removeAttribute('role');
      this.rating.removeAttribute('aria-required');
    }

    _addListeners() {
      if (this.abortController) return;
      this.abortController = new AbortController();
      const signal = this.abortController.signal;
      const listen = (type, fn, capture = false) => this.rating.addEventListener(type, (e) => {
        const star = e.target.closest('.nds-rating-star');
        if (star && !this._isHeld() && !star.matches(':disabled')) fn(+star.dataset.value, e);
      }, { capture, signal });

      listen('click', (value) => this._setRating(value));
      listen('mouseenter', (value) => this._showPreview(value), true);
      this.rating.addEventListener('mouseleave', () => this._hidePreview(), { capture: true, signal });
      listen('keydown', (value, e) => this._handleKeyboard(e, value));
    }

    // Looked up at each use: a rating can join its group after create().
    // ponytail: one input per group; two ratings with buttons in one .nds-form-group share the first.
    _findValueInput() {
      const own = this.rating.querySelector('input[data-rating-value]');
      const group = this.rating.closest('.nds-form-group');
      if (own || !group) return own;
      const isVote = !!this.rating.querySelector('button.nds-rating-star');
      return isVote || findGroupRating(group) === this.rating ? group.querySelector('input[data-rating-value]') : null;
    }

    // Through NDS.setValue, so a framework binding on the input hears it.
    _syncValue() {
      const input = this._findValueInput();
      const value = String(this._currentRating);
      if (input && input.value !== value) NDS.setValue(input, value);
    }

    _removeListeners() {
      this.abortController?.abort();
      this.abortController = null;
      this._hidePreview();
    }

    destroy() {
      this._removeListeners();
      if (this._isButtons) removeState(this.rating, 'interactive');
      if (this.rating.ndsRating === this) delete this.rating.ndsRating;   // create() then builds a fresh one
    }

    // A number inside 0..max; the stars may still be on their way.
    _toScore(value) {
      const score = parseFloat(value) || 0;
      return this._stars.length ? Math.min(Math.max(score, 0), this._stars.length) : score;
    }

    _setRating(value) {
      // The pick is made: the stars show the score, also while the pointer stays.
      this._hidePreview();
      if (value === this._currentRating) return;
      this.rating.dataset.rating = value;
      this._showRating(value);

      this.rating.dispatchEvent(new CustomEvent('nds:rating:change', {
        detail: { rating: value, value, element: this.rating },
        bubbles: true
      }));
    }

    _showRating(value) {
      this._currentRating = value;
      this._syncValue();
      this._labelScore();
      this._syncVisualState();
    }

    // data-rating as page code or a framework wrote it; the component's own write is already the score.
    _syncFromAttribute() {
      const value = this._toScore(this.rating.dataset.rating);
      if (this.rating.hasAttribute('data-rating') && value !== this._currentRating) this._showRating(value);
    }

    // An average with no input is not a form field.
    _resetValue() {
      if (this._isButtons || this._findValueInput()) this._setRating(this._toScore(this._startRating));
    }

    // A display rating reads as one image with its score: "3.5 of 5".
    _labelScore() {
      if (this._isButtons || !this._stars.length) return;
      // In a button or a link, the control's own text names the score.
      if (this.rating.parentElement?.closest('button, a')) { this.rating.setAttribute('aria-hidden', 'true'); return; }
      if (!this.rating.hasAttribute('role')) this.rating.setAttribute('role', 'img');
      strings.set(this.rating, 'aria-label', 'score', { n: this._currentRating, total: this._stars.length });
    }

    _showPreview(value) {
      addState(this.rating, 'preview');
      for (let i = 0; i < this._stars.length; i++) {
        if (i < value) addState(this._stars[i], 'preview');
        else removeState(this._stars[i], 'preview');
      }
    }

    _hidePreview() {
      if (!hasState(this.rating, 'preview')) return;
      removeState(this.rating, 'preview');
      for (let i = 0; i < this._stars.length; i++) {
        removeState(this._stars[i], 'preview');
      }
    }

    _syncVisualState() {
      // The nearest half: 4.2 is 4 stars, 4.3 to 4.7 four and a half, 4.8 five.
      const halves = Math.round(this._currentRating * 2);
      const whole = Math.floor(halves / 2);
      const hasHalf = halves % 2 === 1;

      for (let i = 0; i < this._stars.length; i++) {
        const states = [];
        if (i < whole) states.push('selected');
        if (hasHalf && i === whole) states.push('half');

        // Preserve preview state if present
        if (hasState(this._stars[i], 'preview')) states.push('preview');

        NDS.state.set(this._stars[i], ...states);
        if (!this._isButtons) continue;
        // The tab stop is the checked star, or the first while none is.
        this._stars[i].setAttribute('aria-checked', String(i === whole - 1));
        this._stars[i].tabIndex = i === Math.max(whole - 1, 0) ? 0 : -1;
      }
    }

    _handleKeyboard(e, value) {
      // Alt+Left is the browser's Back.
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const index = value - 1;
      const isRtl = NDS.isRtl;
      const last = this._stars.length - 1;
      // An arrow both moves and picks, as on radios; Up is more, as on a slider.
      const pick = (i) => { if (i < 0 || i > last) return; this._setRating(i + 1); this._stars[i].focus(); };

      switch(e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          this._setRating(value);
          break;

        case 'ArrowRight':
          e.preventDefault();
          pick(isRtl ? index - 1 : index + 1);
          break;

        case 'ArrowLeft':
          e.preventDefault();
          pick(isRtl ? index + 1 : index - 1);
          break;

        case 'ArrowUp':
          e.preventDefault();
          pick(index + 1);
          break;

        case 'ArrowDown':
          e.preventDefault();
          pick(index - 1);
          break;

        case 'Home':
          e.preventDefault();
          pick(0);
          break;

        case 'End':
          e.preventDefault();
          pick(last);
          break;
      }
    }

    getValue() {
      return this._currentRating;
    }

    setValue(value) {
      // Number, not parseFloat: '3abc' is refused, as in 1.12; '' and null are no score.
      const n = typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN;
      if (!(n >= 0 && n <= this._stars.length)) return false;
      this._setRating(n);
      return true;
    }

    clear() {
      return this.setValue(0);
    }

    // Disabled by its own state or by a group around it.
    _isHeld() {
      return hasState(this.rating, 'disabled') || !!this.rating.closest(DISABLED_GROUP);
    }

    // The hidden input too: a disabled field posts nothing.
    _getParts() {
      const input = this._findValueInput();
      return input ? [...this._stars, input] : [...this._stars];
    }

    _syncDisabled() {
      const held = this._isHeld();
      this._getParts().forEach((part) => {
        if (held === !!part.disabled) return;
        if (held) heldParts.add(part);
        else if (!heldParts.delete(part)) return;
        part.disabled = held;
      });
      for (let i = 0; i < this._stars.length; i++) NDS.aria.disabled(this._stars[i], this._stars[i].disabled || null);
      if (held) this._hidePreview();
    }

    enable() {
      removeState(this.rating, 'disabled');
      if (this._isButtons) addState(this.rating, 'interactive');
      if (hasState(this.rating, 'interactive')) this._addListeners();
      // Stars the page shipped disabled too.
      this._getParts().forEach((part) => { if (part.disabled) heldParts.add(part); });
      this._syncDisabled();
    }

    disable() {
      addState(this.rating, 'disabled');
      this._syncDisabled();
    }

    isDisabled() {
      return this._isHeld() || !!this._stars[0]?.matches(':disabled');
    }
  }

  const create = (element) => {
    element = NDS.resolveElement(element);
    return element && (element.ndsRating || (element.ndsRating = new NdsRating(element)));
  };

  function setupRatings() {
    document.querySelectorAll('.nds-rating').forEach(create);
  }

  // The rating from itself, an element inside it, or the group that holds it (the hidden input's).
  const findRating = (element) => {
    element = NDS.resolveElement(element);
    const group = element?.closest?.('.nds-form-group');
    const root = element?.closest?.('.nds-rating')
      || (element !== group && element?.querySelector?.('.nds-rating'))
      || (group && findGroupRating(group));
    return root ? create(root) : null;
  };

  // The field's check: NDS.validation runs it at submit, validate(el) is its public face.
  // The stars are buttons, not form controls: the score lives on the .nds-rating root. Zero = nothing picked.
  const checkField = (group) => {
    const rating = group.matches('.nds-rating') ? group : findGroupRating(group);
    const value = rating ? (rating.ndsRating ? rating.ndsRating.getValue() : Number(rating.dataset.rating) || 0) : 0;
    const valid = !NDS.validation.isRequired(group) || value > 0;
    return { valid, message: valid ? '' : strings.text('rating_required'), empty: value === 0, rating: value };
  };
  // The stars are buttons, so focus lands on the first one.
  NDS.validation.addRule('.nds-form-group[data-min-checked], .nds-form-group[data-max-checked], .nds-form-group[data-required], .nds-form-group.nds-required',
    (group) => (group.querySelector('.nds-rating') ? Object.assign(checkField(group), { focus: findGroupRating(group).querySelector('.nds-rating-star') }) : null),
    { on: ['nds:rating:change'] });

  NDS.Rating = {
    init: setupRatings,
    validate: (el, opts) => NDS.Form.validateField(NDS.resolveElement(el)?.closest('.nds-form-group') || el, checkField, opts),
    create,
    destroy: (element) => NDS.resolveElement(element)?.ndsRating?.destroy(),
    enable: (el) => { create(el)?.enable(); },
    getValue: (el) => findRating(el)?.getValue() ?? '',
    setValue: (el, value) => findRating(el)?.setValue(value) ?? false,
    clear: (el) => findRating(el)?.clear() ?? false,
  };

  // Set up again too: one created off the page now has its group.
  NDS.onDomAdd('.nds-rating', (nodes) => nodes.forEach((el) => (el.ndsRating ? el.ndsRating._setupStars() : create(el))));

  NDS.onDomRemove('.nds-rating', (nodes) => nodes.forEach((el) => el.ndsRating?.destroy()));

  NDS.onChildrenChange('.nds-rating', (nodes) => nodes.forEach((el) => el.ndsRating?._setupStars()));

  NDS.onAttributeChange('.nds-rating', ['data-rating'], (nodes) => nodes.forEach((el) => el.ndsRating?._syncFromAttribute()));

  const forEachIn = (root, fn) => root.querySelectorAll('.nds-rating').forEach((el) => { if (el.ndsRating) fn(el.ndsRating); });

  NDS.state.onToggle('disabled', '.nds-form-group, .nds-form-container', (group) => forEachIn(group, (rating) => rating._syncDisabled()));

  // The browser restores the form after the reset event; a hidden input keeps what JS wrote.
  NDS.field.onReset(document, (form) => forEachIn(form, (rating) => rating._resetValue()));
})();
