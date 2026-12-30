// The painted night sky: one flat picture drawn by a small WebGL shader (no 3D library).
const FRAG = /* glsl */ `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uN; uniform vec2 uRes,uHead,uShard,uM; uniform float uT,uS,uDim,uTail,uSplit,uDawn; uniform vec4 uMet[6]; out vec4 o;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float stars(vec2 p,float n,float cut,out vec2 id){ vec2 g=p*n; id=floor(g); vec2 f=fract(g)-.5; float r=h1(id); vec2 off=(vec2(h1(id+7.),h1(id+19.))-.5)*.7; float s=.045+.10*pow(h1(id+3.),6.); float px=n/uRes.y; float d=length(f-off); return step(cut,r)*smoothstep(s+px,s*.35,d); }
vec3 tint(vec2 id){ float k=h1(id+31.); return k<.62?vec3(.90,.96,1.):k<.78?vec3(.45,.90,1.):k<.90?vec3(.92,.52,1.):vec3(1.,.55,.42); }
void trail(vec2 p,vec2 H,float ang,float bend,float wide,float gain,inout vec3 c,out float glow){
  vec2 q=p-H; float ca=cos(ang), sa=sin(ang); float x=q.x*ca+q.y*sa, y=-q.x*sa+q.y*ca; float yc=-bend*x*x; float X=max(x,0.); float w=.0035+wide*pow(X,1.18); float v=(y-yc)/w; glow=0.;
  float on=smoothstep(-.004,.006,x); float st=texture(uN,vec2(v*.21+.1,X*.035-uT*.0035)).r, st2=texture(uN,vec2(v*.9+.4,X*.05-uT*.006)).b; float str=.35+1.05*smoothstep(.30,.72,st)+.35*(st2-.5);
  float fade=exp(-X*.55); vec3 k=vec3(0.);
  k+=vec3(.62,.97,1.)*exp(-pow((v-.62)/(.085+.10*X),2.))*1.55*exp(-X*.85);
  k+=vec3(.10,.62,1.)*exp(-pow((v-.52)/.30,2.))*.95*str;
  k+=vec3(.70,.26,.98)*exp(-pow((v-.12)/.19,2.))*.95*str*smoothstep(.02,.22,X);
  k+=vec3(.08,.88,.88)*exp(-pow((v+.13)/.13,2.))*.90*str*smoothstep(.03,.20,X);
  k+=vec3(.58,.20,.90)*exp(-pow((v+.40)/.18,2.))*.62*str*smoothstep(.05,.30,X);
  k+=vec3(.05,.24,.92)*(exp(-pow((v+.85)/.55,2.))*.60*str+exp(-pow((v-.95)/.45,2.))*.40)*smoothstep(.0,.25,X);
  float dust=0.; vec2 id; dust=stars(p+.3,110.,.80,id)*smoothstep(.35,1.1,X)*exp(-v*v*.8); k+=tint(id)*dust*1.3;
  k*=on*fade*gain; c=1.-(1.-c)*(1.-clamp(k,0.,1.)); float d=length(q); vec3 hd=vec3(.75,.97,1.)*(.0000260/(d*d+.0000135)); c+=min(hd,vec3(1.4))*gain+vec3(.10,.42,.95)*exp(-d*16.)*.42*gain; glow=on*exp(-v*v*.35)*fade*gain; }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 p=vec2((uv.x-.5)*asp,uv.y)+uM*.006; float y=uv.y;
  vec3 c=mix(vec3(.150,.320,.610),vec3(.072,.160,.345),smoothstep(-.05,.50,y)); c=mix(c,vec3(.036,.080,.185),smoothstep(.32,.95,y)); c=mix(c,c+vec3(.05,.11,.20)*(1.-smoothstep(-.9,.5,p.x)),.7*(1.-y));
  c=mix(c,mix(vec3(.93,.52,.56),mix(vec3(.45,.30,.62),vec3(.10,.13,.34),smoothstep(.35,.95,y)),smoothstep(.0,.48,y)),uDawn*.62);
  // stars, thicker in soft drifts, in a few colours
  vec2 sp=p+vec2(uT*.0006,uS*.05); float drift=smoothstep(.34,.70,texture(uN,sp*.33+.1).r); vec2 id; float s; float up=smoothstep(.02,.45,y)*(1.-uDawn*.65);
  s=stars(sp,95.,mix(.93,.62,drift),id); c+=tint(id)*s*(.30+.45*h1(id+2.))*up; s=stars(sp+3.1,42.,mix(.92,.72,drift),id); c+=tint(id)*s*(.55+.45*sin(uT*(1.+3.*h1(id+5.))+h1(id)*40.))*.95*up; s=stars(sp+7.7,15.,.90,id); c+=tint(id)*s*(.75+.25*sin(uT*1.7+h1(id)*40.))*up;
  { vec2 g=(sp+7.7)*15.; vec2 i2=floor(g), f=fract(g)-.5-(vec2(h1(i2+7.),h1(i2+19.))-.5)*.7; c+=tint(i2)*step(.90,h1(i2))*exp(-dot(f,f)*42.)*.22*up; }
  float gl=0., g2=0.; vec3 before=c; if(uTail>.01) trail(p,uHead,1.02,.42,.215,uTail,c,gl);
  if(uSplit>.001){ vec3 cc=c; trail(p,uShard,1.36,.10,.030,uSplit*.75,cc,g2); c=cc; float d=length(p-uShard); vec2 e=p-uShard; vec2 eg=e*105.-vec2(0.,uT*2.2), ei=floor(eg); float ember=step(.62,h1(ei))*smoothstep(.24,.03,length(fract(eg)-.5-(vec2(h1(ei+3.),h1(ei+11.))-.5)*.5))*(.55+.45*sin(uT*7.+h1(ei+5.)*40.)); float cone=smoothstep(.030,.0,abs(e.x)-e.y*.45)*smoothstep(.058,.0,e.y)*step(0.,e.y); c+=vec3(1.,.24,.12)*(.00006/(d*d+.00003)+exp(-d*34.)*.55+cone*ember*1.6)*uSplit; }
  for(int i=0;i<6;i++){ vec4 m=uMet[i]; if(m.w<=0.||m.w>=1.) continue; vec2 dir=vec2(cos(m.z),sin(m.z)), q=p-(m.xy+dir*m.w*.62); float x=-dot(q,dir), yy=abs(dot(q,vec2(-dir.y,dir.x))); c+=mix(vec3(.45,.80,1.),vec3(1.),exp(-max(x,0.)*30.))*step(0.,x)*exp(-x*9.)*smoothstep(.0028,.0,yy)*sin(m.w*3.1416)*1.2; }
  { vec2 q=vec2(p.x*.9+p.y*.35+uT*.0012,p.y*1.0-uS*.20); float m=texture(uN,q*vec2(.22,.95)).r*.7+texture(uN,q*vec2(.7,3.1)+.3).b*.3; c=mix(c,mix(vec3(.20,.42,.72),vec3(.72,.45,.62),uDawn),smoothstep(.50,.86,m)*.34*(1.-.55*y)); }
  c*=mix(1.,.40,uDim); c+=(h1(gl_FragCoord.xy+fract(uT)*37.)-.5)*.018; o=vec4(c,1.); }`;

