// Menylinja (PC): holder man over et menypunkt, glir et panel ned med store lenker, og siden bak blir uskarp – som på apple.com.
(() => {
  const gn = document.querySelector('.gn'), fly = gn?.querySelector('.gn-fly'), dim = document.querySelector('.gn-dim');
  if (!fly) return;
  const mq = matchMedia('(hover: hover) and (min-width: 834px)');   // sjekkes hver gang, så den virker også om vinduet gjøres bredere etterpå
  const secs = [...fly.querySelectorAll('.gn-fly-sec')];
  secs.forEach((s) => s.querySelectorAll('h2, li, .gn-fly-note').forEach((el, i) => el.style.setProperty('--i', i)));
  let cur = null, closeT = 0, openT = 0, endT = 0;
  const open = (key) => {
    if (!mq.matches) return;
    clearTimeout(closeT); clearTimeout(openT); clearTimeout(endT);
    fly.classList.remove('closing');
    if (cur === key) return;
    fly.classList.toggle('swap', !!cur);
    cur = key;
    const sec = secs.find((s) => s.dataset.fly === key);
    secs.forEach((s) => s.classList.toggle('on', s === sec));
    gn.querySelectorAll('.gn-links li').forEach((li) => li.classList.toggle('active', li.dataset.fly === key));
    fly.style.height = `${44 + sec.offsetHeight}px`;
    fly.setAttribute('aria-hidden', 'false');
    gn.classList.add('fly-open'); dim?.classList.add('on');
  };
  const close = () => {
    clearTimeout(openT);
    if (!cur && !gn.classList.contains('fly-open')) return;
    cur = null; fly.classList.add('closing'); fly.style.height = '44px'; fly.setAttribute('aria-hidden', 'true');
    secs.forEach((s) => s.classList.remove('on'));
    gn.querySelectorAll('.gn-links li.active').forEach((li) => li.classList.remove('active'));
    dim?.classList.remove('on');
    clearTimeout(endT);
    endT = setTimeout(() => { if (!cur) { gn.classList.remove('fly-open'); fly.classList.remove('closing'); } }, 620);   // linja får sitt eget glass tilbake først når panelet har lukket seg
  };
  const later = () => { clearTimeout(closeT); closeT = setTimeout(close, 180); };
  // litt «hensikt» før den åpner første gang, så den ikke blafrer når musa bare passerer; bytter man punkt, skjer det med en gang
  const want = (key) => { if (!mq.matches) return; clearTimeout(closeT); clearTimeout(openT); if (cur) open(key); else openT = setTimeout(() => open(key), 90); };
  gn.querySelectorAll('.gn-links li').forEach((li) => {
    li.addEventListener('mouseenter', () => (li.dataset.fly ? want(li.dataset.fly) : later()));
    li.addEventListener('mouseleave', () => { if (!cur) clearTimeout(openT); });
  });
  gn.querySelector('.gn-logo')?.addEventListener('mouseenter', later);
  fly.addEventListener('mouseenter', () => clearTimeout(closeT));
  gn.addEventListener('mouseleave', later);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  fly.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
})();
