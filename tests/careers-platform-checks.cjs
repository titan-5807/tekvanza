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
for (const file of ['js/script.js', 'js/careers-tally.js', 'js/careers-platform.js', 'js/careers-form.js']) new vm.Script(read(file));
assert.equal((html.match(/<h1\b/g) || []).length, 1);
assert.equal((html.match(/class="cp-card cp-why-card"/g) || []).length, 6);
assert.equal((html.match(/class="cp-card cp-role-card"/g) || []).length, 10);
const specialtyLinks = [...html.matchAll(/<a class="cp-card-link" href="#apply" data-specialty-en="([^"]+)" data-specialty-ar="([^"]+)" data-tally-en="([^"]*)" data-tally-ar="([^"]*)"/g)];
assert.equal(specialtyLinks.length, 10, 'Every specialty card must link to the application section');
const decodeHtml = value => value.replace(/&amp;/g, '&');
const expectedMappings = [
  ['Network Engineers', 'مهندسو الشبكات', 'Network Engineer', 'Network Engineer'],
  ['IT Infrastructure Engineers', 'مهندسو البنية التحتية التقنية', 'IT Infrastructure Engineer', ''],
  ['Structured Cabling Technicians', 'فنيو الكابلات المنظمة', 'Structured Cabling Technician', ''],
  ['Fiber Optics Technicians', 'فنيو الألياف الضوئية', 'Fiber Optics Technician', ''],
  ['CCTV & Security Systems Technicians', 'فنيو المراقبة والأنظمة الأمنية', 'CCTV & Security Systems Technician', ''],
  ['Access Control Specialists', 'أخصائيو التحكم بالدخول', 'Access Control Specialist', ''],
  ['Firewall & Security Engineers', 'مهندسو الجدران النارية والأمن', 'Firewall & Network Security Engineer', ''],
  ['IT Support Engineers', 'مهندسو الدعم الفني', '', 'IT Support Engineer'],
  ['Freelance Project Engineers', 'مهندسو المشاريع المستقلون', '', ''],
  ['Sales & Business Development', 'المبيعات وتطوير الأعمال', '', '']
];
assert.deepEqual(specialtyLinks.map(m => m.slice(1, 5).map(decodeHtml)), expectedMappings, 'Specialty mappings must use observed Tally values or remain manual');
assert.ok(html.includes('id="careerInterest" class="cp-interest" role="status"'));
assert.ok(platform.includes("new CustomEvent('tekvanza:specialtyselected'"));
assert.ok(platform.includes('data-tally-en') || html.includes('data-tally-en='));
assert.equal((html.match(/class="cp-faq"/g) || []).length, 6);
assert.equal((html.match(/class="cp-coop"/g) || []).length, 5);
assert.equal((html.match(/<li>\s*<span class="cp-number"/g) || []).length, 5);
for (const id of ['home','why-join','opportunities','cooperation','process','careers-faq','apply']) {
  assert.ok(html.includes('id="' + id + '"'), 'Missing section ' + id);
}
assert.ok(html.includes('careerEnglishFormNotice'));
assert.ok(html.includes('نموذج التقديم متاح حاليًا باللغة الإنجليزية'));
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
  hasAttribute(name) { return Object.hasOwn(this.attrs, name); },
  setAttribute(name, value) { this.attrs[name] = value; if (name === 'src') this.src = value; }
}));
const links = ['en','ar'].map(lang => ({dataset:{careerFallback:lang},href:'https://tally.so/r/' + (lang === 'en' ? 'jeLG86' : 'VpVv0v'),hidden:false}));
const sheet = {querySelectorAll:()=>frames, dir:''};
const notice = {hidden:true};
const languageNotice = {hidden:true};
const section = {querySelector:selector => selector === '#careerEnglishFormNotice' ? languageNotice : selector === '#careerEmbedNotice' ? notice : sheet, querySelectorAll:()=>links};
const document = {
  baseURI:'https://titan-5807.github.io/tekvanza/careers.html',
  documentElement:{lang:'en'},
  querySelector:()=>section,
  addEventListener:(name, fn)=>{handlers[name]=fn;}
};
vm.runInNewContext(tally, {document, window:{Tally:{loadEmbeds(){
  frames.forEach(frame => {
    if (frame.attrs['data-tally-src'] && !frame.hasAttribute('src')) frame.setAttribute('src', frame.attrs['data-tally-src']);
  });
}}}, String, URL});
assert.equal(frames[0].hidden, false);
assert.equal(frames[1].hidden, true);
assert.equal(languageNotice.hidden, true);
for (const [labelEn, labelAr, valueEn, valueAr] of expectedMappings) {
  const detail = { labels:{en:labelEn, ar:labelAr}, values:{en:valueEn, ar:valueAr} };
  document.documentElement.lang = 'en';
  handlers['tekvanza:specialtyselected']({detail});
  assert.ok(frames[0].attrs['data-tally-src'].includes('dynamicHeight=1'), 'Tally widget source must be initialized using data-tally-src');
  assert.equal(new URL(frames[0].src).searchParams.get('specialty'), valueEn || null, labelEn + ': English mapped query');
  assert.equal(new URL(links[0].href).searchParams.get('specialty'), valueEn || null, labelEn + ': English fallback query');
  assert.equal(frames.filter(frame => !frame.hidden).length, 1, 'Only one language form is visible');
  document.documentElement.lang = 'ar';
  handlers['tekvanza:languagechange']();
  assert.equal(frames[0].hidden, false, 'English Tally form remains active for Arabic site language');
  assert.equal(frames[1].hidden, true, 'Arabic Tally form remains preserved but hidden');
  assert.equal(new URL(frames[0].src).searchParams.get('specialty'), valueEn || null, labelEn + ': English option is used in Arabic site mode');
  assert.equal(new URL(links[0].href).searchParams.get('specialty'), valueEn || null, labelEn + ': English fallback query is used in Arabic site mode');
  assert.equal(links[0].hidden, false);
  assert.equal(links[1].hidden, true);
  assert.equal(languageNotice.hidden, false, 'Arabic availability notice is visible');
  assert.equal(frames.filter(frame => !frame.hidden).length, 1, 'Only one language form is visible');
}
assert.equal(sheet.dir, 'rtl');
assert.equal(frames[0].hidden, false);
assert.equal(frames[0].inert, false);
assert.equal(frames[0].attrs['aria-hidden'], 'false');
assert.equal(frames[1].hidden, true);
assert.equal(frames[1].inert, true);
assert.equal(frames[1].attrs['aria-hidden'], 'true');
assert.equal(links[0].hidden, false);
assert.equal(links[1].hidden, true);
assert.equal(languageNotice.hidden, false);
document.documentElement.lang = 'en';
handlers['tekvanza:languagechange']();
assert.equal(sheet.dir, 'ltr');
assert.equal(frames[0].hidden, false);
assert.equal(frames[1].hidden, true);
assert.equal(links[0].hidden, false);
assert.equal(links[1].hidden, true);
assert.equal(languageNotice.hidden, true);