function noiseTexture(gl) {
  const S = 512; let h = 91; const r = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296), grid = (n) => Float32Array.from({ length: n * n }, () => r() * 6.2832), oct = [4, 8, 16, 32, 64, 128].map((n) => ({ n, v: grid(n), w: grid(n) })), f = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  // a whole octave at a time: directions and fades are worked out once, not again for every pixel
  const A = [0, 1, 2].map(() => new Float64Array(S * S)), layer = (v, n, add) => { const cs = Float64Array.from(v, Math.cos), sn = Float64Array.from(v, Math.sin), cell = new Int32Array(S), off = new Float64Array(S), fade = new Float64Array(S); for (let x = 0; x < S; x++) { const q = x / S * n; cell[x] = q | 0; off[x] = q - cell[x]; fade[x] = f(off[x]); }
    for (let y = 0; y < S; y++) { const J = cell[y] * n, J1 = ((cell[y] + 1) % n) * n, b = off[y], w = fade[y]; for (let x = 0; x < S; x++) { const i = cell[x], i1 = (i + 1) % n, a = off[x], u = fade[x], p = J + i, q = J + i1, P = J1 + i, Q = J1 + i1; add(y * S + x, .5 + .72 * (((cs[p] * a + sn[p] * b) * (1 - u) + (cs[q] * (a - 1) + sn[q] * b) * u) * (1 - w) + ((cs[P] * a + sn[P] * (b - 1)) * (1 - u) + (cs[Q] * (a - 1) + sn[Q] * (b - 1)) * u) * w)); } } };
  oct.forEach((o, k) => { const m = .5 ** (k + 1), [a, b, c] = A; layer(o.v, o.n, (i, z) => { a[i] += z * m; }); layer(o.w, o.n, k > 1 ? (i, z) => { b[i] += (1 - Math.abs(z * 2 - 1)) * m; c[i] += z * m; } : (i, z) => { b[i] += (1 - Math.abs(z * 2 - 1)) * m; }); });
  const d = new Float32Array(S * S * 4); A.forEach((q, k) => { let lo = 9, hi = -9; for (const x of q) { if (x < lo) lo = x; if (x > hi) hi = x; } q.forEach((x, i) => { d[i * 4 + k] = (x - lo) / (hi - lo); }); });
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, S, S, 0, gl.RGBA, gl.FLOAT, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
}


