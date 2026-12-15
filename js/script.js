document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('#gallery > picture');
  if (slides.length < 2) return;

  const INTERVAL = 5000; // ms between slides
  const KEY = 'chora-slide'; // remembers the slide between main page and info

  // read where the slideshow was on the previous page, if anywhere
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY));
  } catch (e) {}

  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ i: current, t: Date.now() }));
    } catch (e) {}
  };

  let current = Array.from(slides).findIndex(s => s.classList.contains('active'));
  if (current === -1) current = 0;

  let firstDelay = INTERVAL;

  if (saved && Number.isInteger(saved.i) && saved.i >= 0 && saved.i < slides.length) {
    // show the same photo straight away, without the cross-fade
    slides.forEach(s => { s.style.transition = 'none'; s.classList.remove('active'); });
    current = saved.i;
    slides[current].classList.add('active');
    void slides[current].offsetWidth; // apply before turning transitions back on
    requestAnimationFrame(() => slides.forEach(s => { s.style.transition = ''; }));

    // and keep the rhythm: the next change comes when it would have anyway
    const elapsed = Date.now() - (saved.t || 0);
    firstDelay = Math.max(800, INTERVAL - Math.min(elapsed, INTERVAL));
  } else {
    slides[current].classList.add('active');
    save();
  }

  const next = () => {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
    save();
  };

  setTimeout(() => {
    next();
    setInterval(next, INTERVAL);
  }, firstDelay);
});
