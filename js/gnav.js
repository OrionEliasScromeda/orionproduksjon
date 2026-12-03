// Menylinja (PC): holder man over et menypunkt, glir et panel ned med store lenker, og siden bak blir uskarp – som på apple.com.
(() => {
  const gn = document.querySelector('.gn'), fly = gn?.querySelector('.gn-fly'), dim = document.querySelector('.gn-dim');
  if (!fly || !matchMedia('(hover: hover) and (min-width: 834px)').matches) return;
  const secs = [...fly.querySelectorAll('.gn-fly-sec')];
  secs.forEach((s) => s.querySelectorAll('h2, li').forEach((el, i) => el.style.setProperty('--i', i)));
  let cur = null, closeT = 0;
  const open = (key) => {
    clearTimeout(closeT);
    if (cur === key) return;
    cur = key;
    const sec = secs.find((s) => s.dataset.fly === key);
    secs.forEach((s) => s.classList.toggle('on', s === sec));
    gn.querySelectorAll('.gn-links li').forEach((li) => li.classList.toggle('active', li.dataset.fly === key));
    fly.style.height = `${sec.offsetHeight}px`;
    fly.setAttribute('aria-hidden', 'false');
    gn.classList.add('fly-open'); dim?.classList.add('on');
  };
  const close = () => {
    cur = null; fly.style.height = '0px'; fly.setAttribute('aria-hidden', 'true');
    secs.forEach((s) => s.classList.remove('on'));
    gn.querySelectorAll('.gn-links li.active').forEach((li) => li.classList.remove('active'));
    gn.classList.remove('fly-open'); dim?.classList.remove('on');
  };
  const later = () => { clearTimeout(closeT); closeT = setTimeout(close, 180); };
  gn.querySelectorAll('.gn-links li').forEach((li) => li.addEventListener('mouseenter', () => (li.dataset.fly ? open(li.dataset.fly) : later())));
  gn.querySelector('.gn-logo')?.addEventListener('mouseenter', later);
  fly.addEventListener('mouseenter', () => clearTimeout(closeT));
  gn.addEventListener('mouseleave', later);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  fly.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
})();
