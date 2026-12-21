/* NDS.Backdrop — public surface (internal: the dim layer of Main Nav, Side Menu and the Image Popup Viewer; a page uses Modal, Panel or Drawer)
 * Rides: (none — base component)
 * Methods:
 *   NDS.Backdrop.show(config)   raise the shared overlay and become its owner; returns a
 *                               handle for hide(). config {zIndex, onClick, onShow, onHide,
 *                               preventScroll, escapeClose, clickToClose, replace}
 *   NDS.Backdrop.hide(handle?)  release your turn — the previous owner takes the overlay
 *                               back, or it tears down when you were the last. With the
 *                               handle show() returned, only that turn goes, even when
 *                               another owner sits on top
 *   NDS.Backdrop.isActive()     is the overlay up?
 * Events:
 *   (none — pass onShow / onHide / onClick in the config instead)
 * Hooks:
 *   (none — there is nothing to author; the element is built on the first show())
 * Gotchas:
 *   - ONE overlay serves the whole page and show()/hide() form a STACK. Every show()
 *     needs its own hide(), or the layer underneath never gets its config back.
 *   - There is no init(): the component is not loader-registered. It builds its DOM on
 *     the first show().
 *   - config.replace swaps the CURRENT owner in place instead of stacking — for handing
 *     the overlay between sibling flyouts with no flicker. Pass your handle as replace to
 *     swap your own turn when another owner may sit above it.
 *   - preventScroll, escapeClose and clickToClose all default to true.
 *   - onClick is what ESC and an outside click call: no handler means no dismiss.
 *   - onShow runs when the overlay first goes up, onHide when it is gone. A stacked or replaced
 *     turn gets neither callback.
 *   - The page locks when any owner sets preventScroll, and unlocks with the last owner.
 */
(function () {
  'use strict';

  // Single shared backdrop element
  let backdropElement = null;
  // Ownership stack — nested consumers (a nav flyout → another) push their config; when
  // the top consumer hides, the prior owner's config (zIndex, onClick,
  // listeners) is restored so the backdrop returns to serving the layer
  // beneath. A counter alone would keep the backdrop up but leave it stuck on
  // the last-in config, orphaning the underlying owner's dismiss handler.
  let stack = []; // non-empty = the overlay is up
  let locked = false; // the lock is taken a beat after show(); a hide() before it has none to give back
  let showTimer = null; // a hide() cancels it, so a quick show → hide → show cannot lock twice

  const getTopConfig = () => stack[stack.length - 1];

  // One lock for the whole stack, taken for any owner that asks and kept until the last one leaves.
  function syncLock() {
    if (locked || !stack.some((config) => config.preventScroll)) return;
    NDS.scrollLock.lock();
    locked = true;
  }

  /**
   * Initialize backdrop element (created once)
   */
  function setupBackdrop() {
    if (backdropElement) return;

    backdropElement = document.createElement('div');
    backdropElement.className = 'nds-backdrop';
    backdropElement.setAttribute('data-nds-backdrop', 'true');
    document.body.appendChild(backdropElement);
  }

  /**
   * Handle backdrop click
   */
  function handleClick(e) {
    const topConfig = getTopConfig();
    if (e.target === backdropElement && topConfig?.onClick) {
      topConfig.onClick();
    }
  }

  /**
   * Handle ESC key
   */
  function handleEscape(e) {
    const topConfig = getTopConfig();
    // defaultPrevented: a Modal above handled it. A modal dialog above (NDS.dialog's stamp) owns
    // Escape even when its listener runs after this one.
    if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[data-nds-modal]') && topConfig?.onClick) {
      topConfig.onClick();
    }
  }

  // Rebind listeners and zIndex to the current top-of-stack config. Called on
  // every push and after every non-terminal pop so the backdrop always speaks
  // for its actual current owner.
  let topAbortController = null; // the current owner's listeners; replaced on every syncTop()
  function syncTop() {
    const topConfig = getTopConfig();
    if (!topConfig) return;
    topAbortController?.abort();
    topAbortController = new AbortController();
    const { signal } = topAbortController;
    backdropElement.style.zIndex = topConfig.zIndex;
    if (topConfig.clickToClose) {
      backdropElement.addEventListener('click', handleClick, { signal });
    }
    if (topConfig.escapeClose) {
      document.addEventListener('keydown', handleEscape, { signal });
    }
  }

  /**
   * Show backdrop with config
   */
  function show(config = {}) {
    setupBackdrop();

    // Set config defaults
    const newConfig = {
      zIndex: config.zIndex || 1100,
      onClick: config.onClick || null,
      onShow: config.onShow || null,
      onHide: config.onHide || null,
      preventScroll: config.preventScroll !== false,
      escapeClose: config.escapeClose !== false,
      clickToClose: config.clickToClose !== false
    };

    const wasActive = stack.length > 0;
    // replace: swap the current top-of-stack owner in place (atomic hand-off),
    // instead of stacking on top. Used by mainnav to switch owners between
    // sibling flyouts without a tear-down/re-init flicker.
    // A handle as replace swaps that turn where it sits, so an owner above it stays on top.
    const at = !config.replace || !wasActive ? -1
      : config.replace === true ? stack.length - 1 : stack.indexOf(config.replace);
    if (at !== -1) stack.splice(at, 1, newConfig);
    else stack.push(newConfig);
    syncTop();

    if (wasActive) {
      // Still fading in, the first owner's timer takes the lock.
      if (NDS.state.has(backdropElement, 'active')) syncLock();
      return newConfig;
    }

    // First time showing - set up everything
    // Show backdrop — delay active state and scroll lock after component transition
    backdropElement.style.display = 'block';
    const speed = NDS.transitionSpeed();
    showTimer = setTimeout(() => {
      NDS.state.set(backdropElement, 'active');
      syncLock();
    }, speed);

    // Call onShow callback
    if (newConfig.onShow) {
      newConfig.onShow();
    }
    return newConfig;
  }

  /**
   * Hide backdrop
   */
  function hide(handle) {
    if (!stack.length || !backdropElement) return;
    if (handle && handle !== getTopConfig()) {
      // An owner under the top leaves: the top keeps the overlay. A replaced turn is gone already.
      const i = stack.indexOf(handle);
      if (i !== -1) stack.splice(i, 1);
      return;
    }

    const popped = stack.pop();

    // If a prior owner is still on the stack, hand control back to it —
    // don't tear down.
    if (stack.length > 0) {
      syncTop();
      return;
    }

    // Last owner leaving — full teardown
    topAbortController?.abort();
    topAbortController = null;
    clearTimeout(showTimer);

    // Remove active state — CSS handles opacity/blur removal
    NDS.state.clear(backdropElement);

    // Restore scroll immediately
    if (locked) {
      NDS.scrollLock.unlock();
      locked = false;
    }

    // Clean up display after component transition
    const speed = NDS.transitionSpeed();
    setTimeout(() => {
      if (stack.length) return;
      backdropElement.style.display = '';
      if (popped?.onHide) popped.onHide();
    }, speed);
  }

  /**
   * Check if backdrop is active
   */
  function isActive() {
    return stack.length > 0;
  }

  // Public API. Backdrop is not loader-registered — it is consumed on demand
  // by mainnav / sidemenu / ipv via show()/hide(), and lazily builds
  // its DOM on the first show(). No init() entry point.
  NDS.Backdrop = {
    show,
    hide,
    isActive: isActive
  };

})();
