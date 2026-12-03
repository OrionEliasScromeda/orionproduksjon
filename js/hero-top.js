// Toppen av forsiden: mørk marineblå som glir over i stålblå og lys isblå (WebGL), med kraftig, fint korn som eget lag.
// Det blå glir rolig mot høyre og løser seg opp i det lyse, mens nytt blått kommer inn fra venstre. Kornet ligger stille i skjermens egne piksler, som trykk på papir.
// ORION ✦ PRODUKSJON tegnes også av grafikken, med samme beregning: hvit der det blå er bak, blå der det lyse er bak.
// Står stille når den ikke synes, og bare ett bilde ved redusert bevegelse. Uten WebGL: CSS-gradient og vanlig hvit tekst.
(() => {
  const cv = document.querySelector('.hero-top');
  if (!cv) return;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { cv.classList.add('no-gl'); return; }

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // fargeflyten (felles for bakgrunnen og teksten): hvor mørkt/blått det er i et punkt (uv 0..1, y opp)
  const FIELD = `
uniform vec3 B;uniform vec2 Z;   // et blått parti som sporer tekstbolken i midten: B = sted (uv) og styrke, Z = halv størrelse (i skjermhøyder)
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.02+vec2(11.3,7.7);a*=.5;}return v;}
float fbm2(vec2 p){return .67*noise(p)+.33*noise(p*2.02+vec2(11.3,7.7))+.17;}   // lettere utgave for den mørke røyken
float field(vec2 uv,float A,float t){
  vec2 p=vec2(uv.x*A,uv.y);
  // rolig, myk forvrengning – formen endrer seg sakte uten aa bli flekkete
  vec2 q=uv+(vec2(fbm(p*1.1+vec2(t*.03,0.)),fbm(p*1.1+vec2(4.3,t*.025)))-.5)*.10;
  // moerk masse festet i venstre kant, bredest litt under midten, med blaa partier som dras helt over
  // skjermen mot hoeyre i ulike baner og tempo, med ujevne former som endrer seg (samme paa PC og telefon)
  vec2 c0=vec2(-.10+.12*sin(t*.05)+.06*sin(t*.13),.60+.08*sin(t*.06));
  float m=smoothstep(.98,.0,length((q-c0)*vec2(1.0,.58)));
  m=m*m*(3.-2.*m);
  for(int i=0;i<3;i++){
    float fi=float(i);
    float ph=fract(t/(22.+fi*7.5)+fi*.37);                              // ulik fart for hvert parti
    float amp=pow(sin(ph*3.14159),.8)*.85;
    float pull=ph*ph*(1.6-.6*ph);                                        // starter rolig, dras gradvis raskere
    vec2 c=vec2(mix(-.10,1.15,pull),.25+.25*fi+.12*sin(t*(.05+.02*fi)+fi*2.)+.06*sin(t*.17+fi));
    float nz=(fbm(q*3.+vec2(t*.06,fi*5.))-.5)*.35;                       // ujevn, skiftende form
    vec2 dv=q-c; dv.x=dv.x<0.?dv.x*.55:dv.x;                             // lang hale bak, mykere front
    float bb=smoothstep(.72,.0,length(dv*vec2(mix(2.0,1.2,ph),1.1))+nz);
    float own=bb*bb*(3.-2.*bb)*amp;                                      // partiet på sin vanlige bane
    // tiltrekning: samme parti, men liggende rolig bak teksten (B glir dit i JS). De to blandes jevnt,
    // så det aldri hopper når partiet starter banen sin på nytt
    float pl=B.z*(fi<.5?1.:(fi<1.5?.4:.22));
    if(pl>.001){
      vec2 ca=B.xy+vec2(.04+.035*sin(t*.11+fi*2.),.03*cos(t*.09+fi));
      vec2 da=q-ca; da.x=da.x<0.?da.x*.55:da.x;
      float ba=smoothstep(.72,.0,length(da*vec2(.24/(Z.x/A+.10),.24/(Z.y+.08)))+nz);
      own=mix(own,ba*ba*(3.-2.*ba)*.9,pl);
    }
    m=1.-(1.-m)*(1.-own);
  }
  m=max(m,.55*smoothstep(.30,.0,uv.x)*smoothstep(.95,.35,uv.y));
  return m*(1.-.5*smoothstep(.42,.0,length((uv-vec2(0.,1.05))*vec2(1.2,1.))));   // lysere oppe i venstre hjoerne
}`;
  const FS = `precision highp float;
uniform vec2 R;uniform float T,W;
${FIELD}
void main(){
  vec2 uv=gl_FragCoord.xy/R;
  float A=R.x/R.y;
  // en mørk røyk stiger opp fra bunnen (W): den gjør fargespillet tettere – lyst blir blått, blått blir dypt, dypt blir svart –
  // og skyver det blå litt opp foran seg, så alt blandes i stedet for å legges oppå
  float bk=0.;
  if(W>.001){
    float k=W*W*(3.-2.*W);
    vec2 p=vec2(uv.x*A,uv.y);
    vec2 qq=uv+(vec2(fbm2(p*1.1+vec2(T*.03,0.)),fbm2(p*1.1+vec2(4.3,T*.025)))-.5)*.16;
    float nz=fbm2(qq*3.+vec2(T*.06,3.)), nz2=fbm2(qq*3.3+vec2(5.1,-T*.05));
    for(int i=0;i<3;i++){
      float fi=float(i);
      float ki=clamp(k*1.3-(fi==1.?0.:.13+fi*.04),0.,1.);
      vec2 c=vec2(.16+.34*fi+.05*sin(T*.07+fi*2.),mix(-.55,.85,ki));
      vec2 dv=qq-c; dv.y=dv.y<0.?dv.y*.45:dv.y;
      float d=length(dv*vec2(mix(1.7,.7,ki),mix(1.5,.6,ki)))+((fi==1.?nz:mix(nz2,nz,fi*.5))-.5)*.38;
      float bb=smoothstep(.85,.0,d);
      bk=1.-(1.-bk)*(1.-bb*smoothstep(.0,.18,ki));
    }
    uv.y-=.10*bk*(1.-.5*bk);                                              // det blå dyttes oppover av røyken under
  }
  float dark=field(uv,A,T);
  vec3 light=vec3(.73,.82,.96),mid=vec3(.29,.42,.64),deep=vec3(.05,.12,.31);
  vec3 col=mix(light,mid,smoothstep(.0,.62,dark));
  col=mix(col,deep,smoothstep(.38,1.,dark));
  if(W>.001){
    float k=W*W*(3.-2.*W);
    float wisp=fbm2(uv*vec2(2.2,3.)+vec2(T*.03,-T*.05));
    float b=bk*mix(.75,1.15,wisp);                                          // røyken har egne tråder
    col+=col*bk*(1.-bk)*1.1*(1.-k);                                         // der røyken presser, lyser det blå litt opp i kanten
    col=mix(col,col*vec3(.16,.19,.27),smoothstep(.05,.75,b));              // formene synes fortsatt, bare dempet
    col=mix(col,vec3(0.),smoothstep(.55,1.05,b+dark*.2*bk-.05));        // det tetteste blir svart – det lyse sist
    col*=1.-smoothstep(.82,1.,k);                                           // helt svart til slutt
  }
  gl_FragColor=vec4(col,1.);
}`;
  // teksten: H = toppens størrelse (CSS-px), O = tekstfeltets nedre venstre hjørne i toppen, K = skjermpiksler per CSS-px
  const FS_TEXT = `precision highp float;
uniform vec2 H,O,MS;uniform float K,T;uniform sampler2D M;
${FIELD}
void main(){
  float a=texture2D(M,gl_FragCoord.xy/MS).a;
  if(a<.004){gl_FragColor=vec4(0.);return;}
  vec2 uv=(gl_FragCoord.xy/K+O)/H;
  float dark=field(uv,H.x/H.y,T);
  vec3 c=mix(vec3(.07,.17,.45),vec3(1.),smoothstep(.31,.39,dark));   // blå på det lyse, hvit på det blå – skarpt skifte, så ingen bokstav forsvinner i grensen
  gl_FragColor=vec4(c*a,a);
}`;
  const program = (g, fs) => {
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; };
    const pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    return pr;
  };
  const pr = program(gl, FS);
  if (!pr) { cv.classList.add('no-gl'); return; }
  const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uW = gl.getUniformLocation(pr, 'W'), uB = gl.getUniformLocation(pr, 'B'), uZ = gl.getUniformLocation(pr, 'Z');
  // sporingen: ett blått parti glir inn fra venstre og legger seg bak tekstbolken som er i midten av skjermen
  const trk = { x: -.25, y: .5, s: 0, zx: .3, zy: .15, on: false };
  const blocks = [...document.querySelectorAll('.hb-head, .hb-box')];

  const SCALE = .5;   // myk fargeflyt: halv oppløsning holder og sparer mye (kornet ligger som eget lag)
  // kornet: én fast flis med tilfeldig støy i skjermens egne piksler, lagt over som et eget lag (koster ingenting per bilde)
  const grain = document.createElement('div'); grain.className = 'hero-grain'; grain.setAttribute('aria-hidden', 'true');
  { const N = 256, g = document.createElement('canvas'); g.width = g.height = N; const x = g.getContext('2d'), im = x.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { const v = Math.random() * 255 | 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); const dpr = devicePixelRatio || 1;
    grain.style.backgroundImage = `url(${g.toDataURL()})`; grain.style.backgroundSize = `${N / dpr}px ${N / dpr}px`; }
  cv.after(grain);

  // ── teksten som reagerer på fargene: eget lite lerret over ordene, tegnet i full skarphet ──
  const wm = document.querySelector('.wordmark');
  const tc = document.createElement('canvas'); tc.className = 'wm-canvas'; tc.setAttribute('aria-hidden', 'true');
  const tg = wm && tc.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  const tpr = tg && program(tg, FS_TEXT);
  let text = null, tl = null;   // tl: tekstfeltets mål (settes av layout)
  if (tpr) {
    grain.after(tc);
    const tex = tg.createTexture();
    tg.bindTexture(tg.TEXTURE_2D, tex);
    tg.pixelStorei(tg.UNPACK_FLIP_Y_WEBGL, true);
    [tg.TEXTURE_MIN_FILTER, tg.TEXTURE_MAG_FILTER].forEach((k) => tg.texParameteri(tg.TEXTURE_2D, k, tg.LINEAR));
    [tg.TEXTURE_WRAP_S, tg.TEXTURE_WRAP_T].forEach((k) => tg.texParameteri(tg.TEXTURE_2D, k, tg.CLAMP_TO_EDGE));
    const U = (n) => tg.getUniformLocation(tpr, n);
    const u = { H: U('H'), O: U('O'), MS: U('MS'), K: U('K'), T: U('T'), M: U('M'), B: U('B'), Z: U('Z') };
    const mask = document.createElement('canvas'), mx = mask.getContext('2d');
    const PAD = 24;
    // tegn ordene og stjernen som en maske, på nøyaktig samme sted som de (usynlige) vektorformene i siden
    const layout = () => {
      const hr = cv.getBoundingClientRect(), wr = wm.getBoundingClientRect(), pr = tc.parentElement.getBoundingClientRect();
      if (!hr.width || !wr.width) return;
      const K = Math.min(devicePixelRatio || 1, 2), w = wr.width + PAD * 2, h = wr.height + PAD * 2;
      tc.style.left = `${wr.left - pr.left - PAD}px`; tc.style.top = `${wr.top - pr.top - PAD}px`;
      tc.style.width = `${w}px`; tc.style.height = `${h}px`;
      tc.width = mask.width = Math.round(w * K); tc.height = mask.height = Math.round(h * K);
      mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mask.width, mask.height);
      mx.fillStyle = '#fff';
      // hver vektorform (ORION og PRODUKSJON) tegnes fra sin egen viewBox inn på sin plass
      wm.querySelectorAll('svg:not(.wm-star)').forEach((svg) => {   // stjernen bytter ikke farge (står som vanlig hvit svg)
        const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), sc = r.width / vb.width * K;
        mx.setTransform(sc, 0, 0, sc, (r.left - wr.left + PAD) * K - vb.x * sc, (r.top - wr.top + PAD) * K - vb.y * sc);
        svg.querySelectorAll('path').forEach((pa) => mx.fill(new Path2D(pa.getAttribute('d'))));
      });
      tg.viewport(0, 0, tc.width, tc.height);
      tg.bindTexture(tg.TEXTURE_2D, tex);
      tg.texImage2D(tg.TEXTURE_2D, 0, tg.RGBA, tg.RGBA, tg.UNSIGNED_BYTE, mask);
      tl = { K, H: [hr.width, hr.height], O: [wr.left - hr.left - PAD, hr.bottom - wr.bottom - PAD] };
      wm.classList.add('wm-live');   // nå tar lerretet over – den vanlige teksten blir usynlig (men står igjen for skjermlesere)
    };
    document.fonts?.ready.then(layout); layout();
    addEventListener('resize', layout);
    text = { draw: (t) => {
      if (!tl) return;
      // bakgrunnen står fast mens ordene ruller: finn hvor ordene står over den akkurat nå
      const hr = cv.getBoundingClientRect(), wr = wm.getBoundingClientRect();
      tl.O = [wr.left - hr.left - PAD, hr.bottom - wr.bottom - PAD];
      tg.uniform2f(u.H, ...tl.H); tg.uniform2f(u.O, ...tl.O); tg.uniform2f(u.MS, tc.width, tc.height);
      tg.uniform1f(u.K, tl.K); tg.uniform1f(u.T, t); tg.uniform3f(u.B, trk.x, trk.y, trk.s); tg.uniform2f(u.Z, trk.zx, trk.zy); tg.uniform1i(u.M, 0);
      tg.drawArrays(tg.TRIANGLES, 0, 3);
    } };
  }

  // «La arbeidet snakke for seg selv.» blåser røyken vekk: W går fra 0 til 1 mens delen kommer opp
  const work = document.getElementById('arbeid');
  let wind = 0, windT = 0;
  const windAt = () => work ? Math.min(1, Math.max(0, (innerHeight - work.getBoundingClientRect().top) / (innerHeight * .9))) : 0;

  const resize = () => {
    const w = Math.max(1, Math.round(cv.clientWidth * SCALE)), h = Math.max(1, Math.round(cv.clientHeight * SCALE));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0;
  // starter alltid på samme sted, valgt av Orion med tidslinjen (?tid): t = 84,9 s
  const START = 84.9;
  let t0 = performance.now(), held = null;   // held: fast tidspunkt mens tidslinjen (?tid) holdes
  const draw = (now) => {
    raf = 0; resize();
    const t = held ?? (now - t0) / 1000 + START;
    scrub?.show(t);
    // finn tekstbolken som er nærmest midten (innenfor midtsonen) og la partiet spore den
    // tiltrekningen: målet settes av tekstbolken nærmest midten, og alt glir dit i to myke trinn (ingen sprett)
    {
      const hr = cv.getBoundingClientRect(), vh = innerHeight;
      let best = null, bd = 1e9;
      for (const el of blocks) {
        // slipper teksten når den har glidd over midten, og ser heller nedover mot den neste som kommer
        const r = el.getBoundingClientRect(), cy = r.top + r.height / 2, d = Math.abs(cy - vh * .64);
        if (cy > vh * .4 && cy < vh * 1.15 && d < bd) { bd = d; best = r; }
      }
      if (best && hr.height) {
        trk.on = true;
        trk.gx = (best.left + best.width / 2 - hr.left) / hr.width; trk.gy = (hr.bottom - (best.top + best.height / 2)) / hr.height;
        trk.gzx = best.width / 2 / hr.height; trk.gzy = best.height / 2 / hr.height; trk.gs = 1;
      } else { trk.on = false; trk.gs = 0; }
      const fr = Math.min(6, Math.max(0, (performance.now() - (trk.last ?? performance.now())) / 16.667)); trk.last = performance.now();
      const ea = (a) => 1 - Math.pow(1 - a, fr);   // samme fart på 60 og 120 Hz, og ingen rykk om et bilde kommer sent
      const glide = (key, a1, a2) => {   // to trinn etter hverandre gir myk start og myk stopp
        a1 = ea(a1); a2 = ea(a2);
        const g = trk['g' + key] ?? trk[key], m = '_' + key;
        if (reduce) { trk[m] = trk[key] = g; return; }
        trk[m] = (trk[m] ?? trk[key]) + (g - (trk[m] ?? trk[key])) * a1;
        trk[key] += (trk[m] - trk[key]) * a2;
      };
      glide('x', .012, .02); glide('y', .008, .014); glide('zx', .01, .02); glide('zy', .01, .02);
      glide('s', trk.gs > trk.s ? .004 : .003, .008);
      if (!trk.on && trk.s < .002 && (trk._s ?? 0) < .002) trk.s = trk._s = 0;
    }
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t); const wt = windAt(), wnow = performance.now(), wfr = Math.min(6, (wnow - (windT || wnow)) / 16.667); windT = wnow;
    wind = reduce ? wt : wind + (wt - wind) * (1 - Math.pow(1 - .045, wfr));   // vinden følger scrollingen mykt, aldri i rykk
    if (Math.abs(wt - wind) < .0005) wind = wt;
    gl.uniform1f(uW, wind); gl.uniform3f(uB, trk.x, trk.y, trk.s); gl.uniform2f(uZ, trk.zx, trk.zy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    text?.draw?.(t);
    if (!reduce && (visible || Math.abs(windAt() - wind) > .001) && !document.hidden) raf = requestAnimationFrame(draw);   // tegner til røyken er helt borte
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(draw); };

  // Tidslinje for å finne riktig startpunkt: legg til ?tid i adressen. Dra for å spole, og les av tallet.
  let scrub = null;
  if (/[?&]tid\b/.test(location.search)) {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:14px;background:rgba(10,14,30,.85);color:#fff;font:600 14px/1 -apple-system,system-ui,sans-serif';
    box.innerHTML = '<button type="button" style="font:inherit;padding:8px 12px;border-radius:9px;border:0;background:#fff;color:#0a1b3d">Pause</button><input type="range" min="0" max="300" step="0.1" style="flex:1"><span style="min-width:64px;text-align:right">0.0 s</span>';
    document.body.append(box);
    const [btn, range, label] = box.children;
    const setPlay = (on) => { btn.textContent = on ? 'Pause' : 'Spill'; };
    range.addEventListener('input', () => { held = +range.value; setPlay(false); start(); });
    btn.addEventListener('click', () => {
      if (held == null) { held = +range.value; setPlay(false); }
      else { t0 = performance.now() - (held - START) * 1000; held = null; setPlay(true); }
      start();
    });
    scrub = { show: (t) => { label.textContent = `${t.toFixed(1)} s`; if (held == null) range.value = t; } };
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(cv.closest('main') || cv);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', start);
  addEventListener('scroll', start, { passive: true });
  start();
})();
