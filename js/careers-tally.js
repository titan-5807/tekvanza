/* Select the published Careers form without reloading an already opened form. */
(() => {
  const section = document.querySelector('.career-tally');
  if (!section) return;

  const sheet = section.querySelector('.career-tally-sheet');
  const frames = [...sheet.querySelectorAll('[data-career-language]')];
  const links = [...section.querySelectorAll('[data-career-fallback]')];
  const notice = section.querySelector('#careerEmbedNotice');
  const languageNotice = section.querySelector('#careerEnglishFormNotice');
  const activeFormLanguage = 'en';
  let selectedSpecialty = null;

  function withSpecialty(baseUrl, lang) {
    const url = new URL(baseUrl, document.baseURI);
    const mappedValue = selectedSpecialty?.values?.[lang];
    if (mappedValue) {
      url.searchParams.set('specialty', mappedValue);
    } else {
      url.searchParams.delete('specialty');
    }
    return url.href;
  }

  function syncLanguage() {
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    sheet.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (languageNotice) languageNotice.hidden = lang !== 'ar';
    frames.forEach(frame => {
      const active = frame.dataset.careerLanguage === activeFormLanguage;
      frame.hidden = !active;
      frame.inert = !active;
      frame.setAttribute('aria-hidden', String(!active));
      // Tally's widget initializes data-tally-src frames and attaches its dynamic
      // height message handler. Keep the unloaded URL there until its loader runs.
      if (active) {
        const source = withSpecialty(frame.dataset.careerSrc, activeFormLanguage);
        if (frame.dataset.tallySrc !== source) {
          frame.setAttribute('data-tally-src', source);
          if (frame.hasAttribute('src')) frame.src = source;
          frame.dataset.tallySrc = source;
        }
      }
    });
    links.forEach(link => {
      link.hidden = link.dataset.careerFallback !== activeFormLanguage;
      if (!link.dataset.careerBase) link.dataset.careerBase = link.href;
      link.href = withSpecialty(link.dataset.careerBase, activeFormLanguage);
    });
    if (window.Tally) window.Tally.loadEmbeds();
  }

  document.addEventListener('tekvanza:languagechange', syncLanguage);
  document.addEventListener('tekvanza:specialtyselected', event => {
    selectedSpecialty = event.detail;
    syncLanguage();
  });
  document.addEventListener('tekvanza:tallyready', () => {
    sheet.hidden = false;
    notice.hidden = true;
    syncLanguage();
  });
  document.addEventListener('tekvanza:tallyerror', () => {
    sheet.hidden = true;
    notice.hidden = false;
  });
  syncLanguage();
})();
