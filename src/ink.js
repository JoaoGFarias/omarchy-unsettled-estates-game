// ---- Ink: how everything is drawn ----------------------------------------------------------------------------------------
// The dark is only drawn, in ink; light fills it in with colour. One material does all of it: flat colours laid on in
// washes, hatching where the light thins out, and patterns (boards, flags, paper) as lines worked out on the spot, so
// there are no pictures to load. A second pass puts an outline round everything.
const DARK = PALETTE.mode === 'dark';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rgb = hex => parts(hex).map(v => v / 255);
const dye = (hex, name, k) => blend(hex, PALETTE[name], k);
const GROUND = DARK ? blend(PALETTE.background, '#000000', 0.42) : blend(PALETTE.background, PALETTE.foreground, 0.1);
const INK = DARK ? blend(PALETTE.background, '#000000', 0.72) : blend(PALETTE.foreground, '#000000', 0.45);
const PALE = DARK ? blend(PALETTE.foreground, PALETTE.background, 0.42) : INK;
const HUES = {
  fire: rgb(blend(PALETTE.orange, '#ffb45e', 0.5)),
  lamp: rgb(blend(PALETTE.yellow, '#ffdf9e', 0.55)),
  day: rgb(blend(PALETTE.blue, '#ffffff', 0.55)),
};

const TINT = {
  oak: dye('#a8733f', 'orange', 0.18),
  dark: dye('#6f4527', 'red', 0.12),
  pale: dye('#cda56d', 'yellow', 0.2),
  plaster: dye('#e2d3b0', 'yellow', 0.1),
  stone: dye('#a09a8e', 'cyan', 0.12),
  slate: dye('#5d646b', 'blue', 0.2),
  iron: dye('#5a5f68', 'blue', 0.15),
  brass: dye('#d9a441', 'yellow', 0.35),
  copper: dye('#c9713f', 'orange', 0.35),
  paper: '#f3e9cf',
  linen: dye('#ece4d2', 'foreground', 0.08),
  earth: dye('#5b4433', 'muted', 0.2),
  leather: dye('#7d4b2f', 'orange', 0.1),
  skin: dye('#c98f68', 'orange', 0.1),
  leaf: dye('#6c8a45', 'green', 0.45),
  wax: dye('#c2263a', 'red', 0.45),
  wine: dye('#8c3346', 'red', 0.3),
  sea: dye('#3f7f86', 'cyan', 0.4),
  night: dye('#3b4a78', 'blue', 0.4),
  plum: dye('#6e4a80', 'magenta', 0.4),
  moss: dye('#64794a', 'green', 0.35),
  flame: '#ffd27a',
  day: dye('#dfeaf2', 'blue', 0.12),
  bottle: dye('#3f7a58', 'green', 0.35),
  wallpaper: dye('#7fa08c', 'cyan', 0.3),
  rug: dye('#a3424a', 'red', 0.35),
};

const KIND = {
  plain: 0,
  boards: 1,
  flags: 2,
  panel: 3,
  paper: 4,
  stone: 5,
  tile: 6,
  slats: 7,
  wood: 8,
  cloth: 9,
  runner: 10,
  earth: 11,
  books: 12,
  plaster: 13,
  script: 14,
  dial: 15,
};

const dice = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Soft noise comes from a small table of chances, blended by the card: one look-up instead of four sums.
const GRAIN = new THREE.DataTexture(
  Uint8Array.from({ length: 65536 }, (_, i) => dice(i, 11) * 256),
  256,
  256,
  THREE.RedFormat,
);
GRAIN.wrapS = GRAIN.wrapT = THREE.RepeatWrapping;
GRAIN.minFilter = GRAIN.magFilter = THREE.LinearFilter;
GRAIN.needsUpdate = true;
const ink = {
  // shared by every material, so one change reaches all of them
  uNoise: { value: GRAIN },
  uGlow: { value: null },
  uWay: { value: null },
  uSize: { value: new THREE.Vector2(1, 1) },
  uLantern: { value: V() },
  uLanternHue: { value: V(...HUES.lamp) },
  uLanternPower: { value: 1 },
  uTime: { value: 0 },
  uDay: { value: 0 },
  uFlicker: { value: 1 },
  uGround: { value: V(...rgb(GROUND)) },
  uInk: { value: V(...rgb(INK)) },
  uPale: { value: V(...rgb(PALE)) },
  uDark: { value: DARK ? 1 : 0 },
  uCast: { value: null },
  uCastAt: { value: new THREE.Matrix4() },
  uFar: { value: new THREE.Vector2(15, 34) },
};

