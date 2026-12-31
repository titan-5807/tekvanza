/* Run with: node tests/sales-form-mocks.cjs. All requests are intercepted in-process. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'js/script.js'), 'utf8');
assert.match(html, /<form action="https:\/\/formspree\.io\/f\/mqpbjkoy"[^>]*id="contactForm"/);
assert.match(html, /name="_gotcha"/);
new vm.Script(script);

class FakeElement {
  constructor(id, props = {}) {
    this.id = id;
    this.value = '';
    this.type = 'text';
    this.dataset = {};
    this.attributes = {};
    this.listeners = {};
    this.textContent = '';
    this.className = '';
    this.disabled = false;
    this.options = [];
    this.selectedOptions = [];
    this.classList = {
      values: new Set(),
      add: (...values) => values.forEach(value => this.classList.values.add(value)),
      remove: (...values) => values.forEach(value => this.classList.values.delete(value)),
      contains: value => this.classList.values.has(value),
      toggle: (value, force) => {
        const shouldAdd = force === undefined ? !this.classList.values.has(value) : Boolean(force);
        if (shouldAdd) this.classList.values.add(value); else this.classList.values.delete(value);
        return shouldAdd;
      }
    };
    Object.assign(this, props);
  }
  addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); }
  dispatch(name, event = {}) { return Promise.all((this.listeners[name] || []).map(callback => callback(event))); }
  dispatchEvent(event) { return this.dispatch(event.type, event); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  removeAttribute(name) { delete this.attributes[name]; }
  focus() { this.focused = true; }
}

const rootElement = new FakeElement('htmlRoot', {attributes:{lang:'en',dir:'ltr'}, getAttribute(name){return this.attributes[name] ?? null;}});
const formNote = new FakeElement('formNote');
const submitBtn = new FakeElement('submitBtn');
submitBtn.attributes['data-en'] = 'Send Message';
submitBtn.attributes['data-ar'] = 'إرسال الرسالة';
submitBtn.getAttribute = name => submitBtn.attributes[name] ?? null;
const name = new FakeElement('nameInput', {value:'', type:'text', attributes:{minlength:'3'}, getAttribute(name){return this.attributes[name] ?? null;}});
const email = new FakeElement('emailInput', {type:'email'});
const phone = new FakeElement('phoneInput', {type:'tel'});
const country = new FakeElement('countryCode', {type:'select-one', value:'20'});
country.selectedOptions = [{getAttribute: name => name === 'data-digits' ? '10' : null}];
const fullPhone = new FakeElement('phoneFull', {type:'hidden', name:'phone'});
const service = new FakeElement('serviceSelect', {type:'select-one', value:''});
service.options = ['cloud','cybersecurity','backup','support','network'].map(value => ({value, disabled:false}));
const message = new FakeElement('messageInput', {type:'textarea', attributes:{minlength:'10'}, getAttribute(name){return this.attributes[name] ?? null;}});
const honeypot = new FakeElement('companyWebsite', {name:'_gotcha'});
name.name = 'name'; email.name = 'email'; service.name = 'service'; message.name = 'message';
const errors = Object.fromEntries(['name','email','phone','service','message'].map(key => [key, new FakeElement(key + 'Error')]));
const fields = [name,email,phone,country,fullPhone,service,message,honeypot];
const form = new FakeElement('contactForm', {fields});
form.getAttribute = name => name === 'action' ? 'https://formspree.io/f/mqpbjkoy' : null;
form.querySelectorAll = selector => selector === 'input, select, textarea' ? fields : Object.values(errors).filter(field => field.dataset.validationMessage);
form.querySelector = selector => selector === '.is-invalid' ? fields.find(field => field.classList.contains('is-invalid')) || null : null;
form.reset = () => { for (const field of fields) if (field !== country) field.value = ''; };
const elements = {htmlRoot:rootElement,contactForm:form,formNote,submitBtn,nameInput:name,nameError:errors.name,emailInput:email,emailError:errors.email,phoneInput:phone,phoneError:errors.phone,phoneFull:fullPhone,countryCode:country,messageInput:message,messageError:errors.message,serviceSelect:service,serviceError:errors.service};
const documentListeners = {};
const serviceLink = new FakeElement('serviceLink', {dataset:{service:'cloud'}});
const document = {
  documentElement:rootElement,
  hidden:false,
  activeElement:null,
  getElementById:id => elements[id] || null,
  addEventListener:(name,callback) => { (documentListeners[name] ||= []).push(callback); },
  dispatchEvent:event => (documentListeners[event.type] || []).forEach(callback => callback(event)),
  querySelectorAll:selector => selector === '.service-link[data-service]' ? [serviceLink] : [],
  querySelector:() => null,
  createElement:() => new FakeElement('created')
};
class MockFormData {
  constructor(source) { this.values = new Map(source.fields.filter(field => field.name).map(field => [field.name, field.value])); }
  get(name) { return this.values.get(name); }
}
let fetchMock = null;
const window = {
  location:{search:'?service=backup'},
  scrollY:0,
  addEventListener(){},
  matchMedia:()=>({matches:false,addEventListener(){}})
};
const sandbox = {
  document, window, localStorage:{getItem:()=>null,setItem(){}}, Event:class {constructor(type){this.type=type;}},
  IntersectionObserver:class {observe(){} unobserve(){} disconnect(){}},
  FormData:MockFormData, fetch:(...args)=>fetchMock(...args), URLSearchParams,
  setTimeout:()=>1, clearTimeout(){}, setInterval:()=>1, clearInterval(){}, requestAnimationFrame:callback=>callback(0),
  console:{error(){}}, Math, Date, URL
};
vm.runInNewContext(script, sandbox);
(documentListeners.DOMContentLoaded || []).forEach(callback => callback());

const submit = () => form.dispatch('submit', {preventDefault(){this.prevented = true;}});
const fillValid = () => {
  name.value = 'Ahmed Hassan'; email.value = 'ahmed@example.com'; phone.value = '1000000000';
  service.value = 'cloud'; message.value = 'Please contact me about cloud support.';
};

(async () => {
  assert.equal(service.value, 'backup', 'URL service preselection should choose the stable value');
  serviceLink.listeners.click[0]();
  assert.equal(service.value, 'cloud', 'Service-specific link should preselect a stable value');

  service.value = '';
  await submit();
  assert.equal(formNote.className, 'form-note error');
  assert.equal(formNote.textContent, '⚠️ Please correct the highlighted fields before submitting.');
  assert.equal(errors.service.textContent, 'Please select an option.');
  assert.equal(fetchMock, null, 'Invalid form must not call fetch');
  rootElement.setAttribute('lang','ar');
  document.dispatchEvent(new Event('tekvanza:languagechange'));
  assert.match(formNote.textContent, /برجاء تصحيح/);
  assert.equal(errors.service.textContent, 'برجاء اختيار قيمة.');
  rootElement.setAttribute('lang','en');
  document.dispatchEvent(new Event('tekvanza:languagechange'));

  fillValid();
  let requestArgs;
  let resolveFetch;
  let calls = 0;
  fetchMock = (...args) => {
    calls++;
    requestArgs = args;
    return new Promise(resolve => { resolveFetch = resolve; });
  };
  const pending = submit();
  assert.equal(calls, 1);
  assert.equal(requestArgs[0], 'https://formspree.io/f/mqpbjkoy');
  assert.equal(requestArgs[1].method, 'POST');
  assert.ok(requestArgs[1].body instanceof MockFormData);
  assert.equal(requestArgs[1].body.get('service'), 'cloud');
  assert.equal(requestArgs[1].body.get('name'), 'Ahmed Hassan');
  assert.equal(requestArgs[1].body.get('phone'), '+201000000000');
  assert.equal(requestArgs[1].body.get('_gotcha'), '');
  assert.equal(submitBtn.disabled, true);
  await submit();
  assert.equal(calls, 1, 'Duplicate submission must be blocked while a request is pending');
  resolveFetch({ok:true,status:200});
  await pending;
  assert.match(formNote.textContent, /Your message has been sent successfully/);
  assert.equal(submitBtn.disabled, false);

  fillValid();
  fetchMock = async () => { throw new Error('mock network failure'); };
  rootElement.setAttribute('lang','ar');
  await submit();
  assert.match(formNote.textContent, /حدث خطأ أثناء الإرسال/);
  assert.equal(submitBtn.disabled, false);
  console.log('PASS: mocked Sales validation, service preselection, POST/FormData, success, failure, bilingual status and duplicate protection');
})().catch(error => { console.error(error); process.exitCode = 1; });
