/* Local application validation. No upload endpoint is configured. */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('careerApplication');
  if (!form) return;

  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  const status = document.getElementById('careerStatus');
  const checkButton = document.getElementById('careerCheck');
  const touched = new Set();
  const errors = new Map();
  const messages = {
    required: ['This field is required.', 'هذا الحقل مطلوب.'],
    email: ['Enter a valid email address.', 'أدخل بريدًا إلكترونيًا صحيحًا.'],
    phone: ['Enter a phone number with 7 to 15 digits, including the country code.', 'أدخل رقم هاتف من ٧ إلى ١٥ رقمًا مع رمز الدولة.'],
    linkedin: ['Enter a valid HTTPS LinkedIn profile URL.', 'أدخل رابطًا صحيحًا لملف LinkedIn باستخدام HTTPS.'],
    fileType: ['Choose a PDF or DOCX file.', 'اختر ملف PDF أو DOCX.'],
    fileSize: ['The CV must be no larger than 5 MB and cannot be empty.', 'يجب ألا يتجاوز حجم السيرة الذاتية ٥ ميجابايت وألا تكون فارغة.'],
    consent: ['Consent is required before submitting.', 'الموافقة مطلوبة قبل الإرسال.'],
    checking: ['Checking application details…', 'جارٍ التحقق من بيانات الطلب…'],
    valid: ['Application details are valid. Nothing has been sent.', 'بيانات الطلب صحيحة. لم يتم إرسال أي شيء.'],
    invalid: ['Please correct the highlighted fields.', 'يرجى تصحيح الحقول المميزة.'],
    unavailable: ['Online submission is currently unavailable.', 'الإرسال عبر الموقع غير متاح حاليًا.']
  };
  let statusKey = '';
  const translate = key => messages[key][document.documentElement.lang === 'ar' ? 1 : 0];

  function validate(field) {
    const value = field.value.trim();
    if (field.type === 'checkbox') return field.checked ? '' : 'consent';
    if (field.type === 'file') {
      const file = field.files[0];
      if (!file) return 'required';
      const extension = file.name.split('.').pop().toLowerCase();
      const types = {
        pdf: 'application/pdf',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      };
      if (!file.name.includes('.') || !types[extension] || (file.type && file.type.toLowerCase() !== types[extension])) return 'fileType';
      if (!file.size || file.size > 5 * 1024 * 1024) return 'fileSize';
      return '';
    }
    if (field.required && !value) return 'required';
    if (!value) return '';
    if (field.type === 'email' && field.validity.typeMismatch) return 'email';
    if (field.type === 'tel') {
      const digits = value.replace(/\D/g, '');
      if (!/^\+?[\d\s().-]+$/.test(value) || digits.length < 7 || digits.length > 15) return 'phone';
    }
    if (field.id === 'careerLinkedIn') {
      try {
        const url = new URL(value);
        if (url.protocol !== 'https:' || !['linkedin.com', 'www.linkedin.com'].includes(url.hostname.toLowerCase()) ||
            !/^\/in\/[^/]+\/?$/.test(url.pathname) || url.username || url.password || url.port) return 'linkedin';
      } catch { return 'linkedin'; }
    }
    return '';
  }

  function renderError(field) {
    const key = errors.get(field);
    const error = document.getElementById(field.id + 'Error');
    error.textContent = key ? translate(key) : '';
    field.classList.toggle('is-invalid', Boolean(key));
    if (key) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function checkField(field) {
    touched.add(field);
    const key = validate(field);
    if (key) errors.set(field, key);
    else errors.delete(field);
    renderError(field);
    return !key;
  }

  function setStatus(key, state) {
    statusKey = key;
    status.textContent = key ? translate(key) : '';
    status.className = 'form-note' + (state ? ' ' + state : '');
  }

  fields.forEach(field => {
    field.addEventListener('blur', () => checkField(field));
    field.addEventListener('input', () => {
      if (touched.has(field)) checkField(field);
      if (statusKey !== 'checking') setStatus('', '');
    });
    field.addEventListener('change', () => {
      checkField(field);
      if (statusKey !== 'checking') setStatus('', '');
    });
  });

  checkButton.addEventListener('click', () => {
    setStatus('checking', '');
    requestAnimationFrame(() => {
      const invalid = fields.filter(field => !checkField(field));
      setStatus(invalid.length ? 'invalid' : 'valid', invalid.length ? 'error' : 'success');
      if (invalid.length) invalid[0].focus();
    });
  });

  // Prevent implicit submission as well as direct submit events.
  form.addEventListener('submit', event => {
    event.preventDefault();
    setStatus('unavailable', 'error');
  });

  document.addEventListener('tekvanza:languagechange', () => {
    errors.forEach((key, field) => renderError(field));
    if (statusKey) status.textContent = translate(statusKey);
  });
});
