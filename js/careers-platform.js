/* Specialty links keep their visible labels and map only to verified Tally choices. */
document.addEventListener('DOMContentLoaded', () => {
  const reminder = document.getElementById('careerInterest');
  if (!reminder) return;
  let selected = null;
  function render() {
    if (!selected) return;
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const prefix = lang === 'ar' ? 'التخصص الذي اخترته' : 'Selected specialty';
    const value = selected.values[lang];
    const hint = value
      ? (lang === 'ar' ? 'تم تحديد خيار "' + value + '" مسبقًا في النموذج.' : 'The form option "' + value + '" is preselected.')
      : (lang === 'ar' ? 'لا يوجد خيار مطابق لهذا التخصص في النموذج؛ اختر يدويًا الخيار الأنسب.' : 'This specialty has no matching option in this form. Please choose the closest option manually.');
    reminder.textContent = prefix + ': ' + selected.labels[lang] + '. ' + hint;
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
      selected = {
        labels: { en: link.dataset.specialtyEn, ar: link.dataset.specialtyAr },
        values: { en: link.dataset.tallyEn || '', ar: link.dataset.tallyAr || '' }
      };
      render();
      document.dispatchEvent(new CustomEvent('tekvanza:specialtyselected', { detail: selected }));
    });
  });
  document.addEventListener('tekvanza:languagechange', render);
});
