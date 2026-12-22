(() => {
  const picker = document.querySelector('.fault-picker');
  const buttons = [...picker.querySelectorAll('button')];
  const hints = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  function highlight() {
    buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(hints[i].open)));
  }
  buttons.forEach((button, index) => {
    button.hidden = false;
    hints[index].addEventListener('toggle', highlight);
    button.addEventListener('click', () => {
      hints.forEach((item, i) => { item.open = i === index; });
      highlight();
      const hint = hints[index];
      const bottom = hint.getBoundingClientRect().bottom;
      const cookie = document.querySelector('.cookie-panel:not([hidden])');
      const limit = cookie ? cookie.getBoundingClientRect().top : innerHeight - 80;
      if (bottom > limit) hint.scrollIntoView({block:'center'});
    });
  });
  highlight();
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const videos = document.querySelectorAll('video');
  function respectMotion() {
    videos.forEach(video => {
      video.autoplay = !motion.matches;
      if (motion.matches) video.pause();
      else video.play().catch(() => {});
    });
  }
  motion.addEventListener('change', respectMotion);
  if (motion.matches) respectMotion();
})();
