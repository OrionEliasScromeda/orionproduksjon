// Nettside-konfigurator – bygget som Apples «Kjøp Mac/iPhone»:
// • valgene til høyre (telefon: under), forhåndsvisningen av nettsiden til venstre (telefon: øverst)
// • alt du velger vises med en gang i forhåndsvisningen, og den delen som endret seg blir markert
// • prisen oppdateres underveis; valgene lagres i lenken, så den kan deles eller åpnes igjen
// PRISENE ER VEILEDENDE OG LIGGER SAMLET HER – juster dem i P-tabellene under.
(() => {
  const root = document.querySelector('.kf');
  if (!root) return;
  const $ = (s, el = document) => el.querySelector(s);
  const kr = (n) => new Intl.NumberFormat('nb-NO').format(Math.round(n)) + ' kr';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.6v.2" stroke-linecap="round"/></svg>';

  // ── valg og priser ──
  const TYPES = [
    { v: 'landing', name: 'Landingsside', desc: 'Én side med alt det viktigste. Perfekt for en kampanje, et produkt eller en ny bedrift.', price: 9900, incl: 1, weeks: [1, 2] },
    { v: 'bedrift', name: 'Bedriftsside', desc: 'Opptil 5 sider – hjem, om oss, tjenester, prosjekter og kontakt.', price: 24900, incl: 5, weeks: [3, 4], tag: 'Mest valgt' },
    { v: 'stor', name: 'Stor nettside', desc: 'Opptil 15 sider, flere maler og mye innhold. For bedrifter med mye å vise fram.', price: 49900, incl: 15, weeks: [6, 8] },
    { v: 'butikk', name: 'Nettbutikk', desc: 'Selg varer på nett med handlekurv, Vipps og kortbetaling. Opptil 6 sider.', price: 59900, incl: 6, weeks: [5, 7] },
  ];
  const STYLES = [
    { v: 'minimal', name: 'Minimal', desc: 'Lys, luftig og ren.', price: 0 },
    { v: 'moderne', name: 'Moderne', desc: 'Mørk, dristig og teknologisk.', price: 0 },
    { v: 'premium', name: 'Eksklusiv', desc: 'Store bilder, eleganse og ro.', price: 5000 },
    { v: 'leken', name: 'Leken', desc: 'Farger, former og personlighet.', price: 0 },
  ];
  const COLORS = [
    { v: '#2557d6', name: 'Orion-blå' }, { v: '#1f7a55', name: 'Skog' }, { v: '#d23a3a', name: 'Rubin' }, { v: '#f07c2a', name: 'Solnedgang' },
    { v: '#7a5af5', name: 'Lavendel' }, { v: '#e2558f', name: 'Rosa' }, { v: '#b8892d', name: 'Gull' }, { v: '#1d1d1f', name: 'Grafitt' },
  ];
  const FONTS = [
    { v: 'sans', name: 'Moderne', desc: 'Rett og tydelig – som Apple.' },
    { v: 'serif', name: 'Klassisk', desc: 'Seriffer gir tyngde og tradisjon.' },
    { v: 'rund', name: 'Vennlig', desc: 'Myke, runde bokstaver.' },
  ];
  const PAGES = [
    { v: 'om', name: 'Om oss' }, { v: 'tjenester', name: 'Tjenester' }, { v: 'prosjekter', name: 'Prosjekter' }, { v: 'priser', name: 'Priser' },
    { v: 'ansatte', name: 'Ansatte' }, { v: 'blogg', name: 'Blogg' }, { v: 'faq', name: 'Spørsmål og svar' }, { v: 'karriere', name: 'Karriere' }, { v: 'kontakt', name: 'Kontakt' },
  ];
  const PAGE_PRICE = 1500;
  const FEATURES = [
    { group: 'Kontakt og salg', items: [
      { v: 'booking', name: 'Timebestilling', desc: 'Kundene booker time selv og får bekreftelse på e-post.', price: 6000 },
      { v: 'betaling', name: 'Nettbetaling', desc: 'Vipps, kort og faktura direkte på siden.', price: 8000 },
      { v: 'chat', name: 'Chat', desc: 'En liten chatboble for raske spørsmål.', price: 2000 },
      { v: 'nyhetsbrev', name: 'Nyhetsbrev', desc: 'Påmelding koblet til e-postverktøyet ditt.', price: 2500 },
    ] },
    { group: 'Innhold', items: [
      { v: 'videohero', name: 'Video i toppen', desc: 'En film som spiller rolig i bakgrunnen øverst.', price: 2500 },
      { v: 'galleri', name: 'Bildegalleri', desc: 'Vis fram bilder og prosjekter i et ryddig rutenett.', price: 2000 },
      { v: 'blogg', name: 'Blogg og nyheter', desc: 'Skriv innlegg selv, enkelt fra mobilen.', price: 4000 },
      { v: 'anmeldelser', name: 'Kundeomtaler', desc: 'Stjerner og sitater fra fornøyde kunder.', price: 2000 },
      { v: 'kalender', name: 'Arrangementer', desc: 'Kalender med kommende hendelser og påmelding.', price: 4000 },
      { v: 'sosiale', name: 'Instagram-feed', desc: 'De siste innleggene dine, rett på nettsiden.', price: 2000 },
      { v: 'kart', name: 'Kart og veibeskrivelse', desc: 'Vis hvor dere holder til.', price: 1000 },
    ] },
    { group: 'Avansert', items: [
      { v: 'animasjoner', name: 'Animasjoner', desc: 'Innhold som glir mykt inn når man scroller.', price: 5000 },
      { v: 'flersprak', name: 'Flere språk', desc: 'Norsk og engelsk med språkvelger.', price: 6000 },
      { v: 'sok', name: 'Søk', desc: 'Søkefelt som finner sider og innhold.', price: 3000 },
      { v: 'innlogging', name: 'Kundeportal', desc: 'Innlogging for kunder eller medlemmer.', price: 12000 },
    ] },
  ];
  const INCLUDED = ['Tilpasset mobil og nettbrett', 'Sikker tilkobling (https)', 'Kontaktskjema', 'Universell utforming', 'Cookie-varsel og personvern', 'Grunnleggende SEO', 'Rask lastetid', 'Opplæring i å endre innhold'];
  const CONTENT = [
    { v: 'tekst', name: 'Tekstforfatting', desc: 'Tekster som selger – skrevet for deg.', price: 4000 },
    { v: 'foto', name: 'Fotografering', desc: 'Bilder av bedriften, folka og produktene.', price: 6000 },
    { v: 'video', name: 'Film til nettsiden', desc: 'En kort film som viser hvem dere er.', price: 12000 },
    { v: 'drone', name: 'Dronebilder', desc: 'Flotte bilder og film fra lufta.', price: 5000 },
    { v: 'logo', name: 'Logo og visuell profil', desc: 'Ny logo, farger og skrift som henger sammen.', price: 8000 },
    { v: 'animlogo', name: 'Animert logo', desc: 'Logoen din i bevegelse – til nettsiden og sosiale medier.', price: 4000 },
  ];
  const SEO = [
    { v: 'avansert', name: 'Avansert SEO', desc: 'Søkeordanalyse og optimalisering av hver side.', price: 6000 },
    { v: 'google', name: 'Google-bedriftsprofil', desc: 'Synlig på kart og i lokale søk.', price: 1500 },
    { v: 'analytics', name: 'Besøksstatistikk', desc: 'Se hvor mange som besøker, og hva de gjør.', price: 1500 },
    { v: 'annonser', name: 'Oppsett av annonser', desc: 'Google- og Meta-annonser klare til bruk.', price: 4000 },
  ];
  const DOMAIN = [
    { v: 'har', name: 'Jeg har domene', desc: 'Vi kobler nettsiden til domenet ditt.' },
    { v: 'ny', name: 'Jeg trenger et domene', desc: 'Vi hjelper deg å registrere det (ca. 150 kr i året hos registraren).' },
  ];
  const CARE = [
    { v: 'selv', name: 'Jeg drifter selv', desc: 'Du får alle filene og står helt fritt.', month: 0 },
    { v: 'basis', name: 'Basis', desc: 'Hosting, sikker tilkobling og daglig sikkerhetskopi.', month: 290 },
    { v: 'pluss', name: 'Pluss', desc: 'Alt i Basis, pluss oppdateringer, overvåking og 1 time endringer i måneden.', month: 790, tag: 'Anbefalt' },
    { v: 'pro', name: 'Pro', desc: 'Alt i Pluss, 3 timer endringer, månedlig rapport og prioritert support.', month: 1490 },
  ];
  const TIME = [
    { v: 'standard', name: 'Standard', desc: '' },
    { v: 'ekspress', name: 'Ekspress', desc: 'Omtrent halve tiden. +20 % på prisen.' },
  ];
  const PAY_MONTHS = 12;   // antall måneder ved delbetaling
  const PAY = [
    { v: 'full', name: 'Betal alt på én gang', desc: 'Ett samlet beløp når nettsiden er ferdig.' },
    { v: 'mnd', name: 'Betal per måned', desc: `Fordelt på ${PAY_MONTHS} like månedlige beløp.` },
  ];
  const DEFAULT_PAGES = { landing: [], bedrift: ['om', 'tjenester', 'prosjekter', 'kontakt'], stor: ['om', 'tjenester', 'prosjekter', 'priser', 'ansatte', 'blogg', 'faq', 'kontakt'], butikk: ['om', 'faq', 'kontakt'] };
  const findOpt = (list, v) => list.find((o) => o.v === v);
  const allFeat = FEATURES.flatMap((g) => g.items);

  // ── tilstand (lagres i lenken) ──
  const DEF = { name: '', type: 'bedrift', style: 'minimal', color: '#2557d6', font: 'sans', pages: DEFAULT_PAGES.bedrift.slice(), features: [], content: [], seo: [], domain: 'ny', domainName: '', care: 'pluss', time: 'standard', pay: 'full' };
  let S = JSON.parse(JSON.stringify(DEF));
  try { const h = location.hash.slice(1); if (h.startsWith('k=')) S = { ...S, ...JSON.parse(decodeURIComponent(escape(atob(h.slice(2))))) }; } catch (e) {}
  const save = () => { try { history.replaceState(null, '', '#k=' + btoa(unescape(encodeURIComponent(JSON.stringify(S))))); } catch (e) {} };

  // ── bygg valgene ──
  const opts = $('.kf-opts');
  const card = (type, name, o, priceHtml, extra = '') => `
    <label class="kf-card"><input type="${type}" name="${name}" value="${o.v}">
      ${type === 'checkbox' ? `<span class="kf-check" aria-hidden="true">${CHECK}</span>` : ''}
      <span class="kf-card-main">${o.tag ? `<span class="kf-tag">${o.tag}</span>` : ''}${extra}<b>${o.name}</b>${o.desc ? `<small>${o.desc}</small>` : ''}</span>
      ${priceHtml != null ? `<span class="kf-price${priceHtml === 'Inkludert' ? ' inc' : ''}">${priceHtml}</span>` : ''}
    </label>`;
  // alle priser vises enten som engangsbeløp eller per måned, avhengig av betalingsvalget øverst
  const fmt = (p) => (S.pay === 'mnd' ? kr(Math.round(p / PAY_MONTHS)) + '/mnd' : kr(p));
  const plus = (p) => (p ? `<i class="kf-p" data-p="${p}">+ ${fmt(p)}</i>` : 'Inkludert');
  const abs = (p) => `<i class="kf-p" data-p="${p}" data-abs>${fmt(p)}</i>`;
  const refreshPrices = () => form.querySelectorAll('.kf-p').forEach((el) => { el.textContent = (el.hasAttribute('data-abs') ? '' : '+ ') + fmt(+el.dataset.p); });
  const head = (title, sub, help) => `<h2>${title}${sub ? ` <span>${sub}</span>` : ''}</h2>${help ? `<button type="button" class="kf-help" data-help="${help}">${INFO}<span>${HELP[help].link}</span></button>` : ''}`;

  // små, detaljerte forhåndsvisninger av hver stil (ikonene på stilkortene)
  const MINI = {
    minimal: '<span class="m-lines"></span><span class="m-nav"><b></b><u><i></i><i></i><i></i></u><em></em></span><span class="m-hero"><i class="m-dot"></i><i class="m-badge"></i><i class="m-h"></i><i class="m-p"></i><i class="m-btn"></i></span>',
    moderne: '<span class="m-nav"><b></b><u><i></i><i></i><i></i></u><em></em></span><span class="m-word">Teknologi</span><span class="m-cards"><i><s></s><s></s><s></s><s></s><s></s></i><i class="on"><s></s><s></s><s></s><s></s><s></s></i><i><s></s><s></s><s></s><s></s><s></s></i></span>',
    premium: '<span class="m-bg"></span><span class="m-nav"><b></b><u><i></i><i></i><i></i></u><em></em></span><span class="m-txt"><i class="m-h"></i><i class="m-h s"></i><i class="m-p"></i><span class="m-btns"><i></i><i></i></span></span>',
    leken: '<span class="m-nav"><b></b><u><i></i><i></i><i></i></u><em></em></span><span class="m-head"><i></i><i class="red"></i><s></s></span><span class="m-row"><i style="--c:#5b93bd"></i><i style="--c:#e8341c"></i><i style="--c:#e07ad0"></i><i style="--c:#7d7a2a"></i></span><span class="m-line"><b></b></span>',
  };
  const HELP = {
    type: { link: 'Hvilken passer for deg?', title: 'Hvilken type nettside passer for deg?', body: [
      ['Landingsside', 'Én lang side som forteller alt det viktigste. Rask å lage og perfekt for en kampanje, et arrangement, et produkt eller en ny bedrift.'],
      ['Bedriftsside', 'Den vanligste. Noen få sider der kundene finner hvem dere er, hva dere tilbyr og hvordan de tar kontakt.'],
      ['Stor nettside', 'For bedrifter med mange tjenester, ansatte eller mye innhold – med blogg, flere maler og god struktur.'],
      ['Nettbutikk', 'Hvis du vil selge varer på nett. Med handlekurv, betaling, frakt og ordreoversikt.']] },
    style: { link: 'Hva er forskjellen?', title: 'Velg en stil som passer bedriften', body: [
      ['Minimal', 'Mye luft og få farger. Det gir et rolig og profesjonelt inntrykk – passer de fleste.'],
      ['Moderne', 'Mørk bakgrunn, sterke farger og glød. Passer teknologi, kreative bedrifter og unge merkevarer.'],
      ['Eksklusiv', 'Store bilder, elegant skrift og ro. Passer restauranter, hotell, eiendom og eksklusive produkter.'],
      ['Leken', 'Fargerike former og runde kanter. Passer barn, mat, arrangementer og bedrifter med mye personlighet.']] },
    pages: { link: 'Hvor mange sider trenger jeg?', title: 'Hvor mange sider trenger jeg?', body: [
      ['Start enkelt', 'De fleste bedrifter klarer seg godt med 4–5 sider. Det er lettere for kundene å finne fram, og du kan alltid legge til flere senere.'],
      ['Hva teller som en side?', 'Hver egen side i menyen, for eksempel «Om oss» eller «Kontakt». Forsiden er alltid med.']] },
    features: { link: 'Hva trenger jeg egentlig?', title: 'Hvilke funksjoner trenger jeg?', body: [
      ['Velg det kundene dine trenger', 'Tenk på hva en kunde vil gjøre på siden: bestille time, kjøpe noe, lese, eller bare ta kontakt? Velg funksjonene som gjør det enkelt.'],
      ['Usikker?', 'Velg det du tror – vi går gjennom alt sammen før noe settes i gang, og du kan legge til mer senere.']] },
    content: { link: 'Hvorfor velge dette?', title: 'Innhold fra samme person', body: [
      ['Alt på ett sted', 'Orion lager film, foto, droneopptak, design og animasjon selv. Da henger nettsiden og innholdet sammen – uten ekstra byråer.'],
      ['Har du alt fra før?', 'Helt i orden. Da bruker vi tekstene og bildene du allerede har.']] },
    care: { link: 'Hva er drift?', title: 'Hva er drift og vedlikehold?', body: [
      ['Hosting', 'Nettsiden må ligge på en server for å være på nett. Det ordner vi i alle avtalene.'],
      ['Oppdateringer og sikkerhet', 'Vi holder alt oppdatert, tar sikkerhetskopi og passer på at siden er rask og trygg.'],
      ['Endringer', 'I Pluss og Pro får du timer hver måned til å endre tekst, bilder eller legge til nytt.']] },
  };

  opts.innerHTML = `
    <section class="kf-sec" data-k="name">
      ${head('Din bedrift.', 'Hva heter den?')}
      <label class="kf-field"><span>Navn på bedriften</span><input type="text" name="name" maxlength="40" placeholder="Din bedrift" autocomplete="organization"></label>
      <p class="kf-note">Navnet brukes i forhåndsvisningen og i forespørselen.</p>
    </section>
    <div class="kf-pay" role="radiogroup" aria-label="Vis priser som">
      <label><input type="radio" name="pay" value="full"><span><b>Engangsbeløp</b><small class="kf-pay-full"></small></span></label>
      <label><input type="radio" name="pay" value="mnd"><span><b>Per måned</b><small class="kf-pay-mnd"></small></span></label>
    </div>
    <section class="kf-sec" data-k="type">
      ${head('Type nettside.', 'Hva skal den gjøre?', 'type')}
      <div class="kf-list">${TYPES.map((o) => card('radio', 'type', o, abs(o.price), '')).join('')}</div>
    </section>
    <section class="kf-sec" data-k="style">
      ${head('Designstil.', 'Hvilken følelse vil du gi?', 'style')}
      <div class="kf-list two">${STYLES.map((o) => card('radio', 'style', o, plus(o.price), `<span class="kf-mini" data-s="${o.v}" aria-hidden="true">${MINI[o.v]}</span>`)).join('')}</div>
    </section>
    <section class="kf-sec" data-k="color">
      ${head('Farge.', 'Velg hovedfargen din.')}
      <div class="kf-swatches" role="radiogroup" aria-label="Farge">
        ${COLORS.map((c) => `<label class="kf-sw" style="--c:${c.v}" title="${c.name}"><input type="radio" name="color" value="${c.v}" aria-label="${c.name}"><span></span></label>`).join('')}
        <label class="kf-sw custom" title="Egen farge"><input type="color" name="colorCustom" aria-label="Velg egen farge" value="#2557d6"><span></span></label>
      </div>
      <p class="kf-swname"></p>
    </section>
    <section class="kf-sec" data-k="font">
      ${head('Typografi.', 'Hvordan skal teksten se ut?')}
      <div class="kf-list">${FONTS.map((o) => card('radio', 'font', o, null)).join('')}</div>
    </section>
    <section class="kf-sec" data-k="pages">
      ${head('Sider.', 'Hva skal være i menyen?', 'pages')}
      <p class="kf-note kf-pages-note"></p>
      <div class="kf-list">${PAGES.map((o) => card('checkbox', 'pages', o, '')).join('')}</div>
    </section>
    <section class="kf-sec" data-k="features">
      ${head('Funksjoner.', 'Hva skal kundene kunne gjøre?', 'features')}
      ${FEATURES.map((g) => `<p class="kf-group">${g.group}</p><div class="kf-list">${g.items.map((o) => card('checkbox', 'features', o, plus(o.price))).join('')}</div>`).join('')}
      <p class="kf-group">Inkludert i alle nettsider</p>
      <ul class="kf-incl">${INCLUDED.map((t) => `<li>${OK}<span>${t}</span></li>`).join('')}</ul>
    </section>
    <section class="kf-sec" data-k="content">
      ${head('Innhold og produksjon.', 'Film, foto og design fra samme person.', 'content')}
      <div class="kf-list">${CONTENT.map((o) => card('checkbox', 'content', o, plus(o.price))).join('')}</div>
    </section>
    <section class="kf-sec" data-k="seo">
      ${head('Synlighet.', 'Bli funnet på Google.')}
      <div class="kf-list">${SEO.map((o) => card('checkbox', 'seo', o, plus(o.price))).join('')}</div>
    </section>
    <section class="kf-sec" data-k="domain">
      ${head('Domene.', 'Adressen til nettsiden.')}
      <div class="kf-list">${DOMAIN.map((o) => card('radio', 'domain', o, null)).join('')}</div>
      <label class="kf-field"><span class="kf-dom-label">Ønsket domene</span><input type="text" name="domainName" maxlength="60" placeholder="dinbedrift.no" autocapitalize="off" spellcheck="false"></label>
    </section>
    <section class="kf-sec" data-k="care">
      ${head('Drift og vedlikehold.', 'Vi passer på siden for deg.', 'care')}
      <div class="kf-list">${CARE.map((o) => card('radio', 'care', o, o.month ? kr(o.month) + '/mnd' : '0 kr')).join('')}</div>
    </section>
    <section class="kf-sec" data-k="time">
      ${head('Leveringstid.', 'Når trenger du den?')}
      <div class="kf-list">${TIME.map((o) => card('radio', 'time', o, o.v === 'ekspress' ? '+20 %' : null)).join('')}</div>
    </section>
    <section class="kf-sum" id="oppsummering" aria-live="polite">
      <h2>Oppsummering</h2>
      <ul class="kf-lines"></ul>
      <div class="kf-total"><span>Totalt, eks. mva.</span><b class="kf-total-n"></b></div>
      <p class="kf-split"></p>
      <p class="kf-monthly"></p>
      <p class="kf-when"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span class="kf-when-t"></span></p>
      <a class="kf-btn kf-send" href="#">Send forespørsel</a>
      <div class="kf-links">
        <button type="button" data-act="share">Kopier lenke til oppsettet</button>
        <button type="button" data-act="copy">Kopier oppsummering</button>
        <button type="button" data-act="reset">Start på nytt</button>
      </div>
      <p class="kf-fine">Prisene er veiledende og eks. mva. Du får et fast tilbud etter en kort, uforpliktende prat – ingenting bestilles før du har sagt ja.</p>
    </section>`;

  // ── fyll inn tilstanden i skjemaet ──
  const form = opts;
  const syncForm = () => {
    form.querySelectorAll('input').forEach((i) => {
      const n = i.name;
      if (i.type === 'radio') i.checked = S[n] === i.value;
      else if (i.type === 'checkbox') i.checked = (S[n] || []).includes(i.value);
      else if (n === 'name' || n === 'domainName') { if (document.activeElement !== i) i.value = S[n]; }
      else if (n === 'colorCustom') i.value = S.color;
    });
    const custom = !COLORS.some((c) => c.v === S.color);
    form.querySelector('.kf-sw.custom').classList.toggle('on', custom);
    if (custom) form.querySelector('.kf-sw.custom input').checked = true;
  };

  // ── pris ──
  const calc = () => {
    const t = findOpt(TYPES, S.type), lines = [];
    lines.push([t.name, t.price]);
    const st = findOpt(STYLES, S.style); if (st.price) lines.push(['Design: ' + st.name, st.price]);
    const pageCount = S.type === 'landing' ? 1 : 1 + S.pages.length, extra = Math.max(0, pageCount - t.incl);
    if (extra) lines.push([`${extra} ekstra ${extra === 1 ? 'side' : 'sider'}`, extra * PAGE_PRICE]);
    S.features.forEach((v) => { const f = findOpt(allFeat, v); if (!f) return; const p = v === 'betaling' && S.type === 'butikk' ? 0 : f.price; lines.push([f.name, p]); });
    S.content.forEach((v) => { const f = findOpt(CONTENT, v); if (f) lines.push([f.name, f.price]); });
    S.seo.forEach((v) => { const f = findOpt(SEO, v); if (f) lines.push([f.name, f.price]); });
    let sum = lines.reduce((a, l) => a + l[1], 0);
    if (S.time === 'ekspress') { const add = Math.round(sum * .2); lines.push(['Ekspress levering', add]); sum += add; }
    const care = findOpt(CARE, S.care);
    let [w1, w2] = t.weeks;
    if (S.content.some((v) => ['foto', 'video', 'drone'].includes(v))) { w1 += 1; w2 += 1; }
    if (S.features.includes('innlogging')) { w1 += 1; w2 += 2; }
    if (S.time === 'ekspress') { w1 = Math.max(1, Math.ceil(w1 / 2)); w2 = Math.max(1, Math.ceil(w2 / 2)); }
    const per = Math.ceil(sum / PAY_MONTHS);
    return { lines, sum, per, monthly: S.pay === 'mnd', month: care.month, careName: care.name, weeks: w1 === w2 ? `${w1} ${w1 === 1 ? 'uke' : 'uker'}` : `${w1}–${w2} uker`, pageCount, extra, incl: t.incl };
  };

  // ── forhåndsvisningen ──
  const ICON = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 3.2c.5-.4 1.2-.3 1.6.2l2 2.6c.4.5.3 1.2-.1 1.6L8.9 8.8c.9 2.3 3.3 4.7 5.6 5.6l1.2-1.2c.4-.4 1.1-.5 1.6-.1l2.6 2c.5.4.6 1.1.2 1.6l-1.3 1.7c-.6.8-1.6 1.1-2.5.8-5.2-1.7-9.3-5.8-11-11-.3-.9 0-1.9.8-2.5z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5" stroke-linecap="round"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke-linecap="round"/></svg>',
    burger: '<svg class="pv-burger" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/></svg>',
  };
  const POSTERS = ['video/02-poster.jpg', 'video/03-poster.jpg', 'video/04-poster.jpg', 'video/01-poster.jpg', 'video/drone-1-poster.jpg', 'video/anim-1-poster.jpg'];
  const img = (i, cls = '') => (S.content.includes('foto') || S.content.includes('video') || S.content.includes('drone'))
    ? `<div class="pv-img ${cls}" style="background-image:url('${POSTERS[i % POSTERS.length]}')"></div>` : `<div class="pv-ph ${cls}"></div>`;
  const HERO = {
    landing: ['Én side. <span>Ett tydelig budskap.</span>', 'Alt kundene trenger å vite – samlet på ett sted, og lett å handle på.'],
    bedrift: ['Vi hjelper deg <span>videre.</span>', 'Kvalitet, erfaring og service – fra første samtale til ferdig resultat.'],
    stor: ['Alt du trenger, <span>på ett sted.</span>', 'Tjenester, folk og prosjekter – samlet i én oversiktlig nettside.'],
    butikk: ['Nyheter i <span>butikken.</span>', 'Fri frakt over 800 kr. Betal enkelt med Vipps eller kort.'],
  };

  const PLANS = [
    ['Befaring', 'Gratis', '', ['Uforpliktende første samtale', 'Gjennomgang av behovet ditt', 'Tydelig pristilbud', 'Svar innen én virkedag', 'Ingen bindingstid']],
    ['Standard', '4 990', '/mnd', ['Alt i Befaring', 'Fast kontaktperson', 'Prioritert oppfølging', 'Månedlig rapport', 'Utvidet garanti']],
    ['Premium', '9 990', '/mnd', ['Alt i Standard', 'Hjelp døgnet rundt', 'Personlig rådgiver', 'Full oversikt og analyse', 'Ekstra sikkerhet']],
  ];
  // ── Leken: plakatserie med egne illustrasjoner (riso-stil: få flate farger + korn) ──
  const GRAIN = '<filter id="pvGrain"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .1  0 0 0 -2.4 1.25" result="n"/><feComposite in="n" in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>';
  const ILLU = {
    cup: '<path d="M52 92h86l-8 74a14 14 0 0 1-14 12H74a14 14 0 0 1-14-12z" fill="#f3ead8"/><path d="M136 108h12a18 18 0 0 1 0 36h-16" fill="none" stroke="#1b1b1b" stroke-width="9"/><rect x="46" y="84" width="98" height="14" rx="4" fill="#1b1b1b"/><path d="M78 70c-8-12 8-18 0-32M98 70c-8-12 8-18 0-32M118 70c-8-12 8-18 0-32" fill="none" stroke="#f3ead8" stroke-width="5" stroke-linecap="round"/><path d="M62 120h70l-2 16H64z" fill="#e8341c"/>',
    pencil: '<g transform="rotate(-38 100 110)"><rect x="40" y="94" width="104" height="30" fill="#f3c33d"/><rect x="40" y="94" width="104" height="10" fill="#fff" opacity=".35"/><path d="M144 94l30 15-30 15z" fill="#f3ead8"/><path d="M164 104l10 5-10 5z" fill="#1b1b1b"/><rect x="26" y="94" width="16" height="30" fill="#9aa0a6"/><rect x="12" y="94" width="16" height="30" rx="6" fill="#e07ad0"/></g><path d="M40 168c22-10 40 8 62-2s40-16 58-4" fill="none" stroke="#1b1b1b" stroke-width="5" stroke-linecap="round"/>',
    laptop: '<rect x="46" y="58" width="108" height="74" rx="6" fill="#1b1b1b"/><rect x="54" y="66" width="92" height="58" fill="#f3ead8"/><rect x="62" y="74" width="40" height="8" fill="#e8341c"/><rect x="62" y="88" width="70" height="5" fill="#1b1b1b" opacity=".6"/><rect x="62" y="98" width="56" height="5" fill="#1b1b1b" opacity=".6"/><rect x="62" y="108" width="30" height="9" rx="4" fill="#5b93bd"/><path d="M30 134h140l-10 16H40z" fill="#f3ead8"/><rect x="88" y="136" width="24" height="4" rx="2" fill="#1b1b1b" opacity=".4"/>',
    rocket: '<path d="M100 32c26 18 34 52 26 92H74c-8-40 0-74 26-92z" fill="#f3ead8"/><circle cx="100" cy="78" r="13" fill="#5b93bd" stroke="#1b1b1b" stroke-width="6"/><path d="M74 104l-22 28 26-4zM126 104l22 28-26-4z" fill="#e8341c"/><path d="M84 124h32l-6 12H90z" fill="#1b1b1b"/><path d="M92 138c-4 14 8 22 8 34 0-12 12-20 8-34z" fill="#f3c33d"/>',
    phone: '<rect x="70" y="40" width="62" height="118" rx="12" fill="#1b1b1b"/><rect x="77" y="52" width="48" height="92" rx="4" fill="#f3ead8"/><path d="M86 86c0-10 8-16 15-16s15 6 15 16c0 14-15 22-15 22s-15-8-15-22z" fill="#e8341c"/><rect x="92" y="44" width="18" height="4" rx="2" fill="#f3ead8" opacity=".5"/><path d="M40 70l14 6M38 98h16M40 126l14-6M162 70l-14 6M164 98h-16M162 126l-14-6" stroke="#1b1b1b" stroke-width="5" stroke-linecap="round"/>',
  };
  const STEPS = [
    { t: '09:00', n: 'Første prat', tag: 'Samtale', c: '#5b93bd', i: 'cup', d: 'En kaffe og en ærlig prat om hva du egentlig trenger.', lead: 'Vi starter med å lytte. Det meste blir enklere når målet er tydelig.', s: ['Du forteller om bedriften, kundene og hva siden skal gjøre.', 'Vi ser på hva du har fra før – logo, tekst, bilder.', 'Du får et fast pristilbud, uten overraskelser.', 'Vi avtaler en plan og en dato for lansering.'], k: [['30 min', 'Varighet'], ['0 kr', 'Pris'], ['1 dag', 'Svartid']] },
    { t: '10:30', n: 'Skisse', tag: 'Design', c: '#e8341c', i: 'pencil', d: 'Første utkast på papir, så på skjerm. Du ser alt før vi bygger.', lead: 'Designet lages for dine kunder – ikke for en mal.', s: ['Vi skisserer oppsett og flyt for de viktigste sidene.', 'Farger, skrift og bilder velges sammen med deg.', 'Du får se hele siden på PC og mobil.', 'Vi justerer til du er fornøyd.'], k: [['2 runder', 'Endringer'], ['100 %', 'Skreddersydd'], ['PC + mobil', 'Visninger']] },
    { t: '13:00', n: 'Bygging', tag: 'Kode', c: '#e07ad0', i: 'laptop', d: 'Rask, trygg og laget for å bli funnet på Google.', lead: 'Vi bygger siden så den er rask, trygg og enkel å oppdatere.', s: ['Hver side bygges og testes på ekte mobiler.', 'Teksten skrives så Google forstår hva du tilbyr.', 'Skjema, booking og betaling kobles på.', 'Alt sjekkes for fart og universell utforming.'], k: [['< 1 sek', 'Lastetid'], ['SSL', 'Sikkerhet'], ['WCAG', 'Tilgjengelig']] },
    { t: '15:00', n: 'Lansering', tag: 'Live', c: '#7d7a2a', i: 'rocket', d: 'Siden går live på ditt domene. Vi trykker på knappen sammen.', lead: 'Lanseringsdagen er en rolig dag – alt er testet på forhånd.', s: ['Domenet kobles til og e-post settes opp.', 'Siden meldes inn hos Google.', 'Du får en kort opplæring i å endre innhold.', 'Vi følger med på at alt går som det skal.'], k: [['1 dag', 'Lansering'], ['Google', 'Innmeldt'], ['30 min', 'Opplæring']] },
    { t: '16:30', n: 'Oppfølging', tag: 'Drift', c: '#5b93bd', i: 'phone', d: 'Vi passer på siden etterpå, så du kan tenke på kundene.', lead: 'En nettside er aldri helt ferdig. Vi er her når du trenger oss.', s: ['Oppdateringer og sikkerhetskopi hver dag.', 'Små endringer når du trenger dem.', 'Månedlig rapport om besøk og kontakt.', 'Én kontaktperson som kjenner siden din.'], k: [['24/7', 'Overvåking'], ['Daglig', 'Backup'], ['1 person', 'Kontakt']] },
  ];
  const illu = (k, cls = '') => `<svg class="pv-illu ${cls}" viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#pvGrain)">${ILLU[k]}</g></svg>`;
  const TILT = [-3, 2.5, -1.5, 3, -2.5];

  const BADGE = { landing: 'Lanseres snart', bedrift: 'Over 300 fornøyde kunder', stor: 'Over 300 fornøyde kunder', butikk: 'Fri frakt over 800 kr' };

  const renderPreview = () => {
    const name = S.name.trim() || 'Din bedrift', f = new Set(S.features), shop = S.type === 'butikk' || f.has('betaling');
    const pageNames = S.type === 'landing' ? [] : ['Hjem', ...S.pages.map((v) => findOpt(PAGES, v).name)];
    if (S.type === 'butikk') pageNames.splice(1, 0, 'Butikk');
    const shown = pageNames.slice(0, 6), more = pageNames.length - shown.length;
    const [h1, lead] = HERO[S.type];
    const cta = f.has('booking') ? 'Bestill time' : shop ? 'Se produktene' : 'Ta kontakt';
    const sec = (k, html, cls = '') => `<section class="pv-sec ${cls}" data-pv="${k}"><div class="pv-wrap">${html}</div></section>`;
    let h = '';
    h += `<nav class="pv-nav" data-pv="nav pages name font">
      <div class="pv-logo" data-pv="name"><img src="img/orion-mark.svg" alt="" width="15" height="15"><span class="pv-word">${esc(S.name.trim()) || 'Din bedrift'}</span></div>
      <div class="pv-links">${shown.map((p, i) => `<a class="${i === 0 ? 'on' : ''}">${p}</a>`).join('')}${more > 0 ? `<a>Mer</a>` : ''}</div>
      <div class="pv-icons">${f.has('sok') ? ICON.search : ''}${f.has('flersprak') ? '<span class="pv-lang">NO</span>' : ''}${shop ? `<span class="pv-cart">${ICON.cart}<b>2</b></span>` : ''}${f.has('innlogging') ? '<span class="pv-login">Logg inn</span>' : ''}<span class="pv-cta">${cta}</span>${S.style === 'leken' ? `<span class="pv-clock"><em>${STEPS[0].t}</em> ${STEPS[0].n.toLowerCase()}</span>` : ''}<span class="pv-call">${ICON.phone}</span>${ICON.burger}</div>
    </nav>`;
    const media = f.has('videohero')
      ? `<div class="pv-media pv-ph" data-pv="videohero"><video src="video/02-720.mp4" poster="video/02-poster.jpg" muted loop playsinline autoplay></video><span class="pv-play">${ICON.play}Film</span></div>`
      : (S.content.includes('foto') || S.content.includes('video') || S.content.includes('drone')) ? `<div class="pv-media">${img(1, '')}</div>`.replace('class="pv-img ', 'class="pv-img " style="height:100%;') : `<div class="pv-media pv-ph"></div>`;
    h += `<header class="pv-hero" data-pv="hero type style color">
      ${S.style === 'premium' ? `<div class="pv-bg">${f.has('videohero') ? '<video src="video/02-720.mp4" muted loop playsinline autoplay style="width:100%;height:100%;object-fit:cover"></video>' : '<div class="pv-silk"></div>'}</div>` : ''}
      ${S.style === 'minimal' ? '<div class="pv-lines"></div>' : ''}
      ${S.style === 'leken' ? `<svg width="0" height="0" style="position:absolute">${GRAIN}</svg>
      <div class="pv-lk-head"><h1>${h1}</h1><div class="pv-lk-side"><p>${lead}</p><span class="pv-mono">Scroll sidelengs ⟶</span></div></div>
      <div class="pv-strip">${[...STEPS, ...STEPS].map((s, n, a, i = n % STEPS.length) => `<button type="button" class="pv-post" data-i="${i}" style="--c:${s.c};--r:${TILT[i]}deg"><span class="pv-post-art">${illu(s.i)}</span>
        <span class="pv-post-t"><em>${s.t}</em><b>${s.n}</b></span><span class="pv-post-d">${s.d}</span><span class="pv-tag">${s.tag}</span></button>`).join('')}</div>
      <div class="pv-time"><div class="pv-time-line">${STEPS.map((s) => `<i><span>${s.t}</span></i>`).join('')}<b class="pv-time-dot"></b></div>
        <div class="pv-time-f"><span>Skreddersydd · 5 steg · ${esc(S.name.trim()) || 'din bedrift'}</span><span>Laget med omtanke, mest om morgenen</span></div></div>` : ''}
      ${S.style === 'moderne' ? `<div class="pv-mega">Teknologi</div>
      <div class="pv-plans">${PLANS.map((p, i) => `<div class="pv-plan${i === 1 ? ' on' : ''}"><span class="pv-plan-l">${p[0]}</span><b class="pv-plan-p">${p[1]}${p[2] ? `<small>${p[2]}</small>` : ''}</b>
        <ul>${p[3].map((t) => `<li><i>${ICON.check}</i>${t}</li>`).join('')}</ul><a class="pv-plan-b">Kom i gang</a></div>`).join('')}</div>
      <div class="pv-plans-f"><span class="pv-tog"><i></i></span>Fast avtale<span class="pv-pill">${lead}</span></div>` : ''}
      <div class="pv-wrap">
        ${S.style === 'minimal' ? `<i class="pv-dot"></i><span class="pv-badge">${BADGE[S.type]}</span>` : ''}
        <h1>${h1}</h1>
        <p class="pv-lead">${lead}</p>
        <div class="pv-hero-btns"><a class="pv-btn">${cta}</a>${S.type !== 'landing' && S.style !== 'minimal' ? '<a class="pv-btn ghost">Les mer</a>' : ''}</div>
        ${S.style !== 'premium' && S.style !== 'minimal' ? media : ''}
      </div>
    </header>`;
    if (f.has('sok')) h += sec('sok', `<div class="pv-search">${ICON.search}Søk etter tjenester, produkter eller artikler …</div>`);
    if (shop) h += sec('betaling type', `<h2>Populære produkter</h2><p class="pv-lead">Håndplukket for deg denne uken.</p>
      <div class="pv-grid3">${['Produkt én', 'Produkt to', 'Produkt tre'].map((p, i) => `<div class="pv-card pv-prod">${img(i + 2)}<div class="pv-card-b"><div><b>${p}</b><span>${[499, 899, 1290][i]} kr</span></div><span class="pv-add">+</span></div></div>`).join('')}</div>
      <div class="pv-pay"><span>Vipps</span><span>Visa</span><span>Mastercard</span><span>Klarna</span></div>`);
    if (S.type !== 'butikk' && S.style !== 'moderne' && S.style !== 'leken') h += sec('pages type', `<h2>${S.type === 'landing' ? 'Dette får du' : 'Våre tjenester'}</h2><p class="pv-lead">Det vi er best på – forklart enkelt.</p>
      <div class="pv-grid3">${['Rådgivning', 'Gjennomføring', 'Oppfølging'].map((t) => `<div class="pv-card pv-svc"><i></i><b>${t}</b><span>Kort og tydelig om hva kunden får, og hvorfor det er verdt det.</span></div>`).join('')}</div>`);
    if (f.has('booking')) h += sec('booking', `<h2>Bestill time</h2><p class="pv-lead">Velg en dag og et tidspunkt som passer deg.</p>
      <div class="pv-book"><div class="pv-card pv-cal"><div class="pv-cal-h"><span>Desember</span><span>‹ ›</span></div><div class="pv-days">${['M', 'T', 'O', 'T', 'F', 'L', 'S'].map((d) => `<span class="h">${d}</span>`).join('')}${Array.from({ length: 21 }, (_, i) => `<span class="${i === 9 ? 'on' : i % 7 > 4 ? 'x' : ''}">${i + 1}</span>`).join('')}</div></div>
      <div class="pv-card pv-slots"><b>Ledige tider onsdag 10.</b>${['09:00', '10:30', '12:00', '13:30', '15:00', '16:30'].map((t, i) => `<span class="${i === 2 ? 'on' : ''}">${t}</span>`).join('')}</div></div>`);
    if (f.has('galleri') || S.pages.includes('prosjekter')) h += sec('galleri pages', `<h2>${f.has('galleri') ? 'Galleri' : 'Prosjekter'}</h2><p class="pv-lead">Et utvalg av det vi har gjort.</p>
      <div class="pv-gal">${[0, 1, 2, 3, 4].map((i) => img(i + 1)).join('')}</div>`);
    if (f.has('anmeldelser')) h += sec('anmeldelser', `<h2>Hva kundene sier</h2><p class="pv-lead">4,9 av 5 basert på 128 omtaler.</p>
      <div class="pv-grid3">${['«Raske, hyggelige og veldig dyktige. Anbefales!»', '«Akkurat det vi trengte – og mer til.»', '«Proft fra start til slutt.»'].map((q, i) => `<div class="pv-card pv-quote"><div class="pv-stars">★★★★★</div><p>${q}</p><span>${['Kari N.', 'Ola H.', 'Siri B.'][i]}</span></div>`).join('')}</div>`);
    if (f.has('kalender')) h += sec('kalender', `<h2>Kommende arrangementer</h2><p class="pv-lead">Meld deg på direkte.</p>
      ${[['12', 'des', 'Julemarked', 'Lørdag kl. 11–16'], ['18', 'jan', 'Åpen dag', 'Torsdag kl. 17–20'], ['07', 'feb', 'Kurs for nybegynnere', 'Fredag kl. 18–21']].map(([d, m, t, s]) => `<div class="pv-card pv-ev"><span class="pv-date"><b>${d}</b><small>${m}</small></span><div><b>${t}</b><span>${s}</span></div><a class="pv-btn" style="margin-left:auto;padding:9px 16px;font-size:13px">Meld på</a></div>`).join('')}`);
    if (f.has('blogg') || S.pages.includes('blogg')) h += sec('blogg pages', `<h2>Siste nytt</h2><p class="pv-lead">Tips, nyheter og historier fra oss.</p>
      <div class="pv-grid3">${['Fem tips til å komme i gang', 'Bak kulissene hos oss', 'Dette skjer i vinter'].map((t, i) => `<div class="pv-card pv-post">${img(i + 3)}<div class="pv-card-b"><span class="pv-chip">Nyhet</span><b>${t}</b><span>${['3. des', '28. nov', '15. nov'][i]} · 3 min lesing</span></div></div>`).join('')}</div>`);
    if (f.has('innlogging')) h += sec('innlogging', `<div class="pv-card pv-portal"><div><h2>Min side</h2><p class="pv-lead" style="margin:0">Se bestillinger, fakturaer og dokumenter – samlet på ett sted.</p></div><div class="pv-portal-f"><span>E-post</span><span>Passord</span><a class="pv-btn" style="justify-self:start">Logg inn</a></div></div>`);
    if (f.has('sosiale')) h += sec('sosiale', `<h2>Følg oss</h2><p class="pv-lead">@${esc(name.toLowerCase().replace(/[^a-z0-9æøå]+/g, ''))} på Instagram</p><div class="pv-grid4 pv-insta">${[0, 1, 2, 3].map((i) => img(i + 2)).join('')}</div>`);
    if (f.has('nyhetsbrev')) h += sec('nyhetsbrev', `<div class="pv-news"><h2>Få nyheter først.</h2><div class="pv-news-f"><span>Din e-post</span><b>Meld på</b></div></div>`);
    if (f.has('kart')) h += sec('kart', `<h2>Finn oss</h2><p class="pv-lead">Gratis parkering rett utenfor.</p><div class="pv-map"><span class="pv-pin"></span></div>`);
    h += sec('kontakt', `<div class="pv-contact"><div><h2>Ta kontakt</h2><p class="pv-lead">Vi svarer som regel samme dag.</p><div class="pv-info">post@${esc(domainShown())}<br>Man–fre 08–16</div></div><div class="pv-card pv-form"><span>Navn</span><span>E-post</span><span class="ta">Melding</span><a class="pv-btn">Send melding</a></div></div>`);
    h += `<footer class="pv-foot"><div class="pv-wrap"><span><b>${esc(name)}</b> · © 2027</span><span>Personvern · Cookies${f.has('flersprak') ? ' · English' : ''}</span><span class="pv-soc"><i></i><i></i><i></i></span></div></footer>`;
    if (f.has('chat')) h += `<div class="pv-chat" data-pv="chat">${ICON.chat}</div>`;
    pv.innerHTML = h;
    pv.dataset.style = S.style; pv.dataset.font = S.font;
    pv.classList.toggle('anim', f.has('animasjoner'));
    const strip = pv.querySelector('.pv-strip'); if (strip) requestAnimationFrame(() => { strip.scrollLeft = strip.children[0].offsetWidth * .55; });
    pv.style.setProperty('--acc', S.color);
    pv.style.setProperty('--accInk', lum(S.color) > .6 ? '#1d1d1f' : '#fff');
    $('.kf-url-t').textContent = domainShown();
  };
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (.299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) / 255; };
  const domainShown = () => (S.domainName.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '') || (S.name.trim() ? S.name.trim().toLowerCase().normalize('NFKD').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/[^a-z0-9]+/g, '') + '.no' : 'dinbedrift.no'));

  // vis og marker det som endret seg
  const flash = (key) => {
    if (!key) return;
    const map = { color: 'hero', font: 'nav', style: 'hero', type: 'hero', name: 'nav', pages: 'nav', domain: 'kontakt', domainName: 'kontakt' };
    const k = map[key] || key;
    const el = pv.querySelector(`[data-pv~="${k}"]`);
    if (!el) return;
    const view = $('.kf-view');
    const top = k === 'nav' || k === 'hero' ? 0 : el.offsetTop - 70;   // toppen av siden står stille øverst
    view.scrollTo({ top: Math.max(0, k === 'chat' ? view.scrollHeight : top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.classList.remove('pv-flash'); void el.offsetWidth; el.classList.add('pv-flash');
  };

  // ── oppsummering og prislinje ──
  const renderSummary = () => {
    const c = calc();
    $('.kf-lines').innerHTML = c.lines.map(([n, p]) => `<li><span>${esc(n)}</span><span>${p ? fmt(p) : 'Inkludert'}</span></li>`).join('')
      + `<li><span>Drift: ${c.careName}</span><span>${c.month ? kr(c.month) + '/mnd' : '–'}</span></li>`;
    $('.kf-total-n').textContent = c.monthly ? `${kr(c.per)}/mnd` : kr(c.sum);
    $('.kf-total span').textContent = c.monthly ? `Per måned i ${PAY_MONTHS} mnd, eks. mva.` : 'Totalt, eks. mva.';
    $('.kf-split').textContent = c.monthly ? `Totalt ${kr(c.per * PAY_MONTHS)} eks. mva.` : '';
    $('.kf-pay-full').textContent = kr(c.sum);
    $('.kf-pay-mnd').textContent = `${kr(c.per)} i ${PAY_MONTHS} mnd`;
    $('.kf-monthly').textContent = c.month ? `+ ${kr(c.month)} i måneden for drift` : 'Ingen månedlige kostnader';
    $('.kf-when-t').textContent = `Klar om ca. ${c.weeks} etter oppstart`;
    const bar = $('.kf-bar-n'); const old = bar.textContent; bar.textContent = c.monthly ? `${kr(c.per)}/mnd` : kr(c.sum);
    $('.kf-bar-s').textContent = (c.monthly ? `i ${PAY_MONTHS} mnd · ` : '') + (c.month ? `+ ${kr(c.month)}/mnd drift · ` : '') + `klar om ${c.weeks}`;
    if (old && old !== bar.textContent) { bar.classList.remove('kf-bump'); void bar.offsetWidth; bar.classList.add('kf-bump'); }
    // tekst i valgene som avhenger av andre valg
    const pn = $('.kf-pages-note');
    pn.textContent = S.type === 'landing' ? 'En landingsside er én side. Velg en annen type for å legge til flere sider.'
      : `${findOpt(TYPES, S.type).name} har ${c.incl} sider inkludert (forsiden teller med). Du har valgt ${c.pageCount}.${c.extra ? ` Ekstra sider koster ${fmt(PAGE_PRICE)} per side.` : ''}`;
    form.querySelectorAll('input[name="pages"]').forEach((i) => { i.disabled = S.type === 'landing'; });
    const pay = form.querySelector('input[value="betaling"]').closest('.kf-card').querySelector('.kf-price');
    pay.innerHTML = S.type === 'butikk' ? 'Inkludert' : plus(8000); refreshPrices(); pay.classList.toggle('inc', S.type === 'butikk');
    $('.kf-swname').textContent = (COLORS.find((x) => x.v === S.color) || { name: 'Egen farge ' + S.color.toUpperCase() }).name;
    $('.kf-dom-label').textContent = S.domain === 'har' ? 'Domenet ditt' : 'Ønsket domene';
    const t = form.querySelector('input[name="time"][value="standard"]').closest('.kf-card').querySelector('small') || null;
    const tc = calc(); const std = findOpt(TYPES, S.type).weeks;
    const stdCard = form.querySelector('input[name="time"][value="standard"]').closest('.kf-card .kf-card-main') || form.querySelector('input[name="time"][value="standard"]').parentElement.querySelector('.kf-card-main');
    let sm = stdCard.querySelector('small'); if (!sm) { sm = document.createElement('small'); stdCard.append(sm); }
    sm.textContent = `Ca. ${std[0]}–${std[1]} uker for ${findOpt(TYPES, S.type).name.toLowerCase()}.`;
    // e-post med hele oppsettet
    const body = [`Hei! Jeg har satt opp en nettside i konfiguratoren og vil gjerne ha et tilbud.`, '', `Bedrift: ${S.name || '–'}`, `Domene: ${domainShown()} (${S.domain === 'har' ? 'har domene' : 'trenger domene'})`,
      `Stil: ${findOpt(STYLES, S.style).name}, farge ${S.color}, skrift ${findOpt(FONTS, S.font).name}`, S.type !== 'landing' ? `Sider: Hjem${S.pages.map((v) => ', ' + findOpt(PAGES, v).name).join('')}` : '', '',
      ...tc.lines.map(([n, p]) => `• ${n}: ${p ? kr(p) : 'inkludert'}`), `• Drift: ${tc.careName}${tc.month ? ` (${kr(tc.month)}/mnd)` : ''}`, '', `Veiledende pris: ${kr(tc.sum)} eks. mva.`, `Betaling: ${tc.monthly ? `${kr(tc.per)}/mnd i ${PAY_MONTHS} måneder` : 'alt på én gang'}`, `Leveringstid: ca. ${tc.weeks}`, '', `Oppsettet mitt: ${location.href}`].filter((l) => l !== '').join('\n');
    $('.kf-send').href = `mailto:info@orionproduksjon.no?subject=${encodeURIComponent('Forespørsel om nettside' + (S.name ? ' – ' + S.name : ''))}&body=${encodeURIComponent(body)}`;
    summaryText = body;
  };
  let summaryText = '';

  const pv = $('.pv');
  const update = (key) => { $('.kf-view').style.overflow = ''; save(); syncForm(); renderPreview(); renderSummary(); fit(); requestAnimationFrame(() => flash(key)); nudge(); };

  // ── Leken: raden med plakater (vipper i fart, tidslinje, åpnes som en sirkel i kortets farge) ──
  // jevn bevegelse: én animasjonsløkke styrer scroll, vipping (etter fart, mykt), tidslinje og klokke
  let lkLast = 0, lkVel = 0, lkTilt = 0, lkTarget = null, lkSt = null, lkRun = 0, lkDrag = null, lkMoved = false, lkBest = -1;
  const lkLoop = () => {
    const st = lkSt; if (!st || !st.isConnected) { lkRun = 0; return; }
    const max = Math.max(1, st.scrollWidth - st.clientWidth);
    if (lkTarget != null) { const d = lkTarget - st.scrollLeft; if (Math.abs(d) < .6) { st.scrollLeft = lkTarget; lkTarget = null; } else st.scrollLeft += d * .16; }
    const x = st.scrollLeft, v = x - lkLast; lkLast = x;
    lkVel += (v - lkVel) * .18;
    lkTilt += (Math.max(-1, Math.min(1, lkVel / 22)) - lkTilt) * .12;
    st.style.setProperty('--k', lkTilt.toFixed(4));
    const dot = pv.querySelector('.pv-time-dot'); if (dot) dot.style.transform = `translateX(${(x / max) * (dot.parentElement.offsetWidth)}px)`;
    const mid = x + st.clientWidth / 2; let best = 0, bd = 1e9;
    for (let i = 0; i < st.children.length; i++) { const c = st.children[i], d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }
    best %= STEPS.length;
    if (best !== lkBest) { lkBest = best; const clk = pv.querySelector('.pv-clock'); if (clk) clk.innerHTML = `<em>${STEPS[best].t}</em> ${STEPS[best].n.toLowerCase()}`; }
    if (lkTarget != null || Math.abs(lkTilt) > .001 || Math.abs(lkVel) > .02) lkRun = requestAnimationFrame(lkLoop);
    else { lkRun = 0; lkTilt = 0; lkVel = 0; st.style.setProperty('--k', 0); }
  };
  const lkKick = (st) => { if (lkSt !== st) { lkSt = st; lkLast = st.scrollLeft; lkBest = -1; } if (!lkRun) lkRun = requestAnimationFrame(lkLoop); };
  pv.addEventListener('scroll', (e) => { if (e.target.classList && e.target.classList.contains('pv-strip')) lkKick(e.target); }, true);
  pv.addEventListener('pointerdown', (e) => {
    const st = e.target.closest('.pv-strip'); if (!st || e.pointerType !== 'mouse') return;
    lkDrag = { st, x: e.clientX, l: st.scrollLeft }; lkMoved = false; lkTarget = null;
  });
  addEventListener('pointermove', (e) => { if (!lkDrag) return; if (!e.buttons) { lkDrag = null; return; } const dx = e.clientX - lkDrag.x; if (Math.abs(dx) > 4) lkMoved = true; lkDrag.st.scrollLeft = lkDrag.l - dx * (lkDrag.st.offsetWidth / lkDrag.st.getBoundingClientRect().width); });
  addEventListener('pointerup', () => { lkDrag = null; }); addEventListener('pointercancel', () => { lkDrag = null; }); addEventListener('blur', () => { lkDrag = null; });
  const lkOpen = (i, cx, cy, instant = false) => {
    const s = STEPS[i], nx = STEPS[(i + 1) % STEPS.length], view = $('.kf-view'), r = view.getBoundingClientRect(), k = view.offsetWidth / r.width;
    const old = pv.querySelector('.pv-lk-ov.open');
    const ov = document.createElement('div'); ov.className = 'pv-lk-ov';
    ov.style.cssText = `--c:${s.c};top:${view.scrollTop}px;height:${view.clientHeight}px;--x:${(cx - r.left) * k}px;--y:${(cy - r.top) * k}px`;
    ov.innerHTML = `<div class="pv-ov-top"><button type="button" class="pv-ov-back">⟵&nbsp; Tilbake til oversikten</button><button type="button" class="pv-ov-x" aria-label="Lukk">×</button></div>
      <div class="pv-ov-body"><span class="pv-ov-num">0${i + 1}</span><div class="pv-ov-art">${illu(s.i)}</div>
        <div class="pv-ov-txt"><span class="pv-mono">${s.t} &nbsp;·&nbsp; ${s.tag} &nbsp;·&nbsp; Steg ${i + 1}</span><h2>${s.n}</h2><p>${s.lead}</p>
          <ol>${s.s.map((x, n) => `<li><span>0${n + 1}</span>${x}</li>`).join('')}</ol>
          <div class="pv-ov-k">${s.k.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div></div></div>
      <div class="pv-ov-foot"><span>Steg 0${i + 1} av 0${STEPS.length} &nbsp;·&nbsp; ${esc(S.name.trim()) || 'Din bedrift'}</span><button type="button" class="pv-ov-next" data-i="${(i + 1) % STEPS.length}">Neste: ${nx.n} ⟶</button></div>`;
    pv.append(ov); view.style.overflow = 'hidden';
    if (instant) ov.classList.add('instant');
    void ov.offsetWidth; ov.classList.add('open');
    if (instant) { void ov.offsetWidth; ov.classList.remove('instant'); }
    if (old) setTimeout(() => old.remove(), 750);
  };
  const lkClose = (cx, cy) => {
    const ov = pv.querySelector('.pv-lk-ov.open'); if (!ov) return;
    const view = $('.kf-view'), r = view.getBoundingClientRect(), k = view.offsetWidth / r.width;
    ov.style.setProperty('--x', (cx - r.left) * k + 'px'); ov.style.setProperty('--y', (cy - r.top) * k + 'px');
    ov.classList.add('closing'); ov.classList.remove('open'); setTimeout(() => { ov.remove(); if (!pv.querySelector('.pv-lk-ov')) view.style.overflow = ''; }, 480);
  };
  pv.addEventListener('click', (e) => {
    const post = e.target.closest('.pv-post'); if (post) { if (lkMoved) { lkMoved = false; return; } lkOpen(+post.dataset.i, e.clientX, e.clientY); return; }
    const nxt = e.target.closest('.pv-ov-next'); if (nxt) { lkOpen(+nxt.dataset.i, e.clientX, e.clientY); return; }
    if (e.target.closest('.pv-ov-back, .pv-ov-x')) lkClose(e.clientX, e.clientY);
  });
  // når Leken velges: vis det første kortet åpne seg, la det stå litt, og lukk det igjen
  let demoT = 0;
  const demoLeken = () => {
    clearTimeout(demoT);
    // vent til forhåndsvisningen er tegnet på nytt, vis det første kortet åpent med en gang, og lukk det etter noen sekunder
    demoT = setTimeout(() => {
      const p = pv.querySelector('.pv-post'), view = $('.kf-view'); if (!p || S.style !== 'leken') return;
      p.parentElement.scrollLeft = 0;
      const vr = view.getBoundingClientRect(), r = p.getBoundingClientRect();
      const x = r.left + r.width / 2, y = Math.min(r.top + r.height * .4, vr.bottom - 20);
      lkOpen(0, x, y, true);
      demoT = setTimeout(() => { const q = pv.querySelector('.pv-post').getBoundingClientRect(); lkClose(q.left + q.width / 2, Math.min(q.top + q.height * .4, view.getBoundingClientRect().bottom - 20)); }, 1600);
    }, 0);
  };
  const nudge = () => { const p = $('.kf-peek'); if (!p || !p.classList.contains('show')) return; p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); };

  // ── endringer i skjemaet ──
  form.addEventListener('change', (e) => {
    const i = e.target, n = i.name;
    if (!n) return;
    if (i.type === 'radio') {
      S[n] = i.value;
      if (n === 'style' && i.value === 'leken') demoLeken();
      if (n === 'type') S.pages = DEFAULT_PAGES[i.value].slice();     // som hos Apple: modellen velger fornuftige standardvalg
    } else if (i.type === 'checkbox') {
      const set = new Set(S[n]); i.checked ? set.add(i.value) : set.delete(i.value); S[n] = [...set];
      // sørg for at rekkefølgen følger listen
      const order = n === 'pages' ? PAGES : n === 'features' ? allFeat : n === 'content' ? CONTENT : SEO;
      S[n] = order.map((o) => o.v).filter((v) => S[n].includes(v));
    }
    update(n === 'features' || n === 'content' || n === 'seo' ? (i.checked ? i.value : null) : n);
  });
  form.addEventListener('input', (e) => {
    const i = e.target;
    if (i.name === 'name' || i.name === 'domainName') { S[i.name] = i.value; save(); renderPreview(); renderSummary(); }
    if (i.name === 'colorCustom') { S.color = i.value; save(); syncForm(); renderPreview(); renderSummary(); }
  });
  form.addEventListener('focusout', (e) => { if (e.target.name === 'name' || e.target.name === 'domainName') flash(e.target.name); });
  form.addEventListener('submit', (e) => e.preventDefault());

  // ── hjelpevinduer ──
  const modal = $('.kf-modal');
  let lastFocus = null;
  const openHelp = (k) => {
    const d = HELP[k]; lastFocus = document.activeElement;
    $('.kf-modal-c').innerHTML = `<h3 id="kf-mt">${d.title}</h3>${d.body.map(([t, p]) => `<h4>${t}</h4><p>${p}</p>`).join('')}`;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); $('.kf-x').focus();
  };
  const closeHelp = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); lastFocus?.focus(); };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-help]'); if (b) openHelp(b.dataset.help); });
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.kf-x')) closeHelp(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeHelp(); });

  // ── knappene i oppsummeringen ──
  const toast = (t) => { const el = $('.kf-toast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200); };
  const copy = async (t, msg) => { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Kunne ikke kopiere – marker og kopier manuelt.'); } };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'share') copy(location.href, 'Lenken er kopiert. Åpne den igjen når som helst.');
    if (b.dataset.act === 'copy') copy(summaryText, 'Oppsummeringen er kopiert.');
    if (b.dataset.act === 'reset') { S = JSON.parse(JSON.stringify(DEF)); update('hero'); toast('Startet på nytt.'); scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  $('.kf-bar .kf-btn').addEventListener('click', (e) => {
    e.preventDefault();
    scrollTo({ top: $('#oppsummering').getBoundingClientRect().top + scrollY - (matchMedia('(max-width: 900px)').matches ? 52 : 64), behavior: 'smooth' });
  });

  // ── PC/mobil-visning og skalering ──
  let mode = 'pc';
  const screen = $('.kf-screen'), device = $('.kf-device'), view = $('.kf-view');
  const fit = () => {
    const W = screen.clientWidth, H = screen.clientHeight;
    if (!W || !H) return;
    if (mode === 'pc') {
      const nw = 1614, nh = 978, s = Math.min((W - 40) / nw, (H - 40) / nh, 1);   // MacBook Pro 14": 1280×831 skjerm i rammen
      device.className = 'kf-device pc';
      Object.assign(device.style, { width: nw + 'px', height: nh + 'px', transform: `scale(${s}) translate(-50%, -50%)` });
      view.style.height = '';
    } else {
      const nw = 418, nh = 872, s = Math.min((H - 40) / nh, (W - 40) / nw, 1);   // iPhone 17 Pro Max: 390×844 skjerm i rammen
      device.className = 'kf-device mob';
      Object.assign(device.style, { width: nw + 'px', height: nh + 'px', transform: `scale(${s}) translate(-50%, -50%)` });
      view.style.height = '';
    }
  };
  root.querySelectorAll('.kf-seg button').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    root.querySelectorAll('.kf-seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    fit();
  }));
  const stage = $('.kf-stage');
  // ── telefon: forhåndsvisningen ruller vekk; «Se nettsiden» henter den opp igjen som et ark ──
  const mobile = () => matchMedia('(max-width: 900px)').matches;
  const peek = $('.kf-peek'), spacer = document.createElement('div');
  spacer.className = 'kf-spacer';
  let sheet = false, stageOut = false;
  const openSheet = () => {
    if (sheet) return;
    sheet = true; spacer.style.height = stage.offsetHeight + 'px'; stage.after(spacer);
    stage.classList.add('sheet'); document.documentElement.classList.add('kf-lock'); peek.classList.remove('show', 'new');
    $('.kf-hide').focus({ preventScroll: true }); requestAnimationFrame(fit); setTimeout(fit, 420);
  };
  const closeSheet = () => {
    if (!sheet) return;
    sheet = false; stage.classList.add('closing');
    setTimeout(() => { stage.classList.remove('sheet', 'closing'); spacer.remove(); document.documentElement.classList.remove('kf-lock'); fit(); peek.classList.toggle('show', stageOut); }, 300);
  };
  peek.addEventListener('click', openSheet);
  $('.kf-hide').addEventListener('click', closeSheet);
  $('.kf-sheet-bg').addEventListener('click', closeSheet);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet) closeSheet(); });
  new IntersectionObserver(([e]) => {
    stageOut = !e.isIntersecting && e.boundingClientRect.top < 0;
    if (!sheet) peek.classList.toggle('show', stageOut && mobile());
  }, { threshold: 0, rootMargin: '-120px 0px 0px 0px' }).observe($('.kf-stage-mark'));
  new ResizeObserver(fit).observe(screen);
  // menylinja i forhåndsvisningen blir mørk glass når man har scrollet forbi den lyse toppen
  const navState = () => $('.pv').classList.toggle('scrolled', view.scrollTop > 24);
  view.addEventListener('scroll', navState, { passive: true }); navState();
  // forhåndsvisningen starter automatisk i PC-visning på datamaskin og mobilvisning på telefon (kan fortsatt byttes)
  const isPhone = mobile() || matchMedia('(hover: none) and (pointer: coarse)').matches || /iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent);
  mode = isPhone ? 'mob' : 'pc'; fit();
  {  root.querySelectorAll('.kf-seg button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === mode))); }

  // prislinjen skjules når oppsummeringen synes
  new IntersectionObserver(([e]) => { $('.kf-bar').classList.toggle('away', e.isIntersecting); peek.classList.toggle('low', e.isIntersecting); }, { threshold: .05 }).observe($('#oppsummering'));

  // «Start å bygge» og pila ruller ned uten å endre lenken (den holder oppsettet)
  root.querySelectorAll('a[href="#bygg"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); $('#bygg').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  // prislinjen vises først når man er kommet ned til byggeren
  const barEl = $('.kf-bar');
  new IntersectionObserver(([e]) => barEl.classList.toggle('intro', e.isIntersecting && e.intersectionRatio > .35), { threshold: [0, .35, .6, 1] }).observe($('.kf-head'));

  update(null);
})();