// Exercise the card controller and ensure its user-facing labels stay separate from Tally values.
const cardHandlers = {};
const cardEvents = [];
const reminder = {hidden:true, textContent:''};
const runtimeCards = specialtyLinks.map(match => ({
  dataset:{specialtyEn:decodeHtml(match[1]), specialtyAr:decodeHtml(match[2]), tallyEn:decodeHtml(match[3]), tallyAr:decodeHtml(match[4])},
  attrs:{}, listeners:{}, setAttribute(name,value){this.attrs[name]=value;}, addEventListener(name,callback){this.listeners[name]=callback;}
}));
const cardDocument = {
  documentElement:{lang:'en'},
  getElementById:id=>id === 'careerInterest' ? reminder : null,
  querySelectorAll:()=>runtimeCards,
  addEventListener:(name,callback)=>{cardHandlers[name]=callback;},
  dispatchEvent:event=>{cardEvents.push(event);}
};
class TestCustomEvent { constructor(type, init){this.type=type; this.detail=init.detail;} }
vm.runInNewContext(platform, {document:cardDocument, CustomEvent:TestCustomEvent});
cardHandlers.DOMContentLoaded();
runtimeCards.forEach((card,index)=>{
  card.listeners.click();
  assert.deepEqual(JSON.parse(JSON.stringify(cardEvents[index].detail)), {
    labels:{en:expectedMappings[index][0], ar:expectedMappings[index][1]},
    values:{en:expectedMappings[index][2], ar:expectedMappings[index][3]}
  });
  assert.ok(reminder.textContent.includes(expectedMappings[index][0]));
  assert.ok(reminder.textContent.includes(expectedMappings[index][2] ? 'preselected' : 'manually'));
});
console.log('PASS: Careers structure, integration and language controller checks');
