/* Select the published Careers form without reloading an already opened form. */
(() => {
  const section = document.querySelector('.career-tally');
  if (!section) return;

  const sheet = section.querySelector('.career-tally-sheet');
  const frames = [...sheet.querySelectorAll('[data-career-language]')];
  const links = [...section.querySelectorAll('[data-career-fallback]')];
  const notice = section.querySelector('#careerEmbedNotice');

  function syncLanguage() {
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    sheet.dir = lang === 'ar' ? 'rtl' : 'ltr';
    frames.forEach(frame => {
      const active = frame.dataset.careerLanguage === lang;
      frame.hidden = !active;
      frame.inert = !active;
      frame.setAttribute('aria-hidden', String(!active));
      // Tally loads only the selected frame. Keep it mounted on later switches.
      if (active && !frame.dataset.tallySrc) {
        frame.dataset.tallySrc = frame.dataset.careerSrc;
      }
    });
    links.forEach(link => { link.hidden = link.dataset.careerFallback !== lang; });
    if (window.Tally) window.Tally.loadEmbeds();
  }

  document.addEventListener('tekvanza:languagechange', syncLanguage);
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
