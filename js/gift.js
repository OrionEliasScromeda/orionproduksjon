// Gaver: stjernen pakket inn som en gave – samme animasjon som Apples julelogo.
// • Fire felt: striper øverst til venstre og nederst til høyre, store prikker i de to andre.
// • Stripene glir hele tiden, og prikkene puster lett.
// • Hvert fargeskift går som en bølge over hvert felt: prikkene/stripene krymper bort én og én,
//   får ny farge og spretter fram igjen (litt for store før de faller på plass). Bunnfargen tones over.
// • Feltene skifter ett om gangen – øverst til høyre først, som hos Apple.
(() => {
  const svg = document.querySelector('.gift');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // [felt 0: striper (bunn, stripe)], [felt 1: prikker (bunn, prikk)], [felt 2: prikker], [felt 3: striper]
  const PALS = [
    [['#f2c230', '#ff7a1a'], ['#8a2b0e', '#ff8a3d'], ['#e0761c', '#c8321a'], ['#ffb000', '#e8742a']],   // gull
    [['#b7d630', '#1f9e5a'], ['#064d35', '#1fae6b'], ['#0f8a55', '#063d2b'], ['#22b07a', '#c9e25a']],   // smaragd
    [['#a9c8ff', '#4a86ff'], ['#26208f', '#4f8bff'], ['#3a6cff', '#1d1873'], ['#7aaaff', '#d4e3ff']],   // indigo
    [['#ff3b3b', '#8a0f2a'], ['#5c0a2e', '#ff6fb5'], ['#ff7ac0', '#6b0a2a'], ['#c8143e', '#5a0820']],   // rubin
  ];
  const BOX = [[0, 0], [250, 0], [0, 250], [250, 250]];
  const KIND = ['stripes', 'dots', 'dots', 'stripes'];
  const ORDER = [1, 2, 3, 0];                    // øverst til høyre først
  const CYCLE = 1700, Q_GAP = 130, WAVE = 420;   // ms: hvor ofte, avstand mellom feltene, hvor lenge bølgen bruker over et felt
  const STRIPE_P = 36;                           // avstand mellom stripene

  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

  // bygg feltene én gang; elementene beholdes og får bare ny farge
  const quads = [...svg.querySelectorAll('.g-q')].map((qg, q) => {
    const [x0, y0] = BOX[q], [bg, fg] = PALS[0][q];
    const base = el('rect', { x: x0, y: y0, width: 250, height: 250, fill: bg, class: 'g-base' }, qg);
    const items = [];
    if (KIND[q] === 'dots') {
      const step = 40, r = 16;
      for (let y = y0 + 20; y < y0 + 260; y += step) for (let x = x0 + 20; x < x0 + 260; x += step) {
        const wrap = el('g', { class: 'g-breath' }, qg);           // pusting (ytre) …
        const c = el('circle', { cx: x, cy: y, r, fill: fg, class: 'g-el' }, wrap);   // … og fargeskift (indre)
        items.push({ node: c, wrap, x, y });
      }
    } else {
      const cx = x0 + 125, cy = y0 + 125;
      const rot = el('g', { transform: `rotate(-45 ${cx} ${cy})` }, qg);   // «\»-striper
      const slide = el('g', { class: 'g-slide' }, rot);
      for (let x = cx - 252; x <= cx + 252; x += STRIPE_P) {
        const s = el('rect', { x: x - 8, y: cy - 240, width: 16, height: 480, fill: fg, class: 'g-el' }, slide);
        items.push({ node: s, x: x0 + 125 + (x - cx) * .7, y: y0 + 125 - (x - cx) * .7 });
      }
      items.slide = slide;
    }
    return { base, items, kind: KIND[q] };
  });

  if (reduce) return;

  // stripene glir hele tiden (én stripeavstand, sømløst)
  quads.forEach((Q, q) => {
    if (Q.kind !== 'stripes') return;
    Q.items.slide.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${q === 0 ? STRIPE_P : -STRIPE_P}px)` }],
      { duration: 2600, iterations: Infinity, easing: 'linear' });
  });
  // prikkene puster lett, i en bølge
  quads.forEach((Q) => {
    if (Q.kind !== 'dots') return;
    Q.items.forEach((it) => it.wrap.animate([{ transform: 'scale(1)' }, { transform: 'scale(.86)' }, { transform: 'scale(1)' }],
      { duration: 1700, iterations: Infinity, easing: 'ease-in-out', delay: -((it.x + it.y) * 3.2) % 1700 }));
  });

  const OUT = [{ transform: 'scale(1)' }, { transform: 'scale(0)' }];
  const OUT_S = [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }];
  const IN = [{ transform: 'scale(0)' }, { transform: 'scale(1.22)', offset: .55 }, { transform: 'scale(.94)', offset: .8 }, { transform: 'scale(1)' }];
  const IN_S = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.35)', offset: .55 }, { transform: 'scaleX(.9)', offset: .8 }, { transform: 'scaleX(1)' }];

  function swapQuad(q, [bg, fg]) {
    const Q = quads[q], [x0, y0] = BOX[q];
    Q.base.style.fill = bg;
    // bølgen starter i hjørnet ved sløyfen og går utover
    const ox = q % 2 ? x0 : x0 + 250, oy = q < 2 ? y0 + 250 : y0;
    const maxD = 354;
    Q.items.forEach((it) => {
      const d = Math.min(1, Math.hypot(it.x - ox, it.y - oy) / maxD);
      const delay = d * WAVE, stripes = Q.kind === 'stripes';
      it.node.animate(stripes ? OUT_S : OUT, { duration: 190, delay, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' })
        .finished.then((a) => {
          it.node.setAttribute('fill', fg);
          it.node.animate(stripes ? IN_S : IN, { duration: 520, easing: 'cubic-bezier(.3, .7, .4, 1)', fill: 'forwards' });
          a.cancel?.();
        });
    });
  }

  let p = 0;
  setInterval(() => {
    if (document.hidden) return;
    p = (p + 1) % PALS.length;
    root.dataset.pal = String(p);
    ORDER.forEach((q, i) => setTimeout(() => swapQuad(q, PALS[p][q]), i * Q_GAP));
  }, CYCLE);
})();
