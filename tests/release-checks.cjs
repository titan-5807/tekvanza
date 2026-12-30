/* Run with: node tests/release-checks.cjs */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pages = ['index.html', 'projects.html', 'careers.html', 'privacy.html', '404.html'];
const errors = [];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const check = (condition, message) => { if (!condition) errors.push(message); };
const attribute = (tag, name) => tag.match(new RegExp('\\s' + name + '=["\\x27]([^"\\x27]*)["\\x27]', 'i'))?.[1];
const ids = new Map(pages.map(page => [page, new Set([...read(page).matchAll(/\sid=["']([^"']+)["']/gi)].map(m => m[1]))]));
for (const page of pages) {
  const html = read(page);
  check(/<title>[^<]+<\/title>/i.test(html), page + ': missing title');
  check((html.match(/<h1\b/gi) || []).length === 1, page + ': expected one h1');
  check(/rel="canonical"/i.test(html) || page === '404.html', page + ': missing canonical');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (error) { errors.push(page + ': invalid JSON-LD ' + error.message); }
  }
  for (const m of html.matchAll(/<(?:a|img|script|link|iframe)\b[^>]*>/gi)) {
    const tag = m[0];
    const url = attribute(tag, 'href') || attribute(tag, 'src');
    if (!url || /^(?:https?:|mailto:|tel:|data:|\/\/)/i.test(url)) continue;
    const parsed = new URL(url.replace(/&amp;/g, '&'), 'https://local.test/' + page);
    const target = decodeURIComponent(parsed.pathname.slice(1)) || 'index.html';
    check(fs.existsSync(path.join(root, target)), page + ': missing ' + url);
    if (parsed.hash && ids.has(target)) check(ids.get(target).has(decodeURIComponent(parsed.hash.slice(1))), page + ': missing anchor ' + url);
  }
}
const index = read('index.html');
const select = index.match(/<select id="serviceSelect"[\s\S]*?<\/select>/)?.[0] || '';
const values = [...select.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);
check(new Set(values).size === values.length, 'Duplicate service values');
for (const key of ['server', 'cloud', 'cybersecurity', 'backup', 'support', 'network', 'cctv', 'security', 'telephony']) {
  check(values.includes(key), 'Missing service option: ' + key);
}
for (const page of pages) {
  for (const m of read(page).matchAll(/data-service="([^"]+)"/g)) check(values.includes(m[1]), page + ': unknown service ' + m[1]);
}
check(/<form action="https:\/\/formspree\.io\/f\/mqpbjkoy"/.test(index), 'Incorrect Sales endpoint');
const careers = read('careers.html');
for (const id of ['jeLG86', 'VpVv0v']) {
  check(careers.includes('https://tally.so/embed/' + id + '?dynamicHeight=1'), 'Missing dynamic embed ' + id);
  check(careers.includes('https://tally.so/r/' + id), 'Missing fallback ' + id);
}
check(careers.includes('<template id="careerApplicationBackup">'), 'Missing Careers backup');
check(read('robots.txt').includes('https://titan-5807.github.io/tekvanza/sitemap.xml'), 'Unexpected sitemap location');
for (const page of pages.slice(0, 4)) {
  const suffix = page === 'index.html' ? '' : page;
  check(read('sitemap.xml').includes('https://titan-5807.github.io/tekvanza/' + suffix + '</loc>'), 'Sitemap missing ' + page);
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('PASS: static release checks for ' + pages.length + ' pages');
