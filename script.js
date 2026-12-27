{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tech stack ticker: a second copy of the list makes the loop seamless. Hidden from screen readers.
  const ticker = document.querySelector('.ticker');
  if (ticker && !calm) {
    const copy = ticker.querySelector('.stack').cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    ticker.append(copy);
    ticker.classList.add('moving', 'waiting');
    // Wait until it is on screen, so visitors see the first icons first
    new IntersectionObserver((entries, observer) => {
      if (!entries.some(e => e.isIntersecting)) return;
      ticker.classList.remove('waiting');
      observer.disconnect();
    }, { threshold: .6 }).observe(ticker);
  }

  // Background video: respects reduced motion. The footer button pauses it and the ticker together.
  const video = document.querySelector('.backdrop video');
  const toggle = document.getElementById('motion');
  const label = () => { toggle.textContent = video.paused ? 'Play motion' : 'Pause motion'; };
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  toggle.addEventListener('click', () => {
    if (ticker) ticker.classList.toggle('paused', !video.paused);
    if (video.paused) video.play().catch(label);
    else video.pause();
  });
  if (!calm) video.play().catch(label);
  label();

  // Project images: if one can't load, show its alt text in its place instead of a broken-image icon
  document.querySelectorAll('.shot img, .frame img').forEach(img => {
    const showAlt = () => { img.replaceWith(img.alt); };
    if (img.complete && !img.naturalWidth) showAlt();
    else img.addEventListener('error', showAlt);
  });

  // Underline the nav item for the part of the page in view. Follows whatever #links are in the nav;
  // case study pages link back to the homepage instead, so their underline is set in the HTML.
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = links.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  const mark = () => {
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let now = 0;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) now = i; });
    if (atEnd && scrollY > 0) now = links.length - 1;
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();

  // About Me: "Read more" opens the rest of the text. Without JavaScript, all of it shows.
  const more = document.querySelector('.read-more');
  if (more) {
    const rest = document.getElementById('about-rest');
    const setOpen = open => {
      rest.hidden = !open;
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Show less' : 'Read more';
    };
    more.hidden = false;
    setOpen(false);
    more.addEventListener('click', () => {
      setOpen(rest.hidden);
      if (rest.hidden) more.closest('section').scrollIntoView({ block: 'nearest' });
      mark();
    });
  }

  // Project filter: shows the cards whose data-type includes the chosen filter
  const filter = document.querySelector('.filter');
  if (filter) {
    const buttons = [...filter.querySelectorAll('button')];
    const cards = [...document.querySelectorAll('.card')];
    filter.hidden = false;
    filter.addEventListener('click', e => {
      const chosen = e.target.closest('button');
      if (!chosen) return;
      const type = chosen.dataset.filter;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
      cards.forEach(card => { card.hidden = type !== 'all' && !card.dataset.type.split(' ').includes(type); });
      mark();
    });
  }
}
