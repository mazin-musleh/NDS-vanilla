// NDS.Date against Intl itself: every day 2018–2037 must round-trip gregory ↔ hijri
// exactly, Arabic digits and bidi marks must parse, a day that does not exist must not.
// Loads _js/nds-core.js and _js/nds-date.js into a blank page, so no build is needed. ENGINE=webkit runs it as Safari.
// Usage: node scripts/check-date.mjs
import { join } from 'node:path';
import { launch, ENGINE } from './lib/browser.mjs';

const CORE = join(import.meta.dirname, '..', '_js', 'nds-core.js');
const DATE = join(import.meta.dirname, '..', '_js', 'nds-date.js');

const browser = await launch();
const fails = [];
// Tokyo: local midnight is the previous day in Riyadh, so a timezone leak shows.
for (const timezoneId of ['Asia/Tokyo', 'America/Los_Angeles']) {
    const page = await (await browser.newContext({ timezoneId })).newPage();
    await page.setContent('<html lang="ar"><body></body></html>');
    await page.addScriptTag({ path: CORE });
    await page.addScriptTag({ path: DATE });
    const out = await page.evaluate(() => {
        const D = NDS.Date, bad = [];
        const uq = new Intl.DateTimeFormat('en', { calendar: 'islamic-umalqura', numberingSystem: 'latn', timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
        const truth = (t) => { const p = {}; for (const x of uq.formatToParts(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12))) p[x.type] = x.value; return `${p.day.padStart(2, '0')}/${p.month.padStart(2, '0')}/${p.year}`; };
        let days = 0;
        for (let t = new Date(2018, 0, 1); t < new Date(2038, 0, 1); t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
            days++;
            const h = D.format(t, { calendar: 'hijri', format: 'DD/MM/YYYY' });
            if (h !== truth(t)) bad.push(`g→h ${t.toDateString()}: ${h} ≠ ${truth(t)}`);
            const back = D.parse(h, { calendar: 'hijri', format: 'DD/MM/YYYY' });
            if (!back || back.getTime() !== t.getTime()) bad.push(`h→g ${h}: ${back && back.toDateString()} ≠ ${t.toDateString()}`);
            if (bad.length > 10) break;
        }
        const eq = (name, got, want) => { if (got !== want) bad.push(`${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`); };
        const iso = (d) => d && D.format(d, { format: 'YYYY-MM-DD' });
        eq('arabic digits', iso(D.parse('٠٣/٠٤/٢٠٢٦', { format: 'DD/MM/YYYY' })), '2026-04-03');
        eq('arabic digits, U+06F0 form', iso(D.parse('۰۳/۰۴/۲۰۲۶', { format: 'DD/MM/YYYY' })), '2026-04-03');
        eq('bidi marks', iso(D.parse('‏03‏/04/2026؜', { format: 'DD/MM/YYYY' })), '2026-04-03');
        eq('format order', iso(D.parse('04/03/2026', { format: 'MM/DD/YYYY' })), '2026-04-03');
        eq('readDay, impossible day', D.readDay('2026-02-31'), null);
        eq('readDay, impossible day with a zone', D.readDay('2026-02-31T10:00Z'), null);
        eq('readDay, a day with a zone', iso(D.readDay('2026-03-04T12:00:00+03:00')), '2026-03-04');
        document.documentElement.dataset.dateFormat = 'long';
        eq('site format long', D.format(new Date(2026, 2, 4), { locale: 'en' }), 'March 4, 2026');
        eq('Intl options still win over the site format', D.format(new Date(2026, 2, 4), { locale: 'en', weekday: 'long' }), 'Wednesday');
        delete document.documentElement.dataset.dateFormat;
        eq('YY', iso(D.parse('3.4.26', { format: 'D.M.YY' })), '2026-04-03');
        eq('YY, Hijri', iso(D.parse('15/09/47', { calendar: 'hijri', format: 'DD/MM/YY' })), '2026-03-04');
        eq('month only', iso(D.parse('04/2026', { format: 'MM/YYYY' })), '2026-04-01');
        eq('31 April', D.parse('31/04/2026', { format: 'DD/MM/YYYY' }), null);
        eq('29 Feb 2027', D.parse('29/02/2027', { format: 'DD/MM/YYYY' }), null);
        eq('wrong shape', D.parse('2026-04-03', { format: 'DD/MM/YYYY' }), null);
        // Umm al-Qura 1448/4 has 30 days and 1448/3 has 29.
        eq('hijri 30/04/1448', iso(D.parse('30/04/1448', { calendar: 'hijri', format: 'DD/MM/YYYY' })), '2026-10-11');
        eq('hijri 30/03/1448', D.parse('30/03/1448', { calendar: 'hijri', format: 'DD/MM/YYYY' }), null);
        eq('toParts hijri', JSON.stringify(D.toParts(new Date(2026, 9, 11), 'hijri')), '{"year":1448,"month":4,"day":30}');
        eq('toParts gregory', JSON.stringify(D.toParts(new Date(2026, 9, 11))), '{"year":2026,"month":10,"day":11}');
        eq('fromParts hijri', iso(D.fromParts({ year: 1448, month: 4, day: 30 }, 'hijri')), '2026-10-11');
        eq('fromParts no such day', D.fromParts({ year: 1448, month: 3, day: 30 }, 'hijri'), null);
        eq('month length hijri 30', D.getMonthLength({ year: 1448, month: 4 }, 'hijri'), 30);
        eq('month length hijri 29', D.getMonthLength({ year: 1448, month: 3 }, 'hijri'), 29);
        eq('month length gregory', D.getMonthLength({ year: 2028, month: 2 }), 29);
        eq('weekdays from sat', D.getWeekdayNames('en', 6).join(' '), 'Sat Sun Mon Tue Wed Thu Fri');
        eq('start of week sun', iso(D.getStartOfWeek(new Date(2026, 9, 24))), '2026-10-18');
        eq('start of week sat, on a sat', iso(D.getStartOfWeek(new Date(2026, 9, 24), 6)), '2026-10-24');
        eq('start of week mon', iso(D.getStartOfWeek(new Date(2026, 9, 24), 1)), '2026-10-19');
        const week = document.createElement('div');
        week.innerHTML = '<p data-week-start="Mon"><span></span></p><p data-week-start="noon"></p>';
        document.body.append(week);
        eq('week start nearest', D.getWeekStart(week.querySelector('span')), 1);
        eq('week start none', D.getWeekStart(week), 0);
        eq('week start bad', D.getWeekStart(week.lastChild), 0);
        eq('dddd token', D.format(new Date(2026, 9, 20), { locale: 'en', format: 'dddd D MMMM YYYY' }), 'Tuesday 20 October 2026');
        eq('era on hijri', D.format(new Date(2026, 9, 11), { calendar: 'hijri', locale: 'en', format: 'D MMMM YYYY', era: true }), '30 Rabi al-Thani 1448 AH');
        eq('era skips gregory', D.format(new Date(2026, 9, 11), { locale: 'en', format: 'D/M/YYYY', era: true }), '11/10/2026');
        eq('day label hijri', D.getDayLabel(new Date(2026, 9, 11), { calendar: 'hijri', locale: 'en' }), 'Sunday 30 Rabi al-Thani 1448 AH');
        eq('dddd never parses', D.parse('Tuesday 20/10/2026', { format: 'dddd DD/MM/YYYY' }), null);
        eq('convert',D.convert('11/10/2026', { format: 'DD/MM/YYYY' }, { calendar: 'hijri', format: 'YYYY-MM-DD' }), '1448-04-30');
        eq('readDay', iso(D.readDay('2026-10-24')), '2026-10-24');
        eq('readDay 31 Feb', D.readDay('2026-02-31'), null);
        eq('readDay month 13', D.readDay('2026-13-05'), null);
        eq('readDay month 0', D.readDay('2026-00-10'), null);
        eq('readDay year 25', D.readDay('0025-03-04') && D.readDay('0025-03-04').getFullYear(), null);
        eq('1.x gregorian name falls back', D.format(new Date(2026, 9, 11), { calendar: 'gregorian', format: 'DD/MM/YYYY' }), '11/10/2026');
        eq('1.x gregorian name, Intl path', D.format(new Date(2026, 9, 11), { calendar: 'gregorian', locale: 'en', year: 'numeric' }), '2026');
        eq('site format default', D.format(new Date(2026, 3, 3)), '03/04/2026');
        document.documentElement.dataset.dateFormat = 'YYYY/MM/DD';
        eq('site format attribute', D.format(new Date(2026, 3, 3)), '2026/04/03');
        // getFormat: the nearest data-date-format wins, <html> is the fallback.
        const area = document.createElement('section');
        area.dataset.dateFormat = 'MM/DD/YYYY';
        area.innerHTML = '<div><span></span></div>';
        document.body.append(area, document.createElement('p'));
        eq('getFormat scoped', D.getFormat(area.querySelector('span')), 'MM/DD/YYYY');
        eq('getFormat outside', D.getFormat(document.body.lastChild), 'YYYY/MM/DD');
        eq('getFormat null', D.getFormat(null), 'DD/MM/YYYY');
        area.dataset.dateFormat = '';
        eq('getFormat empty skipped', D.getFormat(area.querySelector('span')), 'YYYY/MM/DD');
        eq('numerals arab', D.format(new Date(2026, 3, 3), { numerals: 'arab' }), '٢٠٢٦/٠٤/٠٣');
        eq('numerals arabext', D.format(new Date(2026, 3, 3), { format: 'D/M', numerals: 'arabext' }), '۳/۴');
        eq('intl path', D.format(new Date(2026, 3, 3), { locale: 'en', year: 'numeric', month: 'long', day: 'numeric' }), 'April 3, 2026');
        // getToday(): the visitor's day when unset, the site zone's day when set.
        const now = new Date();
        eq('today, no zone', iso(D.getToday()), iso(new Date(now.getFullYear(), now.getMonth(), now.getDate())));
        document.documentElement.dataset.timezone = 'Pacific/Kiritimati';
        const p = {}; for (const x of new Intl.DateTimeFormat('en', { timeZone: 'Pacific/Kiritimati', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)) p[x.type] = x.value;
        eq('today, site zone', iso(D.getToday()), `${p.year}-${p.month}-${p.day}`);
        eq('readDay, site zone', iso(D.readDay('2026-10-20T23:30:00Z')), '2026-10-21');
        eq('readDay, no such day', D.readDay('2026-02-31'), null);
        document.documentElement.dataset.timezone = 'Mars/Olympus';
        eq('bad zone falls back', D.site.timeZone, undefined);
        return { days, bad };
    });
    console.log(`${ENGINE} ${timezoneId}: ${out.days} days, ${out.bad.length} failures`);
    fails.push(...out.bad.map((b) => `${timezoneId} ${b}`));
}
await browser.close();
for (const f of fails) console.error('  ' + f);
process.exit(fails.length ? 1 : 0);
