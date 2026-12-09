// The homepage hero scene. Loaded after first paint by Hero3D.astro.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import Lenis from 'lenis';

const section = document.querySelector<HTMLElement>('.h3d')!;
const canvas = section.querySelector<HTMLCanvasElement>('.h3d-cv')!;
const beats = [...section.querySelectorAll<HTMLElement>('.beat')];
const labs = [...section.querySelectorAll<HTMLElement>('.h3d-lab')];
const flash = section.querySelector<HTMLElement>('.h3d-flash')!, glowEl = section.querySelector<HTMLElement>('.h3d-glow')!, hint = section.querySelector<HTMLElement>('.h3d-hint')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px)').matches;

let lenis: Lenis | null = null;
if (!reduced && !matchMedia('(pointer: coarse)').matches) {
  lenis = new Lenis({ lerp: 0.12 });
  const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// "Watch the agents work" flies through the portal instead of jumping past it
section.querySelector<HTMLAnchorElement>('a[href="#live"]')?.addEventListener('click', (ev) => {
  const dest = document.getElementById('live');
  if (!dest || reduced) return;
  ev.preventDefault();
  const top = dest.getBoundingClientRect().top + scrollY;
  const dur = Math.min(5, 2 + Math.abs(top - scrollY) / 1800);
  if (lenis) lenis.scrollTo(top, { duration: dur, easing: (x: number) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2 });
  else {
    // touch devices: drive the scroll ourselves so the dive still plays
    const html = document.documentElement; html.style.scrollBehavior = 'auto';
    const y0 = scrollY, t0 = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, (now - t0) / (dur * 1000)), e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      scrollTo(0, y0 + (top - y0) * e); if (x < 1) requestAnimationFrame(step); else html.style.scrollBehavior = '';
    };
    requestAnimationFrame(step);
  }
  history.replaceState(null, '', '#live');
});

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const baseDpr = Math.min(devicePixelRatio, small ? 1.5 : 2); let curDpr = baseDpr;
renderer.setPixelRatio(baseDpr);
renderer.setClearColor(0x010406, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
const rig = new THREE.Group(); scene.add(rig);

// ---------- fibres ----------
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const N = small ? 420 : 900, SEG = 72, X0 = -11, X1 = 11;
const src = [[2.5, 0.6], [0, -0.8], [-2.5, 0.4]]; // y, z of the Operations, HR, CRM bundles
const pos = new Float32Array(N * SEG * 2 * 3), aU = new Float32Array(N * SEG * 2), aSeed = new Float32Array(N * SEG * 2), aKind = new Float32Array(N * SEG * 2);
let w = 0;
const makePath = (g: number, rank: number) => {
  const oy = src[g][0] + gauss() * 1.1, oz = src[g][1] + gauss() * 1.6;
  const th = rnd(0, Math.PI * 2), rho = 0.78 * Math.sqrt(Math.random());
  const dy = Math.cos(th) * rho, dz = Math.sin(th) * rho;
  const ry = (rank - 0.5) * 3.4, rz = gauss() * 0.05;
  const k1 = rnd(5, 11), k2 = rnd(5, 11), p1 = rnd(0, 6.3), p2 = rnd(0, 6.3), spin = rnd(1.6, 2.6) * (g === 1 ? -1 : 1);
  const pt = (s: number) => {
    const x = X0 + (X1 - X0) * s;
    let y: number, z: number;
    if (s <= 0.5) {
      const a = sstep(0.04, 0.5, s), loose = 1 - a;
      let ly = oy + Math.sin(s * k1 + p1) * 0.7 * loose, lz = oz + Math.cos(s * k2 + p2) * 0.7 * loose;
      ly = ly + (dy - ly) * a; lz = lz + (dz - lz) * a;
      const r = (1 - a) * spin * 0.6 + a * spin * 0.15 * (1 - a) * 4; // spiral as it is drawn in
      y = ly * Math.cos(r) - lz * Math.sin(r); z = ly * Math.sin(r) + lz * Math.cos(r);
    } else {
      const b = sstep(0.5, 0.8, s), tw = (s - 0.5) * 0.9;
      const cy = ry * Math.cos(tw) - rz * Math.sin(tw), cz = ry * Math.sin(tw) + rz * Math.cos(tw);
      y = dy + (cy - dy) * b; z = dz + (cz - dz) * b;
    }
    return [x, y, z];
  };
  return pt;
};
for (let f = 0; f < N; f++) {
  const g = f % 3, seed = Math.random(), amber = Math.random() < 0.035 ? 1 : 0;
  const pt = makePath(g, f / N);
  let prev = pt(0);
  for (let i = 1; i <= SEG; i++) {
    const s0 = (i - 1) / SEG, s1 = i / SEG, cur = pt(s1);
    pos.set(prev, w * 3); pos.set(cur, w * 3 + 3);
    aU[w] = s0; aU[w + 1] = s1;
    aSeed[w] = aSeed[w + 1] = seed; aKind[w] = aKind[w + 1] = amber;
    w += 2; prev = cur;
  }
}
const fg = new THREE.BufferGeometry();
fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
fg.setAttribute('aU', new THREE.BufferAttribute(aU, 1));
fg.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
fg.setAttribute('aKind', new THREE.BufferAttribute(aKind, 1));
const uni = { uTime: { value: 0 }, uFocus: { value: 0 } };
const fibreMat = new THREE.ShaderMaterial({
  uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */`
    attribute float aU; attribute float aSeed; attribute float aKind;
    uniform float uTime;
    varying float vU; varying float vSeed; varying float vKind; varying float vDepth;
    void main() {
      vec3 p = position;
      float loose = 1.0 - smoothstep(0.06, 0.44, aU);
      p.y += sin(uTime * 0.55 + aSeed * 6.283 + aU * 9.0) * 0.16 * loose;
      p.z += cos(uTime * 0.45 + aSeed * 4.1 + aU * 7.0) * 0.16 * loose;
      p.z += sin(uTime * 0.6 + p.x * 0.7) * 0.06 * smoothstep(0.6, 0.9, aU);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vU = aU; vSeed = aSeed; vKind = aKind; vDepth = -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform float uTime;
    varying float vU; varying float vSeed; varying float vKind; varying float vDepth;
    void main() {
      float after = smoothstep(0.46, 0.72, vU);
      vec3 col = mix(vec3(0.13, 0.42, 0.48), vec3(0.62, 0.95, 1.0), after);
      float a = mix(0.022, 0.03, after);
      // records travelling along the fibre
      float sp = 0.035 + 0.04 * fract(vSeed * 13.7);
      float head = fract(uTime * sp + vSeed);
      float d = vU - head;
      float pulse = exp(-pow(max(-d, 0.0) * 22.0, 1.4)) * step(d, 0.004);
      vec3 pc = mix(vec3(0.1, 0.89, 0.92), vec3(0.85, 1.0, 1.0), after);
      if (vKind > 0.5) {
        // amber: travels in, then waits at the agent, breathing
        float h = min(fract(uTime * 0.045 + vSeed) * 1.5, 0.5);
        float dd = vU - h;
        float wait = step(0.499, h);
        pulse = exp(-pow(max(-dd, 0.0) * 14.0, 1.3)) * step(dd, 0.006) * (1.0 + wait * (0.6 + 0.6 * sin(uTime * 3.0 + vSeed * 20.0)));
        pc = vec3(1.0, 0.62, 0.15);
        col = mix(col, vec3(0.5, 0.35, 0.15), 0.5 * (1.0 - after));
      }
      vec3 c = col * a + pc * pulse * mix(0.55, 0.3, after);
      float gate = exp(-pow((vU - 0.5) * 38.0, 2.0));
      c += vec3(0.5, 1.0, 1.0) * gate * (0.012 + pulse * 0.3);
      float edge = smoothstep(0.0, 0.07, vU) * (1.0 - smoothstep(0.93, 1.0, vU));
      float fog = 1.0 - smoothstep(14.0, 30.0, vDepth);
      gl_FragColor = vec4(c * edge * fog, 1.0);
    }`,
});
rig.add(new THREE.LineSegments(fg, fibreMat));

// ---------- the agent: rings and a soft core ----------
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!, gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(120,240,245,.55)'); gr.addColorStop(1, 'rgba(25,227,234,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
const agent = new THREE.Group(); rig.add(agent);
const ringMat = (o: number, c = 0x19e3ea) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.016, 12, 200), ringMat(0.8));
ring.rotation.y = Math.PI / 2; agent.add(ring);
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.005, 8, 200), ringMat(0.5));
const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.004, 8, 200), ringMat(0.25));
agent.add(ring2, ring3);
// tick marks around the main ring, like a dial
const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.01, 0.09, 0.012), ringMat(0.7), 60);
const tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), ts = new THREE.Vector3(1, 1, 1), tv = new THREE.Vector3();
for (let i = 0; i < 60; i++) {
  const a = (i / 60) * Math.PI * 2; tv.set(0, Math.cos(a) * 1.13, Math.sin(a) * 1.13);
  tq.setFromAxisAngle(new THREE.Vector3(1, 0, 0), a); ts.set(1, i % 5 === 0 ? 1.8 : 1, 1);
  tm.compose(tv, tq, ts); ticks.setMatrixAt(i, tm);
}
agent.add(ticks);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.2 }));
glow.scale.setScalar(3.4); agent.add(glow);

