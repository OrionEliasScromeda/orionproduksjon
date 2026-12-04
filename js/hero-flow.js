// Forsiden: lagdelte fjell i blåtoner med utflytende fargeskyer, lys, skygger og filmkorn (WebGL). Fjellene bølger rolig, og teksten
// blandes med bakgrunnen (mix-blend-mode), så bokstavene tar farge der fjellene glir bak dem.
// Tegnes i skjermens egen oppløsning (så kornet blir ekte), står stille når den ikke synes, og bare én gang ved
// redusert bevegelse. Uten WebGL: en rolig CSS-gradient (se .hero-flow i index.html).
(() => {
  const cv = document.querySelector('.hero-flow');
  if (!cv) return;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) { cv.classList.add('no-gl'); return; }

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R;uniform float T;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}
float g(float x,float c,float w){float d=(x-c)/w;return exp(-d*d);}
float H;   // hoeyden paa laget som tegnes naa
// fjellrygg: grunnform + organisk fbm som flyter med tiden + boelger
float ridge(float x,float X,float base,float amp,float seed,float t,float sp){
  return base+amp*(.55*sin(X*1.3+t*sp*6.+seed)+.3*sin(X*2.7-t*sp*4.3+seed*1.7)+.15*sin(X*5.1+t*sp*7.9+seed*2.9))
    +.035*sin(X*2.3+t*.9+seed)+.02*sin(X*4.1-t*1.1+seed*2.);
}
void main(){
  float A=R.x/R.y;
  vec2 uv=gl_FragCoord.xy/R;
  float x=uv.x,y=uv.y,X=x*A,t=T;
  // felles virvelfelt for fargeskyene inni lagene
  vec2 w=vec2(fbm(vec2(X*1.6,y*2.2)+vec2(t*.06,0.)),fbm(vec2(X*1.6+5.2,y*2.2+1.3)-vec2(0.,t*.05)));
  // himmel: hvit -> isblaa, med et varmt hvitt lys bak toppen (som kometen)
  vec3 col=mix(vec3(.86,.90,.97),vec3(.975,.982,.995),smoothstep(.25,.9,y));
  col+=vec3(1.,.98,.95)*.35*g(x,.36,.22)*g(y,.50,.16);
  float h,d,m;vec3 c;
  // 1) bakerste rygg: isblaa dis
  h=ridge(x,X,.50+.07*g(x,.36,.14),.045,1.,t,.07);
  d=h-y;m=smoothstep(.02,-.02,-d);
  c=mix(vec3(.73,.82,.96),vec3(.60,.70,.88),smoothstep(0.,.18,d));
  c=mix(c,vec3(.78,.84,.95),.35*w.x);
  col=mix(col,c,m*.9);
  // 2) lys blaa/fiolett
  float h2=ridge(x,X,.43+.03*g(x,.78,.18),.05,4.,t,.09);
  col*=1.-.10*smoothstep(.07,0.,y-h2)*m;                       // myk skygge paa laget bak
  d=h2-y;m=smoothstep(.016,-.016,-d);
  c=mix(vec3(.48,.60,.82),vec3(.40,.52,.76),smoothstep(.2,.8,w.y));
  c=mix(c*.98,c*.80,smoothstep(0.,.16,d));
  col=mix(col,c,m);
  // 3) elektrisk blaa med fiolette skyer
  float h3=ridge(x,X,.36,.075,7.,t,.11);
  col*=1.-.16*smoothstep(.07,0.,y-h3)*smoothstep(-.01,.01,h2-y);
  d=h3-y;m=smoothstep(.013,-.013,-d);
  c=mix(vec3(.26,.42,.72),vec3(.30,.40,.66),smoothstep(.3,.75,w.x));
  c=mix(c,c*.7,smoothstep(0.,.18,d));
  c+=vec3(.62,.74,.94)*.55*exp(-d*55.);                        // lys paa toppen
  col=mix(col,c,m);
  // 4) dyp kongeblaa med glans
  float h4=ridge(x,X,.26-.04*x,.06,11.,t,.13);
  col*=1.-.22*smoothstep(.08,0.,y-h4)*smoothstep(-.01,.01,h3-y);
  d=h4-y;m=smoothstep(.011,-.011,-d);
  c=mix(vec3(.10,.20,.46),vec3(.05,.12,.31),smoothstep(0.,.16,d));
  c=mix(c,vec3(.18,.30,.58),.35*smoothstep(.45,.8,w.y));
  c+=vec3(.52,.66,.90)*.6*exp(-d*70.);
  col=mix(col,c,m);
  // 5) forgrunn: marine -> midnatt, med lyse silkestriper
  float h5=ridge(x,X,.16-.03*x,.055,15.,t,.15);
  col*=1.-.28*smoothstep(.09,0.,y-h5)*smoothstep(-.01,.01,h4-y);
  d=h5-y;m=smoothstep(.01,-.01,-d);
  c=mix(vec3(.04,.08,.22),vec3(.02,.04,.14),smoothstep(0.,.14,d));
  c+=vec3(.55,.68,.90)*.5*exp(-d*80.);
  c+=vec3(.25,.36,.62)*.25*smoothstep(.7,1.,sin(d*180.+X*6.+w.x*6.+t*.8))*smoothstep(.12,.0,d);
  col=mix(col,c,m);
  // svært fint, stillestående korn (ikke flimrende TV-støy) – bare nok til å hindre fargebånd i gradientene
  float fr=0.;
  float n=(hash(gl_FragCoord.xy+fr*17.3)+hash(gl_FragCoord.xy*1.37+fr*5.1)+hash(gl_FragCoord.xy*.71-fr*3.7))/3.-.5;
  float lum=dot(col,vec3(.3,.59,.11));
  col+=n*mix(.018,.032,1.-lum);
  col*=1.+n*.03;
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.classList.add('no-gl'); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T');

  const touch = matchMedia('(pointer: coarse)').matches;
  const SCALE = Math.min(devicePixelRatio || 1, touch ? 1.5 : 2);   // full skarphet, så kornet blir ekte
  const resize = () => {
    const w = Math.max(1, Math.round(cv.clientWidth * SCALE)), h = Math.max(1, Math.round(cv.clientHeight * SCALE));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  };
  let visible = true, raf = 0;
  const t0 = performance.now();
  // Teksten reagerer på bølgene: en lys kopi av teksten vises bare under fjellet (samme linje som i shaderen)
  const lit = document.querySelector('.hero-text-lit');
  const ridge = (X, base, amp, seed, t, sp) => base + amp * (.55 * Math.sin(X * 1.3 + t * sp * 6 + seed) + .3 * Math.sin(X * 2.7 - t * sp * 4.3 + seed * 1.7) + .15 * Math.sin(X * 5.1 + t * sp * 7.9 + seed * 2.9))
    + .035 * Math.sin(X * 2.3 + t * .9 + seed) + .02 * Math.sin(X * 4.1 - t * 1.1 + seed * 2);
  const clipText = (t) => {
    if (!lit) return;
    const hr = cv.getBoundingClientRect(), tr = lit.getBoundingClientRect();
    if (!tr.width || !hr.height) return;
    const A = hr.width / hr.height, N = 36, pts = [];
    for (let i = 0; i <= N; i++) {
      const px = tr.width * i / N, x = (tr.left - hr.left + px) / hr.width;
      const g = ((x - .78) / .18) ** 2, h2 = ridge(x * A, .43 + .03 * Math.exp(-g), .05, 4, t, .09);
      const h = Math.max(h2, ridge(x * A, .36, .075, 7, t, .11), ridge(x * A, .26 - .04 * x, .06, 11, t, .13));
      pts.push(`${px.toFixed(1)}px ${(hr.top + (1 - h) * hr.height - tr.top).toFixed(1)}px`);
    }
    lit.style.clipPath = `polygon(${pts.join(',')},${tr.width.toFixed(1)}px ${tr.height + 400}px,0px ${tr.height + 400}px)`;
  };
  const draw = (now) => {
    raf = 0; resize();
    const t = (now - t0) / 1000 + 2;
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    clipText(t);
    if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(cv);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', start);
  start();
})();