// ---- clouds: each one is a heap of puffs, lit from the upper right, painted once into an atlas ----------
const CELL = [512, 320], COLS = 4, ROWS = 4;
const BAKE = /* glsl */ `#version 300 es
precision highp float; precision highp sampler2D; uniform sampler2D uN; uniform vec3 uP[30]; uniform vec2 uO; uniform float uK; out vec4 o;
float N(vec2 p,int k){ vec4 t=texture(uN,p); return (k==0?t.r:k==1?t.g:t.b)-.5; }
float H(vec2 p,float k){ float h=-.08; for(int i=0;i<30;i++){ vec3 c=uP[i]; if(c.z<=0.) continue; vec2 d=(p-c.xy)/c.z; float q=1.-dot(d,d); float v=q>0.?sqrt(q)*c.z:q*c.z*.5; float m=max(k-abs(h-v),0.)/k; h=max(h,v)+m*m*k*.25; } return h; }
void main(){ vec2 p=(gl_FragCoord.xy-uO*vec2(${CELL[0]}.,${CELL[1]}.))/${CELL[1]}.; p.x-=.8; vec2 s=uO*.137, raw=p;
  p+=vec2(N(p*.30+s,0),N(p*.30+s+.31,0))*.17*uK+vec2(N(p*.85+s,0),N(p*.85+s+.17,0))*.085; vec2 rag=vec2(N(raw*2.6+s,2),N(raw*2.6+s+.4,2))*.034+vec2(N(raw*7.+s,2),N(raw*7.+s+.4,2))*.016;
  float h=H(p,.022), e=.016; vec2 g=vec2(H(p+vec2(e,0.),.022)-h,H(p+vec2(0.,e),.022)-h)/e; float hs=H(p,.16); vec2 g2=vec2(H(p+vec2(.05,0.),.16)-hs,H(p+vec2(0.,.05),.16)-hs)/.05; g=clamp(g,-2.2,2.2)*.42+clamp(g2,-2.,2.)*.62; vec3 n=normalize(vec3(-g,1.05)); vec3 L=normalize(vec3(.50,.70,.40));
  float ha=H(p+rag,.022); p=raw;
  float brush=N(p*vec2(.9,1.9)+uO*.21,2), fine=N(p*vec2(3.5,6.)+uO*.3,2); float l=dot(n,L)*.80+.10+brush*.20+fine*.09+(p.y-.38)*.55;
  vec3 c=mix(vec3(.130,.262,.500),vec3(.205,.392,.665),smoothstep(.20,.40,l)); c=mix(c,vec3(.335,.585,.830),smoothstep(.49,.60,l)); c=mix(c,vec3(.535,.795,.940),smoothstep(.76,.88,l)); c=mix(c,vec3(.76,.93,.99),smoothstep(1.02,1.14,l));
  float a=smoothstep(.0,.012+.07*smoothstep(.40,.10,p.y),ha); a*=smoothstep(.04,.24,p.y+brush*.14); vec2 b=smoothstep(vec2(0.),vec2(.03),vec2(.8-abs(p.x),min(p.y,1.-p.y))); a*=b.x*b.y; o=vec4(c*a,a); }`;
