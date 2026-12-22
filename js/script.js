document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('#gallery > picture');
  if (slides.length < 2) return;

  const INTERVAL = 5000; // ms between slides

  // only the first photo is in the HTML with a real src; the others carry
  // data-src / data-srcset and are fetched here, so the first one loads alone
  const load = (picture) => {
    picture.querySelectorAll('[data-srcset]').forEach((el) => {
      el.srcset = el.dataset.srcset;
      el.removeAttribute('data-srcset');
    });
    picture.querySelectorAll('img[data-src]').forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
  };
  const loadAll = () => slides.forEach(load);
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
    load(slides[current]);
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

  // the rest of the photos once the page itself has finished loading
  if (document.readyState === 'complete') loadAll();
  else window.addEventListener('load', loadAll);

  const next = () => {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    load(slides[current]); // in case it wasn't fetched yet
    slides[current].classList.add('active');
    save();
  };

  setTimeout(() => {
    next();
    setInterval(next, INTERVAL);
  }, firstDelay);
});

// Email links in the footer: on computers (mouse / trackpad) a click copies
// the address and briefly says "copied" — mailto would open a mail app most
// people never set up. On phones and tablets the link stays a normal mailto.
document.addEventListener('DOMContentLoaded', () => {
  const isDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isDesktop) return;

  const copy = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // fallback for older browsers / non-https
    return new Promise((resolve, reject) => {
      const t = document.createElement('textarea');
      t.value = text;
      t.setAttribute('readonly', '');
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(t);
      ok ? resolve() : reject();
    });
  };

  document.querySelectorAll('footer a[href^="mailto:"]').forEach((link) => {
    const address = link.getAttribute('href').replace(/^mailto:/, '').split('?')[0];
    const label = link.textContent;
    let timer;

    link.title = 'click to copy';

    link.addEventListener('click', (e) => {
      e.preventDefault();
      copy(address).then(() => {
        // keep the link's width so the other footer links don't move
        link.style.display = 'inline-block';
        link.style.width = link.getBoundingClientRect().width + 'px';
        link.style.textAlign = 'center';
        link.style.textDecoration = 'none';
        link.textContent = 'copied to clipboard';
        clearTimeout(timer);
        timer = setTimeout(() => {
          link.textContent = label;
          link.style.width = '';
          link.style.display = '';
          link.style.textAlign = '';
          link.style.textDecoration = '';
        }, 1500);
      }).catch(() => {
        window.location.href = link.href; // couldn't copy: fall back to mailto
      });
    });
  });
});
