/* NDS.FormattedInput — public surface (a .nds-formatted field: the class on the .nds-form-container, and its
 * data-format there: a built-in kind (phone, national-id, iban, plate, vat), a name addFormat() added, or a slot
 * format of its own; the field's input is the one its .nds-form-control holds)
 * Rides: nds-field (its part) · nds-typing (group) · nds-dropmenu (a phone's country picker)
 * Methods:
 *   NDS.FormattedInput.isNationalId(str, country) / .isIban(str)   the checks behind national-id / iban;
 *                                     country defaults to SA, and one with no rule passes
 *   NDS.FormattedInput.addIdRule(country, { check(value), digits, length })   a national ID rule for a
 *                                     country ("AE"): check gets the clean value; digits, digits only (else
 *                                     capitals and digits); length, the most characters. Replaces one set before
 *   NDS.FormattedInput.addFormat(name, { format, check(value), message })   a named format, for
 *                                     data-format="name": format, its slots; check gets the value the form
 *                                     submits and returns true when it is valid; message, shown when it is not
 *                                     ("Invalid value" by default). Replaces one set before; refuses a built-in kind
 *   NDS.FormattedInput.getValue(el)   the value the form submits (no group spaces, a phone in E.164, a plate in
 *                                     Latin); el is the .nds-formatted container or its input; '' on a missed ref
 *   NDS.FormattedInput.setValue(el, text)   write the text like a user; the field formats it, and an invalid
 *                                     one gets the usual invalid status. false only on a missed ref
 *   NDS.FormattedInput.clear(el)      empty the field
 * Events:
 *   nds:phone:change            detail {value, countryCode, nationalNumber} — from a phone field's input,
 *                               when the number it submits changes (typing, a paste, a country pick, a reset)
 * Hooks:
 *   data-format on a .nds-formatted field's container: phone, national-id, iban, plate, vat, or its slots (0 a digit, A a capital, a a small letter,
 *   * a letter or a digit as typed, ح an Arabic letter: "AA-0000", "ححح 0000"), or the name of one addFormat()
 *   added ("card": small letters, digits and dashes, with a letter other than a)
 *   data-groups on a phone field's container, or on each item of its country picker: the groups the
 *   number shows (0 a digit: "00 000 0000"); an item without one shows the number as typed
 *   a hidden input in a phone field's .nds-prefix: its value is the code the phone submits before its
 *   number ("+966"); a country picker's is the one Dropmenu writes, from the picked item's data-value
 *   data-country on any element, <html> for the site ("AE"): the country a national ID and an IBAN
 *   inside it follow; the nearest wins, SA without one; "any" takes an ID of any country, unchecked
 *   data-vehicle="motorcycle" on a plate field's container: 1 or 2 letters and 1 to 3 digits (a car: 3 and 4)
 *   data-submit="arabic" on a plate field's container: it submits Arabic letters ("أبح1234")
 *   lang on a plate field's .nds-form-control (or its input): "ar" flips the row and shows the Arabic letters
 *   apart with Arabic digits, right to left ("أ ب ح ١٢٣٤"); any other, the Latin ones ("ABJ 1234").
 *   Without it, the first letter typed picks the script, and the field writes it as lang on its .nds-form-control;
 *   empty, the page's lang applies
 * Gotchas:
 *   - Layers: NDS.typing shapes the text; Date Picker and Time Picker add a picker menu; this file is a
 *     formatted field with no picker. A type part of the form field: no init() and no loader entry.
 *   - national-id and iban stamp setCustomValidity on input (and at init), so the
 *     checksum fails the field through checkValidity like any native rule. A pattern on the same
 *     input is redundant.
 *   - iban shows groups of four (letters only in the country; an SA one is 22 digits after it), and a phone with data-groups or a slot format shows its groups: input.value
 *     holds the spaces; a submit and new FormData(form) send the value without them. Inserts go
 *     through this file there, and a maxlength shorter than the format is removed: the format sets the most.
 *   - A phone with a code fails a full number of a country it does not take ("Country code not accepted").
 *   - A phone with a code drops its leading 0 (not +39/+378/+379) and a typed or pasted
 *     "+966…" (another country its picker lists picks that country), and submits E.164
 *     ("+966551234567"); without one it keeps the number as typed, 0 included, up to 15 digits. The code joins in the formdata event only: input.value keeps the
 *     local number, so code reading it (jQuery serialize(), framework state) gets no code: it
 *     listens for nds:phone:change instead.
 *   - A national ID of a country with no rule keeps capitals and digits and checks nothing; SA's rule ships.
 *     An IBAN starting with a digit gets the country's letters, SA's by default.
 *   - A phone with data-groups, or a slot or named format, fails a value that leaves a slot empty ("Incomplete
 *     value"), and so does a phone's unfinished code ("+96"); a pattern on its input adds a rule, checked on the value as shown, separators included.
 *   - plate takes the 17 letters of a Saudi plate in either script (ا for أ, ي for ى, ه for هـ) and
 *     shows them in its script (see lang); letters always come before digits. It submits the Latin letters, then the
 *     digits ("ABJ1234"), and fails a value with no letter or no digit ("Incomplete value"). Without a
 *     placeholder, it writes one that follows its letters and vehicle ("ABJ 1234", "أ ب ١٢٣").
 *   - vat takes a Saudi VAT number: 15 digits, the first and the last 3 ("Invalid VAT number"). Its check
 *     digit's rule is not published, so the field cannot check it.
 *   - A data-format name not added yet keeps the value as typed, unchecked; addFormat() then shapes the fields
 *     that name it. A full value that fails check() shows the format's message; an empty slot shows "Incomplete value" first.
 *   - NDS.Form.refresh() re-stamps the field: a phone sends nds:phone:change when its number changed
 *     (a full number may pick its country).
 */