const CV = `#version 300 es
layout(location=0) in vec4 aR; layout(location=1) in vec4 aS; uniform float uAsp; out vec2 vU; out vec2 vK; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 p=aR.xy+(q-.5)*aR.zw; vec2 u=vec2(aS.y>0.?q.x:1.-q.x,q.y); float i=aS.x; vU=(vec2(mod(i,${COLS}.),floor(i/${COLS}.))+u)/vec2(${COLS}.,${ROWS}.); vK=aS.zw; gl_Position=vec4(p.x/uAsp*2.,p.y*2.-1.,0.,1.); }`;
const CF = `#version 300 es
precision highp float; uniform sampler2D uA; uniform float uDim,uDawn; in vec2 vU,vK; out vec4 o; void main(){ vec4 t=texture(uA,vU); vec3 c=t.rgb*mix(vec3(1.),vec3(1.30,.86,.96),uDawn); c=mix(c,mix(vec3(.165,.335,.610),vec3(.72,.46,.60),uDawn)*t.a,vK.x); o=vec4(c*mix(1.,.40,uDim),t.a)*vK.y; }`;

function puffs(k, r) { // k < 9: a wide heap with a flat foot. Otherwise a torn, slanting scrap.
  const out = [], big = k < 9, tilt = (r() - .5) * .10, m = [-.42 + r() * .25, .02 + r() * .22, .45 + r() * .2], t = [.45 + r() * .5, .55 + r() * .45, .3 + r() * .45], slope = (r() > .4 ? -1 : 1) * (.20 + r() * .22);
  for (let i = 0; i < 30; i++) { const u = (i + r()) / 15 % 2 - 1;
    if (big) { const env = Math.max(.16, ...m.map((c, j) => t[j] * Math.exp(-(((u - c) / .27) ** 2)))) * (1 - .55 * u * u), rad = (.055 + r() * .055) * (.75 + env * .9), top = .24 + env * .52; out.push(u * .58, .24 + tilt * u + Math.max(0, top - .24 - rad) * Math.sqrt(r()), rad); }
    else { const body = Math.exp(-(((u - m[1]) / .38) ** 2)), rad = (.012 + r() * .030) + body * r() * .062; out.push(u * .60, .52 + slope * u + (r() - .5) * (.10 + body * .10), rad); } }
  return out;
}
// x: across (0 is the middle), y: height on screen (0 bottom, 1 top), w: width, k: which cloud, d: how strongly it moves with scroll, h: haze
const HERO = [[-.62, .105, .62, 0, .5, .5], [-.16, .12, .50, 1, .5, .55], [.20, .115, .46, 2, .5, .55], [.70, .12, .60, 3, .5, .5], [-.95, .16, .74, 4, .6, .25], [.48, .235, .86, 5, .7, .12], [-.42, .22, .40, 6, .6, .3], [.93, .22, .60, 7, .7, .2], [.05, .20, .30, 8, .6, .35],
  [-.52, .80, .60, 9, .9, 0], [.21, .605, .27, 6, .9, 0], [.29, .79, .20, 11, .9, 0], [-.10, .90, .24, 12, .9, 0], [.60, .665, .46, 10, .9, .05], [.40, .83, .17, 1, .9, 0], [.98, .80, .70, 0, 1.1, 0], [-.24, .42, .24, 13, .8, .1], [.10, .42, .24, 14, .8, .1], [-.80, .60, .26, 15, .8, .05]];