const NOISE = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
uniform sampler2D uNoise; float soft(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture(uNoise, (i + f + .5) / 256.).r; }`;
const VERTEX = `
  in vec3 aTint; in vec4 aMat; out vec3 vTint, vWorld, vLocal, vN, vLN, vView; out vec4 vMat; out float vFar; uniform float uNear, uSway, uTime;
  void main() {
    vec3 at = position; vec4 w = vec4(at, 1.);
    #ifdef USE_INSTANCING
      w = instanceMatrix * w; vec3 n = mat3(instanceMatrix) * normal;
    #else
      vec3 n = normal;
    #endif
    if (uSway > 0.) { float low = clamp((1.5 - at.y) / 1.2, 0., 1.); w.x += sin(uTime * 2.1 + at.y * 3.) * .035 * low * uSway; w.z += cos(uTime * 1.7 + at.y * 2.) * .03 * low * uSway; }
    w = modelMatrix * w; vWorld = w.xyz; vLocal = at; vLN = normal; vN = normalize(mat3(modelMatrix) * n); vTint = aTint; vMat = aMat;
    vec4 v = viewMatrix * w; vView = normalize(mat3(viewMatrix) * vN); vFar = -v.z; gl_Position = projectionMatrix * v;
    if (uNear > .5) gl_Position.z = gl_Position.z * .04 - gl_Position.w * .96;
  }`;
const FRAGMENT = `
  precision highp float; in vec3 vTint, vWorld, vLocal, vN, vLN, vView; in vec4 vMat; in float vFar;
  layout(location = 0) out vec4 oInk; layout(location = 1) out vec4 oForm;
  uniform sampler2D uGlow, uWay, uCast; uniform mat4 uCastAt; uniform vec2 uSize, uFar; uniform vec3 uLantern, uLanternHue, uGround, uInk, uPale; uniform float uLanternPower, uTime, uDay, uDark, uNear, uFlash, uFlicker;
  ${NOISE}
  // A line every step metres, w metres wide, that thins out instead of shimmering when it gets too small.
  float line(float x, float step_, float w) { float f = fwidth(x) + 1e-5, d = abs(mod(x + step_ * .5, step_) - step_ * .5); return (1. - smoothstep(w * .5, w * .5 + f * 1.2, d)) * clamp(step_ / f * .18 - .5, 0., 1.) * clamp(w / f + .35, 0., 1.); }
  float edge(float x, float at, float w) { float f = fwidth(x) + 1e-5; return 1. - smoothstep(w * .5, w * .5 + f * 1.2, abs(x - at)); }
  float shaded(vec3 at) {
    vec4 p = uCastAt * vec4(at, 1.); if (p.w <= 0.) return 1.; vec3 q = p.xyz / p.w * .5 + .5; if (q.x <= .01 || q.x >= .99 || q.y <= .01 || q.y >= .99 || q.z >= 1.) return 1.;
    float sum = 0.; vec2 e = vec2(1.1) / vec2(textureSize(uCast, 0)); for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2 == 0 ? -.5 : .5, i < 2 ? -.5 : .5) * e * 1.6; sum += texture(uCast, q.xy + o).r < q.z - .00006 ? 0. : 1.; } return sum * .25;
  }
  void main() {
    int kind = int(vMat.x + .5); vec3 n = normalize(vN), a = abs(vLN), base = vTint; float marks = 0., faint = 0.;
    vec2 p = a.y > .7 ? vLocal.xz : a.x > a.z ? vec2(vLocal.z, vLocal.y) : vec2(vLocal.x, vLocal.y);
    if (kind == 1) { float row = floor(p.y / .26), off = hash(vec2(row, 3.)) * 3.; marks = max(line(p.y, .26, .012), edge(fract((p.x + off) / 2.6) * 2.6, 1.3, .012)); base *= .86 + .24 * hash(vec2(row, floor((p.x + off) / 2.6 + .5))); faint = line(p.y + soft(vec2(p.x * .8, row)) * .12, .065, .006) * .6; }
    else if (kind == 2) { float row = floor(p.y / .82), wob = (soft(p * 2.2) - .5) * .06; vec2 q = vec2(p.x + row * .57 + wob, p.y + wob); marks = max(line(q.y, .82, .02), line(q.x, 1.15, .02)); base *= .84 + .28 * hash(vec2(floor(q.x / 1.15 + .5), row)); faint = smoothstep(.72, .76, soft(p * 9.)) * .4; }
    else if (kind == 3) { float y = vLocal.y; if (y < 1.3) { vec2 q = vec2(mod(p.x, .8) - .4, y - .68); float d = max(abs(q.x) - .27, abs(q.y) - .4); marks = max(edge(d, 0., .014), edge(d, .055, .01)); marks = max(marks, line(p.x + .4, .8, .012)); faint = line(p.y * .3 + p.x + soft(p * vec2(3., .7)) * .1, .07, .006) * .5; if (d < 0.) base *= .9; } else { base = mix(base, vec3(.89, .82, .68), .82); faint = smoothstep(.76, .79, soft(p * 3.)) * .3; } marks = max(marks, max(edge(y, 1.3, .03), edge(y, 1.36, .012))); }
    else if (kind == 4) { float y = vLocal.y; if (y < .85) { base = mix(base, vec3(.45, .29, .18), .8); marks = line(p.x, .22, .012); } else { vec2 c = vec2(.44, .5), q = vec2(p.x, y); q.x += mod(floor(q.y / c.y), 2.) * c.x * .5; vec2 u = mod(q, c) - c * .5; float leaf = abs(u.x) + abs(u.y) * .6 - .075, stem = abs(u.x - sin(u.y * 13.) * .02); base = mix(base, vec3(.93, .87, .74), smoothstep(.01, -.01, leaf) * .75); marks = max(edge(leaf, 0., .007), (1. - smoothstep(.002, .008, stem)) * step(abs(u.y), .22)) * .75; } marks = max(marks, max(edge(y, .85, .03), edge(y, .92, .012))); }
    else if (kind == 5) { float wob = (soft(p * 1.7) - .5) * .13, y = p.y + wob, row = floor(y / .42), x = p.x + hash(vec2(row, 9.)) * 2. + wob, wide = .62 + .3 * hash(vec2(row, 4.)); marks = max(line(y, .42, .022), line(x, wide, .022)); base *= .8 + .34 * hash(vec2(floor(x / wide + .5), row)); faint = smoothstep(.74, .78, soft(p * 11.)) * .5; }
    else if (kind == 6) { if (vLocal.y < 1.72) { vec2 q = floor(p / .215 + .5); float h = hash(q); marks = max(line(p.x, .215, .01), line(p.y, .215, .01)); base = mix(vec3(.93, .91, .85), base, h > .8 ? .85 : .06); if (h > .8) { vec2 u = mod(p + .1075, .215) - .1075; marks = max(marks, edge(length(u), .055, .008) * .7); } } else base = vec3(.89, .84, .73); marks = max(marks, edge(vLocal.y, 1.74, .035)); faint = smoothstep(.77, .8, soft(p * 3.)) * .3; }
    else if (kind == 7) { float row = floor(p.x / .3); marks = line(p.x, .3, .014); base *= .8 + .25 * hash(vec2(row, 1.)); faint = line(p.x + soft(vec2(p.y * .7, row)) * .12, .075, .006) * .6; }
    else if (kind == 8) { float along = a.y > .7 ? p.y : p.x; faint = line(along + soft(p * 1.6 + vMat.y * 40.) * .16, .05, .005) * .8; base *= .93 + .12 * soft(p * 3. + vMat.y * 17.); }
    else if (kind == 9) { faint = line(p.x + soft(p * vec2(2., .8)) * .14, .085, .006) * .8; base *= .92 + .16 * soft(p * vec2(9., 1.4)); }
    else if (kind == 10) { float x = p.x - vMat.w, y = p.y, side = abs(x) - .72; if (side < 0.) { base = vec3(${rgb(TINT.rug)
      .map(v => v.toFixed(3))
      .join()}); vec2 u = vec2(x, mod(y, 1.1) - .55); float d = abs(u.x) + abs(u.y) * .8 - .3; base = mix(base, vec3(.9, .78, .55), (smoothstep(.01, -.01, abs(d) - .03) + smoothstep(.01, -.01, abs(side + .12) - .03)) * .8); marks = max(edge(side, 0., .02), edge(side, -.07, .01)); } else { marks = line(p.x, .24, .012); faint = line(p.x + soft(vec2(p.y * .8, 2.)) * .1, .06, .006) * .5; } }
    else if (kind == 11) { float r = soft(p * 3.1), root = abs(soft(p * vec2(1.6, 1.1) + 7.) - .5), pebble = soft(p * 5.5 + 3.); base *= .7 + .6 * r; if (pebble > .7) base = mix(base, vec3(.72, .68, .6), .8); marks = max(edge(pebble, .7, .02), (1. - smoothstep(.012, .03, root)) * .9); faint = line(p.y + r * .7, .11, .01) * .7; }
    else if (kind == 12) { float x = p.x + 3., b = floor(x / .058), h = hash(vec2(b, floor(p.y / .38) + vMat.y * 30.)); base = mix(base, h < .3 ? vec3(${rgb(
      TINT.wine,
    )
      .map(v => v.toFixed(3))
      .join()}) : h < .55 ? vec3(${rgb(TINT.sea)
      .map(v => v.toFixed(3))
      .join()}) : h < .8 ? vec3(${rgb(TINT.leather)
      .map(v => v.toFixed(3))
      .join()}) : vec3(${rgb(TINT.pale)
      .map(v => v.toFixed(3))
      .join()}), .85); marks = line(x, .058, .007); faint = edge(mod(p.y, .38), .2 + h * .05, .012); }
    else if (kind == 13) { float c = abs(soft(p * 1.1 + 4.) - .5); base *= .94 + .1 * soft(p * 1.8); faint = max((1. - smoothstep(.003, .012, c)) * .7 * smoothstep(.6, .75, soft(p * .7 + 9.)), smoothstep(.83, .85, soft(p * 4.)) * .4); }
    else if (kind == 14) { float row = floor(p.y / .034), len = .55 + .45 * hash(vec2(row, vMat.y * 9.)); marks = line(p.y, .034, .01) * step(.25, soft(vec2(p.x * 70., row))) * step(fract(p.x * 1.0 + .5), len) * .8; }
    // Light: the lamps from their picture, looked up a little way off the surface, and the lantern, with its shadow.
    vec2 up = (vWorld.xz + n.xz * .34) / uSize; vec3 lamps = texture(uGlow, up).rgb; vec2 way = texture(uWay, up).rg; float many = max(max(lamps.r, lamps.g), max(lamps.b, .001));
    vec3 from = normalize(vec3(way.x / many, .55, way.y / many)); float faces = .42 + .75 * max(0., dot(n, from) * .6 + .4), high = 1. - .5 * smoothstep(2., 5., vWorld.y); lamps *= faces * high * uFlicker * 1.25;
    vec3 to = uLantern - vWorld; float d = length(to), front = dot(n, to / d); vec3 mine = uLanternHue * uLanternPower * (uNear > .5 ? .2 + .62 * smoothstep(-.35, .95, dot(n, normalize(vec3(to.x, to.y + .5, to.z)))) + .5 * smoothstep(.88, .97, vView.y * .75 + vView.z * .66) : (.12 + .88 * max(0., front)) * mix(.1, 1., front > 0. ? shaded(vWorld + n * .035) : 0.) * 1.75 / (1. + pow(d / 2.7, 2.)) * max(0., 1. - d / 12.));
    vec3 day = vec3(.98, .95, .86) * uDay * (.46 + .26 * max(0., dot(n, normalize(vec3(.4, .8, .3))))); vec3 sum = lamps + mine + day + (uDark > .5 ? .02 : .05); float t = dot(sum, vec3(.35, .45, .2)); vec3 hue = sum / max(max(sum.r, sum.g), max(sum.b, .001));
    // Washes: four coats, each with a wavering border.
    vec2 hp = a.y > .7 ? vWorld.xz : a.x > a.z ? vWorld.zy : vWorld.xy; float wet = (soft(hp * .6 + 3.) - .5) * .16 + (soft(hp * 2.9) - .5) * .05 + (soft(hp * 11.) - .5) * .03; float u = t * (1. + wet), e = .035 + t * .07;
    float coat = .22 * smoothstep(.07 - e, .07 + e, u) + .26 * smoothstep(.17 - e, .17 + e, u) + .27 * smoothstep(.33 - e, .33 + e * 1.4, u) + .25 * smoothstep(.58 - e, .58 + e * 2., u); coat = mix(coat, clamp(u * 1.45, 0., 1.), .5);
    if (kind == 15 || vMat.z > 0.) coat = max(coat, vMat.z);
    // Hatching: its lines keep about the same width on the screen, however far away the surface is.
    float foot = max(length(fwidth(hp)), 1e-4), lod = log2(foot * 260.), whole = floor(lod), part = lod - whole; vec2 h1 = hp / exp2(whole), h2 = h1 * .5; float wob2 = (soft(hp * 2.) - .5) * .008; float dim = 1. - clamp(coat, 0., 1.);
    #define HATCH(q, k) (1. - smoothstep(k - .1, k + .14, abs(fract((q) * 40.) - .5) * 2.))
    float one = mix(HATCH((h1.x + h1.y) * .7 + wob2, dim * .55), HATCH((h2.x + h2.y) * .7 + wob2, dim * .55), part), two = mix(HATCH((h1.x - h1.y) * .7 + wob2, dim * .5), HATCH((h2.x - h2.y) * .7 + wob2, dim * .5), part);
    float hatch = max(one * smoothstep(.2, .5, dim), two * smoothstep(.55, .8, dim)) * (uDark > .5 ? smoothstep(0., .25, coat) * .5 : .28) * (uNear > .5 ? .6 : 1.);
    vec3 lit = base * mix(vec3(1.), hue, uDark > .5 ? .55 : .28) * (uDark > .5 ? 1.06 : 1.12), col = mix(uGround * (uDark > .5 ? 1. + .3 * dot(base, vec3(.33)) : 1. - .1 * (1. - dot(base, vec3(.33)))), min(lit, 1.), coat);
    if (vMat.z > 0.) col = mix(col, base, vMat.z);
    vec3 pen = mix(uPale, uInk, smoothstep(.12, .42, coat)); float bare = uDark > .5 ? mix(.3, .8, smoothstep(.1, .45, coat)) : mix(.42, .72, coat);
    col = mix(col, uInk, hatch); col = mix(col, pen, clamp(marks * bare + faint * bare * .42, 0., 1.));
    col = mix(col, vec3(${rgb(TINT.wax)
      .map(v => v.toFixed(3))
      .join()}), uFlash * .7);
    float fog = smoothstep(uFar.x, uFar.y, vFar) * (1. - uDay * .7); col = mix(col, uGround, fog); coat *= 1. - fog;
    oInk = vec4(col, coat); oForm = vec4(normalize(vView).xy, vMat.y, vFar);
  }`;
const inks = [];
function inkMaterial({ near = false, sway = 0, side = THREE.FrontSide } = {}) {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side,
    uniforms: { ...ink, uNear: { value: near ? 1 : 0 }, uSway: { value: sway }, uFlash: { value: 0 } },
  });
  inks.push(m);
  return m;
}

const castMaterial = new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.DoubleSide });

// Collects shapes into one mesh. Colours go in as '#rrggbb'; every shape gets a number of its own, for its outline.
let _shapeId = 0;
class Etching {
  constructor() {
    this.at = [];
    this.up = [];
    this.tint = [];
    this.mat = [];
    this.from = new THREE.Matrix4();
  }
  put(geometry, color, { kind = 'wood', glow = 0, param = 0, at = null, id = null } = {}) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const m = at ? this.from.clone().multiply(at) : this.from;
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const p = V();
    const n = V();
    const c = rgb(color);
    const me = id ?? (_shapeId = (_shapeId + 0.6180339) % 1);
    const { position, normal } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(m);
      n.fromBufferAttribute(normal, i).applyMatrix3(nm).normalize();
      this.at.push(p.x, p.y, p.z);
      this.up.push(n.x, n.y, n.z);
      this.tint.push(...c);
      this.mat.push(KIND[kind], me, glow, param);
    }
    return this;
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    for (const [name, list, size] of [
      ['position', this.at, 3],
      ['normal', this.up, 3],
      ['aTint', this.tint, 3],
      ['aMat', this.mat, 4],
    ])
      g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, material);
  }
}

// ---- The page: what was drawn, outlined and put on paper ---------------------------------------------------------------
const world = new THREE.Scene();
const eye = new THREE.PerspectiveCamera(70, 1, 0.05, 90);
const caster = new THREE.PerspectiveCamera(112, 1, 0.12, 14);
eye.rotation.order = caster.rotation.order = 'YXZ';
eye.layers.enable(1);
let sheet = null;
let castSheet = null;
let page_ = null;
const paper = {
  uNoise: ink.uNoise,
  uInkMap: { value: null },
  uFormMap: { value: null },
  uPixel: { value: new THREE.Vector2() },
  uThick: { value: 1 },
  uGround: ink.uGround,
  uInk: ink.uInk,
  uPale: ink.uPale,
  uDark: ink.uDark,
  uHurt: { value: 0 },
  uFall: { value: 0 },
  uTime: ink.uTime,
  uGlowOn: { value: 1 },
  uWax: { value: V(...rgb(TINT.wax)) },
};

function buildPaper() {
  sheet = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples: 2, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter });
  sheet.textures[1].type = THREE.HalfFloatType;
  sheet.textures[1].minFilter = sheet.textures[1].magFilter = THREE.NearestFilter;
  castSheet = new THREE.WebGLRenderTarget(1024, 1024, { depthTexture: new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType) });
  ink.uCast.value = castSheet.depthTexture;
  paper.uInkMap.value = sheet.textures[0];
  paper.uFormMap.value = sheet.textures[1];
  page_ = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: paper,
      vertexShader: 'out vec2 vAt; void main() { vAt = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `
    precision highp float; in vec2 vAt; out vec4 oColor; uniform sampler2D uInkMap, uFormMap; uniform vec2 uPixel; uniform vec3 uGround, uInk, uPale, uWax; uniform float uThick, uDark, uHurt, uFall, uTime, uGlowOn; ${NOISE}
    void main() {
      vec2 px = vAt / uPixel / uThick, shiver = (vec2(soft(px / 23.), soft(px / 23. + 50.)) - .5) * 1.5, at = vAt + shiver * uPixel * uThick; vec2 r = uPixel * uThick * .85;
      vec4 c = texture(uInkMap, vAt), f = texture(uFormMap, at), e1 = texture(uFormMap, at + vec2(r.x, 0.)), e2 = texture(uFormMap, at - vec2(r.x, 0.)), e3 = texture(uFormMap, at + vec2(0., r.y)), e4 = texture(uFormMap, at - vec2(0., r.y));
      float d = max(f.a, .05), bend = (abs(e1.a + e2.a - 2. * f.a) + abs(e3.a + e4.a - 2. * f.a)) / d, turn_ = length(e1.xy - e2.xy) + length(e3.xy - e4.xy), other = step(.004, abs(e1.b - e2.b)) + step(.004, abs(e3.b - e4.b));
      float near_ = 1. - smoothstep(7., 26., d), o = max(max(smoothstep(.05, .16, bend), smoothstep(.35, .8, turn_) * .85), min(other, 1.) * .8 * smoothstep(24., 9., d)); o *= mix(.35, 1., near_) * (.72 + .4 * soft(px / 11.));
      vec3 col = mix(c.rgb, mix(uPale, uInk, smoothstep(.14, .4, c.a)), clamp(o, 0., 1.) * mix(uDark > .5 ? .62 : .8, .95, smoothstep(.1, .4, c.a)));
      if (uGlowOn > .5) { vec3 g = vec3(0.); for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, l = 5. + float(i) * 4.2; vec4 s = texture(uInkMap, vAt + vec2(cos(a), sin(a)) * l * uPixel * uThick); g += max(s.rgb - .8, 0.) * s.a; } col += g * (uDark > .5 ? .16 : .03); }
      col *= 1. + (hash(floor(px * 1.3)) - .5) * .035 + (soft(px / 3.) - .5) * .03;
      vec2 m = vAt - .5; float rim = dot(m, m) + (soft(vAt * 7.) - .5) * .07; col = mix(col, uGround, smoothstep(.24, .62, rim) * (uDark > .5 ? .75 : .4));
      col = mix(col, uWax, smoothstep(.55 - uHurt * .5, .75, rim * 1.5 + soft(vAt * 11.) * .22) * uHurt * .8);
      float spill = soft(vAt * 5.) * .55 + soft(vAt * 17.) * .25 + soft(vAt * 60.) * .06 + length(m) * .35; col = mix(uInk, col, smoothstep(uFall * 1.25 - .04, uFall * 1.25, spill + .02)); if (uFall <= 0.) col = max(col, vec3(0.));
      oColor = vec4(col, 1.);
    }`,
    }),
  );
  page_.frustumCulled = false;
  scene.background = null;
  scene.fog = null;
  scene.add(page_);
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = false;
}

function fitSheet() {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (sheet.width !== size.x || sheet.height !== size.y) sheet.setSize(size.x, size.y);
  paper.uPixel.value.set(1 / size.x, 1 / size.y);
  paper.uThick.value = Math.max(0.9, size.y / 850);
  eye.aspect = size.x / size.y;
  eye.updateProjectionMatrix();
}

const cost = { calls: 0, triangles: 0 };
const _toCast = new THREE.Matrix4();
function drawWorld() {
  renderer.info.reset();
  world.background = null;
  paper.uGlowOn.value = comfort.glow ? 1 : 0;
  caster.updateMatrixWorld();
  ink.uCastAt.value.multiplyMatrices(caster.projectionMatrix, _toCast.copy(caster.matrixWorld).invert());
  ink.uLantern.value.copy(caster.position);
  world.overrideMaterial = castMaterial;
  renderer.setRenderTarget(castSheet);
  renderer.clear();
  renderer.render(world, caster);
  world.overrideMaterial = null;
  renderer.setClearColor(new THREE.Color().setRGB(...rgb(GROUND), THREE.LinearSRGBColorSpace), 0);
  renderer.setRenderTarget(sheet);
  renderer.clear();
  renderer.render(world, eye);
  renderer.setRenderTarget(null);
  cost.calls = renderer.info.render.calls + 1;
  cost.triangles = renderer.info.render.triangles;
}

// ---- Things that hang in the air: haloes round flames, dust, splashes of wax and ink, glints --------------------------------
const AIR = 160;
const air = { n: 0, at: new Float32Array(AIR * 4), hue: new Float32Array(AIR * 4), mesh: null };
function buildAir() {
  const g = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(2, 2);
  g.index = quad.index;
  g.setAttribute('position', quad.attributes.position);
  for (const [name, list] of [
    ['aAt', air.at],
    ['aHue', air.hue],
  ])
    g.setAttribute(name, new THREE.InstancedBufferAttribute(list, 4).setUsage(THREE.DynamicDrawUsage));
  air.mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      uniforms: { uNoise: ink.uNoise, uTime: ink.uTime, uDark: ink.uDark },
      vertexShader:
        'in vec4 aAt, aHue; out vec2 vP; out vec4 vHue; void main() { vP = position.xy; vHue = aHue; vec4 v = viewMatrix * vec4(aAt.xyz, 1.); v.xy += position.xy * aAt.w; gl_Position = projectionMatrix * v; }',
      fragmentShader: `
    precision highp float; in vec2 vP; in vec4 vHue; layout(location = 0) out vec4 oInk; layout(location = 1) out vec4 oForm; uniform float uTime, uDark; ${NOISE}
    void main() {
      float r = length(vP), a = atan(vP.y, vP.x), k = floor(vHue.a), s = fract(vHue.a), o = 0.;
      if (k < 1.) { float ray = smoothstep(.35, .7, abs(fract(a * 5.73 + soft(vec2(a * 9., uTime * .7)) * .3) - .5) * 2.); o = s * (exp(-r * r * 7.) * .75 + ray * smoothstep(1., .25, r) * smoothstep(.08, .3, r) * .28) * (uDark > .5 ? 1. : .6); }
      else if (k < 2.) o = s * smoothstep(1., .3, r);
      else if (k < 3.) o = step(r + soft(vec2(a * 2., s * 9.)) * .45, .85) * min(1., s * 3.);
      else { float x = abs(vP.x) + abs(vP.y) * .0; o = s * max(smoothstep(.09, .0, abs(vP.x) * (1. + r * 2.)) , smoothstep(.09, .0, abs(vP.y) * (1. + r * 2.))) * smoothstep(1., .2, r); }
      if (o < .004) discard; oInk = vec4(vHue.rgb, o); oForm = vec4(0.);
    }`,
    }),
  );
  air.mesh.frustumCulled = false;
  air.mesh.renderOrder = 5;
  air.mesh.layers.set(1);
  world.add(air.mesh);
}

// sort: 0 halo, 1 dust, 2 splash, 3 glint. strength 0 to 1.
function float_(x, y, z, size, hue, sort, strength) {
  if (air.n >= AIR) return;
  air.at.set([x, y, z, size], air.n * 4);
  air.hue.set([...hue, sort + clamp(strength, 0, 0.999)], air.n * 4);
  air.n++;
}

function airDone() {
  air.mesh.geometry.instanceCount = air.n;
  air.mesh.geometry.attributes.aAt.needsUpdate = air.mesh.geometry.attributes.aHue.needsUpdate = true;
  air.mesh.visible = air.n > 0;
  air.n = 0;
}
