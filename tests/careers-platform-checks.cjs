/* Run with: node tests/careers-platform-checks.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('careers.html');
const css = read('css/careers-platform.css');
const tally = read('js/careers-tally.js');
const platform = read('js/careers-platform.js');
for (const file of ['js/careers-tally.js', 'js/careers-platform.js']) new vm.Script(read(file));
assert.equal((html.match(/<h1\b/g) || []).length, 1);
assert.equal((html.match(/class="cp-card cp-why-card"/g) || []).length, 6);
assert.equal((html.match(/class="cp-card cp-role-card"/g) || []).length, 10);
const specialtyLinks = [...html.matchAll(/<a class="cp-card-link" href="#apply" data-specialty-en="([^"]+)" data-specialty-ar="([^"]+)"/g)];
assert.equal(specialtyLinks.length, 10, 'Every specialty card must link to the application section');
assert.ok(html.includes('id="careerInterest" class="cp-interest" role="status"'));
assert.ok(platform.includes("new CustomEvent('tekvanza:specialtyselected'"));
assert.equal((html.match(/class="cp-faq"/g) || []).length, 6);
assert.equal((html.match(/class="cp-coop"/g) || []).length, 5);
assert.equal((html.match(/<li>\s*<span class="cp-number"/g) || []).length, 5);
for (const id of ['home','why-join','opportunities','cooperation','process','careers-faq','apply']) {
  assert.ok(html.includes('id="' + id + '"'), 'Missing section ' + id);
}
for (const [lang, id] of [['en','jeLG86'],['ar','VpVv0v']]) {
  assert.ok(html.includes('https://tally.so/embed/' + id + '?dynamicHeight=1'));
  assert.ok(html.includes('https://tally.so/r/' + id));
  assert.ok(html.includes('data-career-language="' + lang + '"'));
}
assert.ok(html.includes('<template id="careerApplicationBackup">'));
assert.ok(html.includes('href="css/careers-platform.css"'));
assert.ok(html.includes('src="js/careers-platform.js"'));
assert.ok(css.includes('prefers-reduced-motion'));
assert.ok(tally.includes('frame.setAttribute(\'aria-hidden\''));
assert.ok(platform.includes('tekvanza:languagechange'));

// Exercise the language controller with isolated, non-networked frame objects.
const handlers = {};
const frames = ['en','ar'].map(lang => ({
  dataset: {careerLanguage:lang, careerSrc:'https://tally.so/embed/' + (lang === 'en' ? 'jeLG86' : 'VpVv0v') + '?dynamicHeight=1'},
  hidden:lang === 'ar', inert:lang === 'ar', attrs:{}, src:'',
  setAttribute(name, value) { this.attrs[name] = value; }
}));
const links = ['en','ar'].map(lang => ({dataset:{careerFallback:lang},href:'https://tally.so/r/' + (lang === 'en' ? 'jeLG86' : 'VpVv0v'),hidden:false}));
const sheet = {querySelectorAll:()=>frames, dir:''};
const notice = {hidden:true};
const section = {querySelector:()=>sheet, querySelectorAll:()=>links};
const document = {
  baseURI:'https://titan-5807.github.io/tekvanza/careers.html',
  documentElement:{lang:'en'},
  querySelector:()=>section,
  addEventListener:(name, fn)=>{handlers[name]=fn;}
};
vm.runInNewContext(tally, {document, window:{Tally:{loadEmbeds(){}}}, String, URL});
assert.equal(frames[0].hidden, false);
assert.equal(frames[1].hidden, true);
handlers['tekvanza:specialtyselected']({detail:{en:'Network Engineers',ar:'مهندسو الشبكات'}});
assert.match(frames[0].dataset.tallySrc, /specialty=Network\+Engineers/);
assert.match(frames[0].src, /specialty=Network\+Engineers/);
assert.match(links[0].href, /specialty=Network\+Engineers/);
document.documentElement.lang = 'ar';
handlers['tekvanza:languagechange']();
assert.equal(sheet.dir, 'rtl');
assert.equal(frames[0].hidden, true);
assert.equal(frames[0].inert, true);
assert.equal(frames[0].attrs['aria-hidden'], 'true');
assert.equal(frames[1].hidden, false);
assert.match(frames[1].dataset.tallySrc, /specialty=%D9%85%D9%87%D9%86%D8%AF%D8%B3%D9%88\+%D8%A7%D9%84%D8%B4%D8%A8%D9%83%D8%A7%D8%AA/);
assert.match(links[1].href, /specialty=%D9%85%D9%87%D9%86%D8%AF%D8%B3%D9%88\+%D8%A7%D9%84%D8%B4%D8%A8%D9%83%D8%A7%D8%AA/);
assert.equal(links[0].hidden, true);
assert.equal(links[1].hidden, false);
document.documentElement.lang = 'en';
handlers['tekvanza:languagechange']();
assert.equal(sheet.dir, 'ltr');
assert.equal(frames[1].hidden, true);
assert.match(frames[1].dataset.tallySrc, /specialty=%D9%85%D9%87%D9%86%D8%AF%D8%B3%D9%88\+%D8%A7%D9%84%D8%B4%D8%A8%D9%83%D8%A7%D8%AA/);
console.log('PASS: Careers structure, integration and language controller checks');