export function createSky(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  // hand all three programs to the driver first so that it compiles them side by side, and ask for results only afterwards
  const VS = '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }', start = (...src) => { const x = gl.createProgram(); x.parts = src.map((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(x, h); return h; }); gl.linkProgram(x); return x; };
  const P = start(VS, FRAG), B = start(VS, BAKE), C = start(CV, CF); noiseTexture(gl); for (const x of [P, B, C]) if (!gl.getProgramParameter(x, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(x) || x.parts.map((h) => gl.getShaderInfoLog(h)).join(' '));
  const atlas = gl.createTexture(), AW = CELL[0] * COLS, AH = CELL[1] * ROWS;
  { const fb = gl.createFramebuffer(), nt = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, AW, AH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, atlas, 0); gl.bindTexture(gl.TEXTURE_2D, nt); gl.useProgram(B); gl.viewport(0, 0, AW, AH); gl.enable(gl.SCISSOR_TEST);
    let h = 5; const r = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 40; i++) r(); for (let k = 0; k < COLS * ROWS; k++) { const cx = k % COLS, cy = k / COLS | 0; gl.scissor(cx * CELL[0], cy * CELL[1], ...CELL); gl.uniform3fv(gl.getUniformLocation(B, 'uP'), puffs(k, r)); gl.uniform2f(gl.getUniformLocation(B, 'uO'), cx, cy); gl.uniform1f(gl.getUniformLocation(B, 'uK'), k < 9 ? .75 : 1.25); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); }
  const cu = (n) => gl.getUniformLocation(C, n), cA = cu('uAsp'), cD = cu('uDim'), cW = cu('uDawn'); gl.useProgram(C); gl.uniform1i(cu('uA'), 1); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let hs = 77; const rr = () => ((hs = (Math.imul(hs, 1664525) + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 20; i++) rr();
  // the start and the end share one horizon; between them clouds drift by at the edges
  const list = [...HERO.map((c) => ({ c, end: false })), ...HERO.filter((_, i) => ![14, 15, 10].includes(i)).map(([x, y, w, k, d, h]) => ({ c: [-x * .95, y, w, (k + (k < 9 ? 4 : 2)) % 9, d, h], end: true })), ...Array.from({ length: 34 }, (_, i) => ({ c: [(i % 2 ? 1 : -1) * (.28 + rr() * .75), -.25 - i * .155, .26 + rr() * rr() * .85, i % 3 ? 9 + (rr() * 7 | 0) : rr() * 9 | 0, .62 + rr() * .5, 0], mid: true }))], buf = gl.createBuffer(), data = new Float32Array(list.length * 8);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); } gl.useProgram(P);
  const u = {}, U = (n) => (u[n] ??= gl.getUniformLocation(P, n)), met = new Float32Array(24), life = Array(6).fill(-1); let q = 1, W = 1, H = 1, slot = 0;
  const S = { t: 0, s: 0, head: [.0, .43], shard: [.1, .4], tail: 1, split: 0, dim: 0, dawn: 0, end: 7, m: [0, 0] };
  return { S, get quality() { return q; }, set quality(v) { q = v; this.resize(); },
    resize() { const pr = Math.min(devicePixelRatio, 1.5) * q; W = canvas.width = Math.max(1, Math.round(canvas.clientWidth * pr)); H = canvas.height = Math.max(1, Math.round(canvas.clientHeight * pr)); gl.viewport(0, 0, W, H); },
    meteor(x, y, a = -2.45 + Math.random() * .3) { met.set([x, y, a, .001], slot * 4); life[slot] = .7 + Math.random() * .5; slot = (slot + 1) % 6; },
    draw(dt) { S.t += dt; for (let i = 0; i < 6; i++) if (met[i * 4 + 3] > 0) { met[i * 4 + 3] += dt / life[i]; if (met[i * 4 + 3] >= 1) met[i * 4 + 3] = 0; }
      gl.useProgram(P); gl.disable(gl.BLEND); gl.uniform2f(U('uRes'), W, H); gl.uniform2f(U('uHead'), ...S.head); gl.uniform2f(U('uShard'), ...S.shard); gl.uniform2f(U('uM'), ...S.m); for (const [n, v] of [['uT', S.t], ['uS', S.s], ['uDim', S.dim], ['uTail', S.tail], ['uSplit', S.split], ['uDawn', S.dawn]]) gl.uniform1f(U(n), v); gl.uniform4fv(U('uMet'), met); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const asp = W / H, spread = Math.max(.62, Math.min(1.12, asp / 1.6)); let n = 0; for (let i = 0; i < list.length; i++) { const { c: [x, y, w, k, d, h], end } = list[i], yy = y + (end ? (S.s - S.end) : S.s) * d * .62, size = w * (asp < 1 ? .8 : 1); if (yy < -.4 || yy > 1.4) continue; const half = asp / 2 + size; let xx = x * spread + S.t * (.0016 + d * .0022) * (1 + (i % 3) * .3); xx = ((xx + half) % (2 * half) + 2 * half) % (2 * half) - half; data.set([xx + S.m[0] * d * .010, yy + S.m[1] * d * .006, size, size / 1.6, k, i % 2 ? 1 : 1, h, 1], n++ * 8); }
      if (n) { gl.useProgram(C); gl.enable(gl.BLEND); gl.uniform1f(cA, asp); gl.uniform1f(cD, S.dim); gl.uniform1f(cW, S.dawn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 8); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } } };
}