// the portal surface: a slow swirl of light inside the ring
const portalUni = { uTime: { value: 0 }, uKick: { value: 0 } };
const portal = new THREE.Mesh(new THREE.CircleGeometry(0.97, 96), new THREE.ShaderMaterial({
  uniforms: portalUni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform float uTime; uniform float uKick; varying vec2 vP;
    void main() {
      float r = length(vP) / 0.97, a = atan(vP.y, vP.x);
      float swirl = sin(a * 3.0 + r * 9.0 - uTime * 1.6) * 0.5 + 0.5;
      float swirl2 = sin(a * 5.0 - r * 14.0 + uTime * 1.1) * 0.5 + 0.5;
      float bands = pow(swirl * swirl2, 2.0);
      float ripple = sin(r * 26.0 - uTime * 5.0) * 0.5 + 0.5;
      float rim = smoothstep(0.55, 1.0, r) * (1.0 - smoothstep(0.96, 1.0, r));
      float core = exp(-r * r * 6.0);
      float i = bands * 0.16 * (1.0 - r * 0.4) + rim * 0.12 + core * 0.18 + ripple * 0.04 * (1.0 - r) + uKick * 0.35 * (1.0 - r);
      vec3 col = mix(vec3(0.05, 0.65, 0.72), vec3(0.75, 1.0, 1.0), core + uKick * 0.5);
      gl_FragColor = vec4(col * i * 0.3 * (1.0 - smoothstep(0.97, 1.0, r)), 1.0);
    }`,
}));
portal.rotation.y = Math.PI / 2; agent.add(portal);

// shockwaves that ripple out of the ring
const waves = Array.from({ length: 4 }, () => {
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.008, 8, 160), ringMat(0));
  m.rotation.y = Math.PI / 2; agent.add(m); return m;
});

// amber beads: decisions waiting on the ring. Every few seconds one gets its yes and shoots out
const BEADS = 5;
const beadGeo = new THREE.SphereGeometry(0.05, 16, 12);
const beads = Array.from({ length: BEADS }, (_, i) => {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffa630, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const m = new THREE.Mesh(beadGeo, mat);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa630, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
  halo.scale.setScalar(0.32); m.add(halo); agent.add(m);
  return { m, mat, halo, a: (i / BEADS) * Math.PI * 2, state: 0, t0: 0 };
});
const amberC = new THREE.Color(0xffa630), cyanC = new THREE.Color(0x7ff6fa);
let nextYes = 2.5, kick = 0;

// ---------- dust ----------
const D = small ? 300 : 700, dp = new Float32Array(D * 3);
for (let i = 0; i < D; i++) dp.set([rnd(-14, 14), rnd(-7, 7), rnd(-9, 6)], i * 3);
const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.035, color: 0x7fd8de, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, map: glowTex }));
scene.add(dust);

// ---------- post: a soft bloom so the light reads as light ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), small ? 0.5 : 0.55, 0.35, 0.3);
composer.addPass(bloom);
// the dive: light streaks toward the centre and the colours split at the edges, like a lens at speed
const warpPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uWarp: { value: 0 }, uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uWarp; uniform float uTime; varying vec2 vUv;
    void main() {
      vec2 d = vUv - 0.5;
      float r = length(d);
      float edge = smoothstep(0.1, 0.75, r);
      // motion streaks: a zoom blur that grows toward the edges
      float blur = uWarp * 0.16 * edge;
      float ca = uWarp * 0.018 * edge;
      vec3 acc = vec3(0.0);
      float jitter = fract(sin(dot(vUv, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
      for (int i = 0; i < 10; i++) {
        float k = (float(i) + jitter) / 10.0;
        vec2 uv = 0.5 + d * (1.0 - blur * k);
        // chromatic split: red pushed out, blue pulled in
        acc.r += texture2D(tDiffuse, 0.5 + (uv - 0.5) * (1.0 + ca)).r;
        acc.g += texture2D(tDiffuse, uv).g;
        acc.b += texture2D(tDiffuse, 0.5 + (uv - 0.5) * (1.0 - ca)).b;
      }
      vec3 col = acc / 10.0;
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      gl_FragColor = vec4(mix(base, col, smoothstep(0.0, 0.05, uWarp)), 1.0);
    }`,
});
composer.addPass(warpPass);
composer.addPass(new OutputPass());

// ---------- scroll, pointer, size ----------
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const forced = new URLSearchParams(location.search).get('p');
let target = 0, p = 0, mx = 0, my = 0, sx = 0, sy = 0;
const readScroll = () => { const r = section.getBoundingClientRect(); target = reduced ? 0 : forced ? +forced : clamp(-r.top / (r.height - innerHeight)); };
addEventListener('scroll', readScroll, { passive: true });
addEventListener('pointermove', (ev) => { mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; });
const size = () => {
  const wd = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(wd, h, false); composer.setSize(wd, h); camera.aspect = wd / h; camera.updateProjectionMatrix();
};
new ResizeObserver(size).observe(canvas); size();

// camera keys: wide view → from the tangled side, looking into the ring → along the finished ribbon
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const camKeys = small
  ? [[V(-1, -1.1, 16), V(0, -1.3, 0)], [V(-7, 1.2, 6.5), V(0, 0.6, 0)], [V(-5, 0.2, 0.8), V(0, 0, 0)], [V(0.9, 0, 0), V(6, 0, 0)]]
  : [[V(-2.5, 1.4, 12.5), V(-0.4, 0.1, 0)], [V(-6.8, 0.9, 4.6), V(0.2, 0, 0)], [V(-4.2, 0.15, 0.6), V(0, 0, 0)], [V(0.9, 0, 0), V(6, 0, 0)]];
const stops = [0, 0.4, 0.72, 1]; // the last stretch flies through the portal
const cPos = new THREE.Vector3(), cAt = new THREE.Vector3();
const camAt = (k: number) => {
  const seg = k < stops[1] ? 0 : k < stops[2] ? 1 : 2;
  const l = clamp((k - stops[seg]) / (stops[seg + 1] - stops[seg])), t = seg === 2 ? 1 - Math.pow(1 - l, 2.4) : ease(l); // reach the ring early so it sweeps past the screen edges
  cPos.lerpVectors(camKeys[seg][0], camKeys[seg + 1][0], t); cAt.lerpVectors(camKeys[seg][1], camKeys[seg + 1][1], t);
  if (seg === 2) { const c = Math.min(1, t * 1.8); cPos.y = camKeys[2][0].y * (1 - c); cPos.z = camKeys[2][0].z * (1 - c); } // centre on the ring axis before passing through
};

const beat = (el: HTMLElement, a: number, b: number) => {
  const fin = clamp((p - a) / 0.07), fout = b >= 1 ? 1 : clamp((b - p) / 0.07), o = Math.min(fin, fout);
  el.style.opacity = String(o); el.style.transform = `translateY(${(1 - fin) * 30 - (1 - fout) * 30}px)`;
  el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
};
const band = (a: number, b: number) => Math.min(clamp((p - a) / 0.06), b >= 1 ? 1 : clamp((b - p) / 0.06));
// label anchors (rig space) and when each is shown
const labAt = [V(-5.5, 2.3, 0.3), V(-5.5, -0.1, -0.6), V(-5.5, -2.4, 0.2), V(0, 1.55, 0), V(0, -1.45, 0.4), V(6.5, -1.9, 0)];
const labShow = [[0.18, 0.5], [0.18, 0.5], [0.18, 0.5], [0.2, 0.66], [0.3, 0.6], [2, 2]];

let visible = true;
new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(section);
const clock = new THREE.Clock();
const v = new THREE.Vector3();
const frame = () => {
  requestAnimationFrame(frame);
  if (!visible) return;
  const t = reduced ? 18 : clock.getElapsedTime();
  p += (target - p) * (lenis ? 0.18 : 0.1); if (target > 0.9) p = Math.max(p, target - 0.02); sx += (mx - sx) * 0.04; sy += (my - sy) * 0.04;
  uni.uTime.value = t;

  // at rest the loom sits right of the headline; it centres as the camera moves in
  const k0 = 1 - sstep(0, 0.35, p);
  rig.position.set(small ? 0 : 2.6 * k0, small ? 1.2 * k0 : 0, 0);
  const still = 1 - sstep(0.6, 0.8, p); // line up with the portal axis for the dive
  rig.rotation.set(sy * 0.08 * still, -0.18 * k0 + sx * 0.12 * still, 0.06 * k0);
  camAt(p); camera.position.copy(cPos); camera.lookAt(cAt);
  // the dive: field of view stretches and the camera banks a little, so it reads as speed
  const warp = sstep(0.74, 1, p);
  warpPass.uniforms.uWarp.value = warp * warp; warpPass.uniforms.uTime.value = t % 10;
  warpPass.enabled = warp > 0.001;
  const wantDpr = warp > 0.05 ? 1 : baseDpr;
  if (wantDpr !== curDpr) { curDpr = wantDpr; renderer.setPixelRatio(wantDpr); composer.setPixelRatio(wantDpr); size(); }
  camera.fov = 36 + warp * 44; camera.updateProjectionMatrix();
  camera.rotateZ(warp * 0.35 + Math.sin(t * 9) * 0.004 * warp);

  ring.rotation.x = t * 0.15; ticks.rotation.x = -t * 0.08;
  ring2.rotation.set(t * 0.21, Math.PI / 2 + 0.35, t * 0.1);
  ring3.rotation.set(-t * 0.13, Math.PI / 2 - 0.5, -t * 0.07);
  glow.material.opacity = 0.18 + Math.sin(t * 1.4) * 0.04 + kick * 0.08;
  portalUni.uTime.value = t; portalUni.uKick.value = kick; kick *= 0.94;
  waves.forEach((m, i) => {
    const ph = (t * 0.45 + i / waves.length) % 1;
    m.scale.setScalar(1 + ph * 1.6); m.position.x = ph * 0.25;
    (m.material as THREE.MeshBasicMaterial).opacity = 0.3 * Math.pow(1 - ph, 2);
  });
  // beads orbit; one at a time is approved: flash, turn cyan, fly out along the ribbon, then a new one arrives
  if (!reduced && t > nextYes) {
    const waiting = beads.filter((b) => b.state === 0);
    if (waiting.length) { const b = waiting[Math.floor(Math.random() * waiting.length)]; b.state = 1; b.t0 = t; }
    nextYes = t + 3.2;
  }
  beads.forEach((b, i) => {
    const orbit = b.a + t * 0.25;
    const ry = Math.cos(orbit) * 0.98, rz = Math.sin(orbit) * 0.98;
    if (b.state === 0) {
      b.m.position.set(0, ry, rz);
      const br = 0.75 + 0.25 * Math.sin(t * 3 + i * 2);
      b.mat.color.copy(amberC); b.halo.material.color.copy(amberC); b.halo.material.opacity = 0.4 * br; b.m.scale.setScalar(1);
    } else if (b.state === 1) {
      const e = t - b.t0;
      if (e < 0.5) { // the yes: a flash, colour turns
        const f = e / 0.5;
        b.mat.color.lerpColors(amberC, cyanC, f); b.halo.material.color.copy(b.mat.color);
        b.m.scale.setScalar(1 + Math.sin(f * Math.PI) * 1.2); b.halo.material.opacity = 0.6;
        b.m.position.set(0, ry, rz);
        if (e < 0.05) kick = 1;
      } else if (e < 2.6) { // out along the ribbon
        const f = (e - 0.5) / 2.1, k = f * f;
        b.m.position.set(k * 10, ry * (1 - k * 0.6), rz * (1 - k));
        b.m.scale.setScalar(1 + 0.3 * (1 - f)); b.halo.material.opacity = 1 - f;
      } else { b.state = 2; b.t0 = t; b.m.scale.setScalar(0); }
    } else { // a new decision arrives on the ring
      const f = Math.min(1, (t - b.t0) / 1.2);
      b.m.position.set(-1.2 * (1 - f), ry, rz); b.mat.color.copy(amberC); b.halo.material.color.copy(amberC);
      b.m.scale.setScalar(f); b.halo.material.opacity = 0.7 * f;
      if (f >= 1) b.state = 0;
    }
  });
  dust.rotation.y = t * 0.01; dust.position.y = Math.sin(t * 0.2) * 0.2;

  rig.updateMatrixWorld();
  const W = canvas.clientWidth, H = canvas.clientHeight;
  labAt.forEach((at, i) => {
    v.copy(at).applyMatrix4(rig.matrixWorld).project(camera);
    const o = v.z < 1 ? band(labShow[i][0], labShow[i][1]) : 0;
    labs[i].style.opacity = String(o);
    labs[i].style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px, ${(-v.y * 0.5 + 0.5) * H}px) translate(-50%, -50%)`;
  });

  beat(beats[0], -1, 0.18); beat(beats[1], 0.22, 0.5); beat(beats[2], 0.5, 0.72);
  // diving in: the portal flares, then its light becomes the page below
  const dive = clamp((p - 0.72) / 0.28);
  kick = Math.max(kick, dive * dive * 0.9);
  bloom.strength = (small ? 0.5 : 0.55) + dive * dive * 1.2;
  const pe = Math.max(p, target);
  flash.style.opacity = String(sstep(0.9, 0.98, pe));
  glowEl.style.opacity = String(sstep(0.86, 0.94, pe) * (1 - sstep(0.96, 1, pe))); // the light settles into plain page
  hint.style.opacity = String(1 - clamp(p / 0.05));
  composer.render();
};
// ---------- whoosh: synthesised, plays once per dive; browsers need a click or key first ----------
const sndBtn = section.querySelector<HTMLButtonElement>('.h3d-snd')!;
let soundOn = localStorage.getItem('fiblee-sound') !== 'off', actx: AudioContext | null = null, played = false;
const setBtn = () => { sndBtn.setAttribute('aria-pressed', String(soundOn)); sndBtn.querySelector('.lbl')!.textContent = soundOn ? 'Sound on' : 'Sound off'; };
setBtn();
const unlock = () => { if (!actx) actx = new AudioContext(); if (actx.state === 'suspended') actx.resume(); };
addEventListener('pointerdown', unlock, { once: true }); addEventListener('keydown', unlock, { once: true });
sndBtn.addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem('fiblee-sound', soundOn ? 'on' : 'off'); setBtn(); unlock(); });
const whoosh = () => {
  if (!soundOn || !actx || actx.state !== 'running') return;
  const a = actx, now = a.currentTime, dur = 2.2;
  const noise = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = noise;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(260, now); bp.frequency.exponentialRampToValueAtTime(2600, now + 1.3); bp.frequency.exponentialRampToValueAtTime(900, now + dur);
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.32, now + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  const pan = a.createStereoPanner(); pan.pan.setValueAtTime(-0.4, now); pan.pan.linearRampToValueAtTime(0.4, now + dur);
  src.connect(bp).connect(g).connect(pan).connect(a.destination);
  // a low swell underneath, then a soft bright tone as the light opens
  const sub = a.createOscillator(), sg = a.createGain(); sub.type = 'sine';
  sub.frequency.setValueAtTime(90, now); sub.frequency.exponentialRampToValueAtTime(42, now + dur);
  sg.gain.setValueAtTime(0.0001, now); sg.gain.exponentialRampToValueAtTime(0.25, now + 1); sg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  sub.connect(sg).connect(a.destination);
  const bell = a.createOscillator(), bg = a.createGain(); bell.type = 'triangle'; bell.frequency.value = 880;
  bg.gain.setValueAtTime(0.0001, now + 1.2); bg.gain.exponentialRampToValueAtTime(0.06, now + 1.3); bg.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
  bell.connect(bg).connect(a.destination);
  src.start(now); sub.start(now); bell.start(now); src.stop(now + dur); sub.stop(now + dur); bell.stop(now + 2.7);
};
addEventListener('scroll', () => {
  if (!played && target > 0.74) { played = true; whoosh(); }
  if (played && target < 0.6) played = false;
}, { passive: true });

// ---------- coming out: the next section arrives out of the light instead of sliding up ----------
const next = document.getElementById('live');
if (next && !reduced) {
  let offTop = 0, H = innerHeight, last = -2;
  const measure = () => {
    const prev = next.style.transform; next.style.transform = '';
    offTop = next.getBoundingClientRect().top + scrollY; H = innerHeight;
    next.style.transform = prev; last = -2;
  };
  const emerge = (y: number) => {
    const top = offTop - y, rest = H * 0.06, span = H * 0.75;
    const q = clamp((H - top) / span);
    if (q === last) return; last = q;
    if (q >= 1 || top <= rest) { next.style.transform = ''; next.style.opacity = ''; next.style.willChange = ''; return; }
    const e = q * q * (3 - 2 * q);
    const pinTop = H - span;
    const ty = (pinTop - top) * (1 - e);
    next.style.willChange = 'transform, opacity';
    next.style.transformOrigin = `50% ${(H * 0.5 - pinTop).toFixed(0)}px`;
    next.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${(0.86 + 0.14 * e).toFixed(4)})`;
    next.style.opacity = String(e.toFixed(3));
  };
  measure(); addEventListener('resize', () => { measure(); emerge(scrollY); });
  addEventListener('load', () => { measure(); emerge(scrollY); });
  if (lenis) lenis.on('scroll', (l: Lenis) => emerge(l.scroll));
  else addEventListener('scroll', () => emerge(scrollY), { passive: true });
  emerge(scrollY);
}

readScroll();
if (forced) p = +forced;
frame();
requestAnimationFrame(() => canvas.classList.add('on'));
