/* Specialty links retain a reminder and pass context to an optional Tally hidden field. */
document.addEventListener('DOMContentLoaded', () => {
  const reminder = document.getElementById('careerInterest');
  if (!reminder) return;
  let selected = null;
  function render() {
    if (!selected) return;
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const prefix = lang === 'ar' ? 'التخصص الذي اخترته' : 'Selected specialty';
    const hint = lang === 'ar' ? 'اذكر هذا التخصص في حقل الوظيفة المتقدم إليها في النموذج.' : 'Enter this specialty in the Position Applied For field in the form.';
    reminder.textContent = prefix + ': ' + selected[lang] + '. ' + hint;
    reminder.hidden = false;
  }
  const links = document.querySelectorAll('[data-specialty-en]');
  function labelLinks() {
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    links.forEach(link => link.setAttribute('aria-label', (lang === 'ar' ? 'التقديم لتخصص ' : 'Apply for ') + link.dataset[lang === 'ar' ? 'specialtyAr' : 'specialtyEn']));
  }
  labelLinks();
  document.addEventListener('tekvanza:languagechange', labelLinks);
  links.forEach(link => {
    link.addEventListener('click', () => {
      selected = { en: link.dataset.specialtyEn, ar: link.dataset.specialtyAr };
      render();
      document.dispatchEvent(new CustomEvent('tekvanza:specialtyselected', { detail: selected }));
    });
  });
  document.addEventListener('tekvanza:languagechange', render);
});