(function () {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    var strings = NDS.i18n.getStrings('formatted-input', {
        invalid_national_id: 'Invalid national ID number',
        invalid_iban:        'Invalid IBAN',
        invalid_vat:         'Invalid VAT number',
        country_code:        'Country code not accepted',
        incomplete:          'Incomplete value',
        invalid:             'Invalid value',
    });

    // Saudi national ID / iqama: 10 digits, first 1 or 2, Luhn check digit.
    function isSaudiId(value) {
        if (!/^[12]\d{9}$/.test(value)) return false;
        var sum = 0;
        for (var i = 0; i < 10; i++) {
            var digit = +value[i];
            if (i % 2 === 0) { digit *= 2; if (digit > 9) digit -= 9; }
            sum += digit;
        }
        return sum % 10 === 0;
    }

    // National ID rules by country: check(value) on the clean value; digits, digits only (else capitals
    // and digits); length, the most characters. A country without one keeps capitals and digits, unchecked.
    var idRules = new Map([['SA', { check: isSaudiId, digits: true, length: 10 }]]);

    function addIdRule(country, rule) {
        country = String(country).toUpperCase();
        if (!/^[A-Z]{2}$/.test(country) || !rule || typeof rule.check !== 'function') {
            console.warn('NDS FormattedInput: addIdRule needs a two-letter country and a check function');
            return;
        }
        idRules.set(country, rule);
        // A field already stamped takes the new rule.
        document.querySelectorAll('.nds-formatted[data-format="national-id"] .nds-form-control > input').forEach(function(input) {
            if (getKind(input) === 'national-id' && getCountry(input) === country) stampIdentifier(input, { quiet: true });
        });
    }

    // Named formats (data-format="card"): a slot format and an optional check of the value the form submits. A
    // name is small letters, digits and dashes with a letter other than a, so it never reads as a slot format.
    var formats = new Map();
    function isFormatName(text) { return /^[a-z][a-z\d]*(-[a-z\d]+)*$/.test(text) && /[b-z]/.test(text); }

    // Built in: a Saudi VAT number, 15 digits, the first and the last 3. Its check digit's rule is not published.
    formats.set('vat', {
        format: '000000000000000',
        check: function(value) { return /^3\d{13}3$/.test(value); },
        get message() { return strings.text('invalid_vat'); },
    });
    var builtInFormats = Array.from(formats.keys());

    function addFormat(name, rule) {
        if (presets.indexOf(name) >= 0 || builtInFormats.indexOf(name) >= 0) {
            console.warn('NDS FormattedInput: "' + name + '" is built in; addFormat takes another name');
            return;
        }
        if (!isFormatName(String(name)) || !rule || typeof rule.format !== 'string' || (rule.check && typeof rule.check !== 'function')) {
            console.warn('NDS FormattedInput: addFormat needs a name of small letters and dashes ("card") and a format');
            return;
        }
        formats.set(name, rule);
        // A field already on the page takes it: until now it kept its value as typed.
        document.querySelectorAll('.nds-formatted[data-format="' + name + '"] .nds-form-control > input').forEach(function(input) {
            if (getKind(input) === 'formatted') stampIdentifier(input, { quiet: true });
        });
    }

    // A field's data-format that is no built-in kind: a named format's rule, or { format } for a slot format of its own.
    // Null: none, or a name not added yet.
    var warnedNames = new Set();
    function getFormatRule(input) {
        var written = input.closest('.nds-form-container').getAttribute('data-format');
        if (!written) return null;
        if (!isFormatName(written)) return { format: written };
        // A slot format with small fixed letters looks like a name, and shapes nothing.
        if (!formats.has(written) && written.indexOf('00') >= 0 && !warnedNames.has(written)) {
            warnedNames.add(written);
            console.warn('NDS FormattedInput: data-format "' + written + '" reads as a name; for a slot format with small fixed letters, add it with addFormat()');
        }
        return formats.get(written) || null;
    }

    function isNationalId(value, country) {
        var rule = idRules.get(String(country || 'SA').toUpperCase());
        return rule ? !!rule.check(value) : true;
    }

    // The country a field's ID and IBAN follow: the nearest data-country (<html> sets the site's), else SA.
    // ANY: an ID of any country, a passport too, unchecked.
    var warnedCountries = new Set();
    function getCountry(input) {
        var el = input.closest('[data-country]:not([data-country=""])');
        var written = el ? el.getAttribute('data-country') : 'SA', country = written.trim().toUpperCase();
        if (/^[A-Z]{2}$/.test(country) || country === 'ANY') return country;
        if (!warnedCountries.has(written)) {
            warnedCountries.add(written);
            console.warn('NDS FormattedInput: data-country "' + written + '" is not a two-letter country code; using SA');
        }
        return 'SA';
    }

    // IBAN: country + check digits, then mod-97 of the rearranged, letters-to-numbers string === 1. A country in
    // IBAN_FORMATS has one length: about 1 short value in 100 passes mod-97 alone.
    function isIban(value) {
        if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(value)) return false;
        var fixed = IBAN_FORMATS[value.slice(0, 2)];
        if (fixed && value.length !== fixed.replace(/ /g, '').length) return false;
        var digits = (value.slice(4) + value.slice(0, 4)).replace(/[A-Z]/g, function (char) { return char.charCodeAt(0) - 55; });
        var remainder = 0;
        for (var i = 0; i < digits.length; i++) remainder = (remainder * 10 + +digits[i]) % 97;
        return remainder === 1;
    }

    // Saudi plates: 17 Arabic letters, each with its Latin twin; a car has 1 to 3 letters and 1 to 4 digits.
    var PLATE_LETTERS = 'أA بB حJ دD رR سS صX طT عE قG كK لL مZ نN هH وU ىV';
    var PLATE_SIZES = Object.freeze({ car: { letters: 3, digits: 4 }, motorcycle: { letters: 2, digits: 3 } });
    // A typed letter, either script, any case → [as the Arabic row shows it, Latin]. ه shows as هـ, as on the plate.
    var plateLetters = {};
    PLATE_LETTERS.split(' ').forEach(function(pair) {
        var letter = [pair[0] === 'ه' ? 'هـ' : pair[0], pair[1]];
        plateLetters[pair[0]] = plateLetters[pair[1]] = plateLetters[pair[1].toLowerCase()] = letter;
    });
    // The letters a keyboard gives for أ and ى.
    var PLATE_ALIASES = 'اأ إأ آأ يى';
    PLATE_ALIASES.split(' ').forEach(function(pair) { plateLetters[pair[0]] = plateLetters[pair[1]]; });

    // A plate's letters, then its digits, from text in any order and script; the caret stays after the same
    // character. Arabic: the letters apart and Arabic digits, as the plate's Arabic row ("أ ب ح ١٢٣٤"); else "ABJ 1234".
    function formatPlate(input, text, caret) {
        var container = input.closest('.nds-form-container');
        var size = PLATE_SIZES[container.getAttribute('data-vehicle') === 'motorcycle' ? 'motorcycle' : 'car'];
        // data-submit="arabic": the letters submit in Arabic, هـ as ه.
        var submitArabic = container.getAttribute('data-submit') === 'arabic';
        var letters = [], digits = '', last = null, lettersBefore = 0, digitsBefore = 0, overflows = false;
        text = NDS.toLatinDigits(text);
        var arabic = isPlateArabic(input, text);
        for (var i = 0; i < text.length; i++) {
            var letter = plateLetters[text[i]];
            if (letter && letters.length < size.letters) letters.push(letter);
            else if (/\d/.test(text[i]) && digits.length < size.digits) digits += text[i];
            else {
                if (i >= caret && (letter || /\d/.test(text[i]))) overflows = true;
                continue;
            }
            if (i >= caret) continue;
            last = letter ? 'letter' : 'digit';
            lettersBefore = letters.length;
            digitsBefore = digits.length;
        }
        var join = function(count) { return letters.slice(0, count).map(function(pair) { return arabic ? pair[0] : pair[1]; }).join(arabic ? ' ' : ''); };
        var shown = join(letters.length), lead = shown && digits ? shown.length + 1 : 0;
        return {
            value: shown + (lead ? ' ' : '') + (arabic ? digits.replace(/\d/g, function(digit) { return String.fromCharCode(0x0660 + +digit); }) : digits),
            caret: last === 'letter' ? join(lettersBefore).length : last === 'digit' ? lead + digitsBefore : 0,
            complete: letters.length > 0 && digits.length > 0,
            submitted: letters.map(function(pair) { return submitArabic ? pair[0][0] : pair[1]; }).join('') + digits,
            arabic: arabic,
            overflows: overflows,
        };
    }

    // A plate's script: the lang the page wrote on its .nds-form-control or input; without one, the first
    // letter typed, and before that the page's lang. The lang syncPlateLang writes on the control is not the page's.
    var ownLangs = new WeakMap();
    function isAutoLang(input) {
        var control = input.closest('.nds-form-control'), written = control.getAttribute('lang');
        return !input.hasAttribute('lang') && (!written || ownLangs.get(control) === written);
    }

    // :lang(ar), as the plate CSS reads it (_form.scss).
    function isPlateArabic(input, text) {
        if (!isAutoLang(input)) return input.matches(':lang(ar)');
        var first = [].find.call(text, function(char) { return plateLetters[char]; });
        if (first) return first.charCodeAt(0) > 127;
        var page = input.closest('.nds-form-control').parentElement;
        return !!page && page.matches(':lang(ar)');
    }

    // An auto field writes its script on its .nds-form-control, so the row flips with it (_form.scss); empty, the page's applies.
    function syncPlateLang(input, shown) {
        if (!isAutoLang(input)) return;
        var control = input.closest('.nds-form-control');
        if (!shown.value) { control.removeAttribute('lang'); ownLangs.delete(control); return; }
        var lang = shown.arabic ? 'ar' : 'en';
        control.setAttribute('lang', lang);
        ownLangs.set(control, lang);
    }

    // A placeholder the page left out shows a sample plate in the field's letters and size ("AB 123").
    var ownPlaceholders = new WeakMap();
    function syncPlatePlaceholder(input, arabic) {
        if (input.placeholder && ownPlaceholders.get(input) !== input.placeholder) return;
        var sample = formatPlate(input, ['A', 'B', 'J'].map(function(letter) { return plateLetters[letter][arabic ? 0 : 1]; }).join('') + '1234', 0).value;
        input.placeholder = sample;
        ownPlaceholders.set(input, sample);
    }

    // The field an input is the text box of: its .nds-formatted container's built-in kind, its data-format
    // ('phone', 'iban', 'national-id', 'plate'), else 'formatted'. Null: none.
    var presets = ['phone', 'iban', 'national-id', 'plate'];
    function getKind(input) {
        var control = input.parentElement;
        if (input.type === 'hidden' || !control || !control.classList.contains('nds-form-control')) return null;
        // The input's own container: a country picker's search box sits inside the phone's control.
        var container = control.closest('.nds-form-container');
        if (!container || !container.classList.contains('nds-formatted')) return null;
        var kind = container.getAttribute('data-format');
        return presets.indexOf(kind) >= 0 ? kind : 'formatted';
    }

    // Groups of four: two letters, two check digits, then up to the longest IBAN (34). A Saudi one is 22 digits after SA.
    var IBAN_FORMAT = 'AA00 **** **** **** **** **** **** **** **';
    var IBAN_FORMATS = Object.freeze({ SA: 'AA00 0000 0000 0000 0000 0000' });
    function getIbanFormat(text) {
        return IBAN_FORMATS[text.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()] || IBAN_FORMAT;
    }

    // text in its slots, dropping only what was just inserted (it ends at the caret): when the letter and digit
    // slots would drop characters already there (a deleted country moves letters onto digit slots), every
    // slot takes either until the value fits again.
    function shapeSlots(text, caret, format, inserted, deleted) {
        var shown = NDS.typing.group(text, caret, format, { deleted: deleted });
        var from = caret - (inserted || '').length;
        if (shown.dropped.every(function(index) { return index >= from && index < caret; })) return shown;
        shown = NDS.typing.group(text, caret, format, { loose: true, deleted: deleted });
        shown.overflows = shown.dropped.some(function(index) { return index >= caret; });
        return shown;
    }

    // The slot format a field shows (NDS.typing.group): an IBAN's groups of four, a .nds-formatted field's
    // data-format, or a phone's data-groups, read from the picked country when the field has a country picker. Null: the value as typed.
    function getGroupFormat(input) {
        var kind = getKind(input);
        if (kind === 'iban') return getIbanFormat(input.value);
        if (kind === 'formatted') {
            var rule = getFormatRule(input);
            return rule && rule.format;
        }
        if (kind !== 'phone') return null;
        var source = getPhoneSetup(input).source;
        return (source && source.getAttribute('data-groups')) || null;
    }

    // The picked country item: the one whose data-value Dropmenu holds in its hidden input. Before Dropmenu
    // builds that input, the item it will pick first: data-select-value beats a selected item, as there.
    function getPickedItem(picker) {
        var hidden = picker.querySelector('input[type="hidden"][data-nds-select-value]');
        var value = hidden ? hidden.value : picker.getAttribute('data-select-value');
        var items = picker.querySelectorAll('.nds-dropmenu-item');
        return [].find.call(items, function(item) { return value && item.getAttribute('data-value') === value; })
            || [].find.call(items, function(item) { return NDS.state.has(item, 'selected'); });
    }

    function getCountryPicker(input) {
        var control = input.closest('.nds-form-control');
        return control && control.querySelector('.nds-dropmenu[data-select-name]');
    }

    // A dialing code from a value ("+966", "00966", Arabic digits) → "+966". Null: none.
    function readDialCode(value) {
        var digits = NDS.toLatinDigits(value || '').replace(/\D/g, '');
        return digits ? '+' + digits : null;
    }

    // A phone's code and where its data-groups live: with a picker, the picked country item; else the hidden
    // input in its prefix and the field's container.
    function getPhoneSetup(input) {
        var picker = getCountryPicker(input);
        if (picker) {
            var item = getPickedItem(picker);
            return { code: item ? readDialCode(item.getAttribute('data-value')) : null, source: item };
        }
        var control = input.closest('.nds-form-control');
        var hidden = control && control.querySelector('.nds-prefix input[type="hidden"]');
        return { code: hidden ? readDialCode(hidden.value) : null, source: input.closest('.nds-form-container') };
    }

    // The + or 00 of a full number. Arabic text wraps a copied number in invisible direction marks.
    var FULL_LEAD = /^[\s\u200E\u200F\u202A-\u202E\u2066-\u2069]*(?:\+|00)\s*/;

    // The codes a phone takes: each country its picker lists, or its own, as [{ code, source }].
    function getListedCodes(input) {
        var picker = getCountryPicker(input);
        if (!picker) return [{ code: getPhoneSetup(input).code, source: null }];
        return [].map.call(picker.querySelectorAll('.nds-dropmenu-item'), function(item) {
            return { code: readDialCode(item.getAttribute('data-value')), source: item };
        }).filter(function(listed) { return listed.code; });
    }

    // A code still being typed ("0", "00", "+9" of "+966"): it stays in the field until the whole code is in.
    function isCodeStart(input, text) {
        if (!getPhoneSetup(input).code) return false;
        if (/^\s*0\s*$/.test(text)) return true;
        var lead = text.match(FULL_LEAD), digits = lead && text.slice(lead[0].length).replace(/\D/g, '');
        return !!lead && getListedCodes(input).some(function(listed) {
            return listed.code.length - 1 > digits.length && listed.code.startsWith(digits, 1);
        });
    }

    // A full number ("+971 50…", "00971 50…"): the code it starts with, the field's own or a country its picker
    // lists (the longest that fits), its source, and where the national number starts. Null: no code the field takes.
    function readFullNumber(input, text) {
        var lead = text.match(FULL_LEAD);
        if (!lead) return null;
        var best = null;
        getListedCodes(input).forEach(function(listed) {
            if (text.startsWith(listed.code.slice(1), lead[0].length) && (!best || listed.code.length > best.code.length)) best = listed;
        });
        if (best) {
            var end = lead[0].length + best.code.length - 1;
            best.from = end + text.slice(end).match(/^[\s-]*/)[0].length;
        }
        return best;
    }

    // A full number whose code the field does not take ("+44 …" in a +966 field): its digits, code first, else ''.
    function getForeignDigits(input, text) {
        var lead = text.match(FULL_LEAD);
        if (!lead || !getPhoneSetup(input).code || isCodeStart(input, text) || readFullNumber(input, text)) return '';
        return text.slice(lead[0].length).replace(/\D/g, '');
    }

    // A full number from another listed country picks that country. Its nds:dropmenu:select must not
    // re-stamp the field with the value this stamp is replacing. Forms runs before Dropmenu at load: the
    // picker is built here, or the code this stamp strips would submit with the default country's.
    var pickingCountry = false;
    function pickCountry(input, item) {
        var picker = getCountryPicker(input);
        var dropmenu = picker && NDS.Dropmenu.create(picker);
        if (!dropmenu) return;
        pickingCountry = true;
        try { dropmenu.setSelection(item); } finally { pickingCountry = false; }
    }

    // The number a phone submits: its country code, then its digits ("+966551234567"). Without a code, the digits
    // alone and a null nationalNumber: a 0 typed there may or may not be a trunk prefix.
    function getPhoneNumber(input) {
        // The number as written: the field's own code in front would make another number.
        var foreign = getForeignDigits(input, input.value);
        if (foreign) return { value: '+' + foreign, countryCode: null, nationalNumber: null };
        var digits = isCodeStart(input, input.value) ? '' : input.value.replace(/\D/g, ''), code = digits && getPhoneSetup(input).code;
        // A 0 a delete left in front stays in the field until the next key, and never goes after the code.
        if (code && keepZero.indexOf(code) < 0) digits = digits.replace(/^0+/, '');
        return { value: code && digits ? code + digits : digits, countryCode: code || null, nationalNumber: code ? digits : null };
    }

    // nds:phone:change when the submitted number changes; the first stamp (setup) only records it.
    var phoneNumbers = new WeakMap();
    function reportPhone(input) {
        var number = getPhoneNumber(input), first = !phoneNumbers.has(input);
        if (phoneNumbers.get(input) === number.value) return;
        phoneNumbers.set(input, number.value);
        if (!first) input.dispatchEvent(new CustomEvent('nds:phone:change', { bubbles: true, detail: number }));
    }

    // Countries whose numbers keep their leading 0 after the code (Italy: +39 06 …); elsewhere it is a trunk prefix.
    var keepZero = ['+39', '+378', '+379'];

    // The characters keep matches, from index from, and where the caret lands among them; dropZero drops a leading 0.
    function keepCharacters(text, caret, from, keep, dropZero) {
        var kept = '', before = 0;
        for (var i = from; i < text.length; i++) {
            if (!keep.test(text[i]) || (dropZero && !kept && text[i] === '0')) continue;
            kept += text[i];
            if (i < caret) before = kept.length;
        }
        return { text: kept, caret: before };
    }

    // Banking apps copy an IBAN without its country (a Saudi one without SA): a value starting with a digit
    // gets country back, when one is given.
    function formatIban(text, caret, country) {
        text = text.toUpperCase();
        // Copied with its label ("IBAN: SA03 …"): no country is IB.
        var label = text.match(/^\s*IBAN[\s:]*(?=[A-Z]{2}\d|\d)/);
        if (label) { text = text.slice(label[0].length); caret = Math.max(0, caret - label[0].length); }
        var lead = text.search(/[A-Z0-9]/);
        if (country && country !== 'ANY' && lead >= 0 && /\d/.test(text[lead])) {
            text = text.slice(0, lead) + country + text.slice(lead);
            if (caret > lead) caret += 2;
        }
        return { text: text, caret: caret };
    }

    // A phone's digits, its code and its group format. A phone with a code drops the code of a full number
    // ("+966 55…", "00966 55…"), whose country the stamp picks (picked) when a picker lists it, and its leading zero, the
    // trunk prefix. A paste may bring spaces, dashes or +.
    function formatPhone(input, text, caret, opts) {
        var setup = getPhoneSetup(input), code = setup.code, source = setup.source, from = 0, picked = null;
        if (isCodeStart(input, text)) {
            var started = keepCharacters(text, caret, 0, /\d/), plus = text.indexOf('+');
            return { text: (plus < 0 ? '' : '+') + started.text, caret: started.caret + (plus >= 0 && plus < caret ? 1 : 0), code: code, groupFormat: null };
        }
        // A code the field does not take: the whole number stays, with its error. A delete can leave a 00, never a +.
        if (code && (!opts.deleted || text.indexOf('+') >= 0) && getForeignDigits(input, text)) {
            var lead = text.match(FULL_LEAD)[0].length, foreign = keepCharacters(text, caret, lead, /\d/);
            return { text: '+' + foreign.text, caret: caret < lead ? 0 : foreign.caret + 1, code: code, groupFormat: null, foreign: true };
        }
        // What a delete leaves is no new number: its 00 is no lead, and its first 0 may wait for the digit before it.
        var full = code && !opts.deleted && readFullNumber(input, text);
        if (full) {
            from = full.from;
            if (full.code !== code) source = picked = full.source;
            code = full.code;
        }
        var format = (source && source.getAttribute('data-groups')) || null;
        // A whole value with the code but no + ("966551234567"): too long for the field, so the code goes.
        var room = code && format ? format.replace(/[^0A*]/g, '').length : input.maxLength;
        var typed = text.slice(from).replace(/\D/g, '');
        if (code && !full && opts.country && room > 0 && typed.length > room && typed.startsWith(code.slice(1))) {
            for (var seen = 0; seen < code.length - 1; from++) if (/\d/.test(text[from])) seen++;
        }
        var kept = keepCharacters(text, caret, from, /\d/, code && !opts.deleted && keepZero.indexOf(code) < 0);
        // A separator typed after the last digit reaches the groups, which show it ("55 ").
        var tail = format && kept.text ? text.match(/\D*$/)[0] : '';
        return { text: kept.text + tail, caret: kept.caret + (caret === text.length ? tail.length : 0), code: code, groupFormat: format, picked: picked };
    }

    // A value that leaves a slot of its format empty, or does not fit it, fails as incomplete; a whole one fails
    // its named format's check, with the format's message. Only this file's message is cleared here: a page's
    // own setCustomValidity stays.
    function checkFilled(input, value, format, rule) {
        var shape = format && NDS.typing.group(value, 0, format);
        var sent = [].filter.call(NDS.toLatinDigits(value), NDS.typing.isSlotCharacter).join('');
        // A letter or digit in the value is a start, even a fixed one ("REF-" with no slot filled).
        if (shape && sent && (shape.open > 0 || shape.dropped.length > 0)) setOwnMessage(input, strings.text('incomplete'));
        else if (rule && rule.check && sent && !rule.check(sent)) setOwnMessage(input, rule.message || strings.text('invalid'));
        else setOwnMessage(input, '');
    }

    var ownMessages = new WeakMap();
    function setOwnMessage(input, message) {
        // Its own record, not validationMessage: a disabled or readonly field reports none.
        if (message) { input.setCustomValidity(message); ownMessages.set(input, message); return; }
        var own = ownMessages.get(input);
        if (ownMessages.delete(input) && (!input.willValidate || input.validationMessage === own)) input.setCustomValidity('');
    }

    // A .nds-formatted field: the value in its shape, then the checksum result, so
    // checkValidity() (blur and submit) fails the field with a localized message. Empty = valid. opts:
    // text and caret, an edit to write in place of the value; inserted, the text that edit typed or pasted
    // (the slots may drop it, never what was there); quiet, write it without an input event;
    // deleted, the edit was a delete; country, a whole value that may lack an IBAN's country (a paste, a first key, the page's own value).
    // The write's own input event stamps again (its message must be new before Form reads it): still the same delete.
    var writingDelete = false;
    function stampIdentifier(input, opts) {
        var kind = getKind(input);
        if (!kind) return;
        var iban = kind === 'iban', phone = kind === 'phone', nationalId = kind === 'national-id', generic = kind === 'formatted', plate = kind === 'plate';
        opts = opts || {};
        var focused = document.activeElement === input, text = opts.text, caret = opts.caret;
        if (text === undefined) {
            text = input.value;
            caret = focused ? input.selectionStart : text.length;
        }
        var country = (iban || nationalId) && getCountry(input), rule = nationalId && idRules.get(country);
        text = NDS.toLatinDigits(text);
        var formatted, format = null, shown;
        if (plate) {
            // The plate sets the most characters, its letters apart included.
            if (input.maxLength >= 0) input.removeAttribute('maxlength');
            shown = formatPlate(input, text, caret);
        } else {
            if (phone) formatted = formatPhone(input, text, caret, opts);
            // The slots keep what fits them, in their case (NDS.typing.group).
            else if (generic) formatted = { text: text, caret: caret, groupFormat: getGroupFormat(input) };
            else if (iban) formatted = formatIban(text, caret, opts.country && country);
            // An ID keeps digits only, or capitals and digits when its rule lets it have letters.
            else formatted = keepCharacters(text.toUpperCase(), caret, 0, rule && rule.digits ? /\d/ : /[A-Z\d]/);
            format = iban ? getIbanFormat(formatted.text) : formatted.groupFormat || null;
            // The format sets the most characters: Safari's maxlength would stop the groups before the browser asks.
            if (format && input.maxLength >= 0 && input.maxLength < format.length) input.removeAttribute('maxlength');
            // With no format, a maxlength holds: a script write would skip it.
            var most = formatted.foreign ? 16 : input.maxLength >= 0 ? input.maxLength : Infinity;
            // A phone holds at most 15 digits, its country code included (E.164).
            if (phone && most === Infinity) most = 15 - (formatted.code ? formatted.code.length - 1 : 0);
            if (rule && rule.length < most) most = rule.length;
            shown = format ? shapeSlots(formatted.text, formatted.caret, format, opts.inserted, opts.deleted)
                : { value: formatted.text.slice(0, most), caret: Math.min(formatted.caret, most),
                    overflows: formatted.text.length > most && formatted.caret < formatted.text.length };
        }
        // A full field takes no more, as with maxlength: the insert gives way, never what was after the caret.
        if (shown.overflows && opts.inserted) {
            // A full number pasted in front of the old one replaces it.
            if (phone && formatted.code && caret === opts.inserted.length && (readFullNumber(input, opts.inserted) || getForeignDigits(input, opts.inserted))) {
                return stampIdentifier(input, Object.assign({}, opts, { text: opts.inserted }));
            }
            // No format holds this many: a huge paste is not walked back one character at a time.
            var fits = Math.min(opts.inserted.length - 1, 200), at = Math.max(0, caret - opts.inserted.length);
            return stampIdentifier(input, Object.assign({}, opts, {
                text: text.slice(0, at + fits) + text.slice(caret), caret: at + fits, inserted: opts.inserted.slice(0, fits),
            }));
        }
        if (opts.dry) return shown;
        // Before the write: its input event stamps again, with the new country's groups.
        if (phone && formatted.picked) pickCountry(input, formatted.picked);
        if (shown.value !== input.value) {
            if (opts.quiet) input.value = shown.value;
            else {
                writingDelete = !!opts.deleted;
                try { NDS.setValue(input, shown.value, { change: false }); } finally { writingDelete = false; }
            }
        }
        if (focused) try { input.setSelectionRange(shown.caret, shown.caret); } catch (_) {}
        if (phone) reportPhone(input);
        if (plate) {
            syncPlateLang(input, shown);
            syncPlatePlaceholder(input, shown.arabic);
        }
        stampMessage(input, kind, shown, format, rule);
    }

    // The field's own message for the value it shows; every kind goes through setOwnMessage.
    function stampMessage(input, kind, shown, format, rule) {
        if (kind === 'plate') setOwnMessage(input, shown.value && !shown.complete ? strings.text('incomplete') : '');
        else if (kind === 'phone' && isCodeStart(input, shown.value)) setOwnMessage(input, strings.text('incomplete'));
        else if (kind === 'phone' && getForeignDigits(input, shown.value)) setOwnMessage(input, strings.text('country_code'));
        else if (kind === 'phone' || kind === 'formatted') checkFilled(input, shown.value, format, kind === 'formatted' && getFormatRule(input));
        else {
            var clean = shown.value.replace(/\s/g, ''), iban = kind === 'iban';
            var ok = iban ? isIban(clean) : !rule || !!rule.check(clean);
            setOwnMessage(input, clean && !ok ? strings.text(iban ? 'invalid_iban' : 'invalid_national_id') : '');
        }
    }

    // What the form submits for a field's text (the formdata handler below sets it). Null: the browser's own value goes.
    function getSubmitted(input) {
        var kind = getKind(input);
        if (!kind || kind === 'national-id' || (kind === 'formatted' && !getGroupFormat(input))) return null;
        if (kind === 'phone') return getPhoneNumber(input).value;
        if (kind === 'plate') return formatPlate(input, input.value, 0).submitted;
        return [].filter.call(input.value, NDS.typing.isSlotCharacter).join('');
    }

    // The text box of a .nds-formatted field, from its container or its input; null on a miss.
    function findInput(ref) {
        var el = NDS.resolveElement(ref), container = el && el.closest && el.closest('.nds-formatted');
        return container && NDS.field.findOwnInput(container);
    }

    var writingValue = false;
    function setValue(el, value) {
        var input = findInput(el);
        if (!input) return false;
        // A whole value from a script may lack its country, as a paste may: the input handler reads the flag.
        writingValue = true;
        try { NDS.setValue(input, value == null ? '' : String(value)); } finally { writingValue = false; }
        return true;
    }

    // The run of fixed characters around index i of a shown value ("REF-" in "REF-1234"), as { from, to }, when it
    // holds a letter or a digit; null for a plain separator, or where a slot follows a slot.
    function getFixedRun(format, value, i) {
        var from = i, to = i, isSlot = NDS.typing.isSlot;
        while (from > 0 && !isSlot(format[from - 1])) from--;
        while (to < value.length && !isSlot(format[to])) to++;
        return [].some.call(value.slice(from, to), NDS.typing.isSlotCharacter) ? { from: from, to: to } : null;
    }

    // A browser sends no change on blur for a value a script wrote last: the field sends it (focusout below).
    var reported = new WeakMap(), edited = new WeakSet();
    function stampEdit(input, edit) {
        var before = input.value;
        stampIdentifier(input, edit);
        if (input.value !== before) edited.add(input);
    }

    function reportEdit(input) {
        if (edited.delete(input) && input.value !== reported.get(input)) input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    // Enter submits with the focus still in the field; on window, ahead of every listener that reads the form.
    window.addEventListener('submit', function(e) { [].forEach.call(e.target.elements || [], reportEdit); }, true);

    // The message a field holds, in the page's language: the pack may land after the first stamp, or the language change.
    function translateMessages() {
        document.querySelectorAll('.nds-formatted .nds-form-control > input').forEach(function(input) {
            // A message the page set since stays; a disabled or readonly field reports none.
            if (ownMessages.has(input) && (!input.willValidate || input.validationMessage === ownMessages.get(input))) stampIdentifier(input, { quiet: true });
        });
    }
    document.addEventListener('nds:language:change', translateMessages);
    if (!strings.ready()) strings.load().then(translateMessages);

    // Registered before Form's parts (this file loads first), so its beforeinput runs before Form's digits part.
    NDS.field.addType('formatted', {
        setupInput: function(input) { stampIdentifier(input, { country: true }); },
        refresh: function(input) { stampIdentifier(input, { quiet: true, country: true }); },
        on: {
            beforeinput: function(e, context) {
                if (!context) return;
                var field = context.input;
                if (e.isComposing || field.readOnly || !getKind(field)) return;
                var data = e.data || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
                var start = field.selectionStart, end = field.selectionEnd, value = field.value, kind = getKind(field);
                // A code still being typed ("+97"), or one the field does not take, shows outside the groups.
                var format = kind === 'plate' || (kind === 'phone' && (isCodeStart(field, value) || getForeignDigits(field, value))) ? null : getGroupFormat(field);
                // An identifier takes every insert here: the browser's maxlength would count a group's spaces,
                // and a numeric field would block a paste with one.
                if (data && /^insert/.test(e.inputType)) {
                    // Inside the format's own letters ("RE|F-12"), the text goes after them; a selection takes a whole run with it.
                    var first = format && getFixedRun(format, value, start), last = format && getFixedRun(format, value, end);
                    if (first && (start === end || start > first.from)) start = first.to;
                    if (last && (field.selectionStart === end || end > last.from)) end = last.to;
                    var edit = {
                        text: value.slice(0, start) + data + value.slice(end), caret: start + data.length,
                        country: !(value.slice(0, start) + value.slice(end)) || /^insertFrom(Paste|Drop)$/.test(e.inputType), inserted: data,
                    };
                    // Already in shape: the browser inserts it, faster than a script write.
                    var shown = stampIdentifier(field, Object.assign({ dry: true }, edit));
                    if (shown.value === edit.text && shown.caret === edit.caret && start === field.selectionStart && end === field.selectionEnd) return;
                    e.preventDefault();
                    stampEdit(field, edit);
                    return;
                }
                // A delete that meets a group's space takes the character past it too, as the space comes back
                // (a plate's هـ is two characters). A space at the end, one the user typed, goes alone; a plate has none.
                // The format's own letters ("REF-") are passed the same way.
                var back = e.inputType === 'deleteContentBackward', at = back ? start - 1 : start, plate = kind === 'plate';
                var isOwn = function(i) { return format ? i < format.length && NDS.typing.isSlot(format[i]) : NDS.typing.isSlotCharacter(value[i]); };
                var next = at;
                while (next < value.length && !isOwn(next)) next++;
                if ((plate || format) && /^deleteContent(Backward|Forward)$/.test(e.inputType) && start === end
                    && value[at] && !isOwn(at) && (plate || next < value.length)) {
                    var from = at, to = next + 1;
                    if (back) { while (from > 0 && !isOwn(from - 1)) from--; from--; }
                    if (from < 0) { if (format) e.preventDefault(); return; }
                    if (!back && to > value.length) return;
                    e.preventDefault();
                    stampEdit(field, { text: value.slice(0, from) + value.slice(back ? next : to), caret: from, deleted: true });
                }
            },
            // A keyboard composing a word owns its text until it commits (Android): a rewrite then doubles it.
            input: function(e, context) {
                if (context && !e.isComposing) stampEdit(context.input, {
                    country: writingValue || /^insertFrom(Paste|Drop)$/.test(e.inputType), inserted: e.data, deleted: writingDelete || /^delete/.test(e.inputType),
                });
            },
            // A word composed into an empty field takes the country, as one typed does.
            compositionend: function(e, context) {
                if (context) stampEdit(context.input, { country: e.data === context.input.value, inserted: e.data });
            },
            focusin: function(e, context) { if (context) reported.set(context.input, context.input.value); },
            change: function(e, context) {
                if (!context) return;
                edited.delete(context.input);
                reported.set(context.input, context.input.value);
            },
            focusout: function(e, context) {
                if (context) reportEdit(context.input);
            },
            // Submit and new FormData(form) send the value without its groups ("SA03 8000 …" → "SA038000…"),
            // a phone the whole number, its country code first (E.164: "+966551234567"), and a plate its Latin
            // letters, then its digits ("أ ب ح 1234" → "ABJ1234").
            // ponytail: a name two fields share keeps what the browser wrote.
            'formdata:capture': function(e) {
                [].forEach.call(e.target.elements || [], function(el) {
                    // A disabled field sends nothing: its twin with the same name keeps its own value.
                    var sent = el.name && !el.matches(':disabled') ? getSubmitted(el) : null;
                    if (sent === null || e.formData.getAll(el.name).length !== 1) return;
                    e.formData.set(el.name, sent);
                });
            }
        }
    });
    // A new country: the number takes its format.
    document.addEventListener('nds:dropmenu:select', function(e) {
        if (pickingCountry) return;
        var control = e.target.closest('.nds-form-control');
        var input = control && control.querySelector(':scope > input:not([type="hidden"])');
        if (input && getKind(input) === 'phone') stampIdentifier(input);
    });

    NDS.FormattedInput = {
        addIdRule: addIdRule,
        addFormat: addFormat,
        isNationalId: isNationalId,
        isIban: isIban,
        getValue: function(el) {
            var input = findInput(el), sent = input && getSubmitted(input);
            return input ? (sent === null ? input.value : sent) : '';
        },
        setValue: setValue,
        clear: function(el) { return setValue(el, ''); }
    };

})();
