import {
  Scene, PerspectiveCamera, WebGLRenderer, InstancedMesh, BoxGeometry,
  MeshStandardMaterial, Object3D, Color, DirectionalLight, AmbientLight,
  PointLight, CatmullRomCurve3, Vector3, Fog, SphereGeometry, Mesh,
  MeshBasicMaterial, Group,
} from 'three';

// A routed pipeline: rails made of instanced bars follow three braided
// curves; small lit "units" of work travel along them. One object, one idea.

const RAILS = 3;
const SEGMENTS = 140;
const UNITS_PER_RAIL = 9;

export function mountHero(canvas: HTMLCanvasElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new Scene();
  scene.fog = new Fog(0x0a0f1e, 9, 20);

  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.6, 11);

  scene.add(new AmbientLight(0x6f7ca3, 0.55));
  const key = new DirectionalLight(0xf2efe8, 1.6);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new PointLight(0x2f5bff, 40, 18);
  rim.position.set(-5, -2, 2);
  scene.add(rim);

  const group = new Group();
  group.rotation.set(0.28, -0.35, 0.06);
  scene.add(group);

  // Three braided curves across the right side of the viewport.
  const curves: CatmullRomCurve3[] = [];
  for (let r = 0; r < RAILS; r++) {
    const off = (r - 1) * 0.7;
    const pts: Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const x = -7 + t * 14;
      const y = Math.sin(t * Math.PI * 1.6 + r * 1.1) * 1.4 + off * 0.6;
      const z = Math.cos(t * Math.PI * 1.2 + r * 0.8) * 1.2 + off;
      pts.push(new Vector3(x, y, z));
    }
    curves.push(new CatmullRomCurve3(pts, false, 'catmullrom', 0.6));
  }

  // Rails: short bars laid end to end along each curve.
  const barGeo = new BoxGeometry(0.19, 0.055, 0.055);
  const barMat = new MeshStandardMaterial({ color: 0x9aa3bd, metalness: 0.75, roughness: 0.32 });
  const rails = new InstancedMesh(barGeo, barMat, RAILS * SEGMENTS);
  const dummy = new Object3D();
  const tint = new Color();
  let idx = 0;
  for (let r = 0; r < RAILS; r++) {
    for (let s = 0; s < SEGMENTS; s++) {
      const t = s / SEGMENTS;
      const p = curves[r].getPointAt(t);
      const tan = curves[r].getTangentAt(t);
      dummy.position.copy(p);
      dummy.lookAt(p.clone().add(tan));
      dummy.rotateY(Math.PI / 2);
      dummy.updateMatrix();
      rails.setMatrixAt(idx, dummy.matrix);
      // Subtle gradient: bone at the ends, graphite mid-way.
      tint.set(0x8d96b0).lerp(new Color(0xd9d4ca), Math.abs(t - 0.5) * 1.6);
      rails.setColorAt(idx, tint);
      idx++;
    }
  }
  rails.instanceMatrix.needsUpdate = true;
  if (rails.instanceColor) rails.instanceColor.needsUpdate = true;
  group.add(rails);

  // Units: small glowing cubes that travel the rails.
  const unitGeo = new BoxGeometry(0.17, 0.17, 0.17);
  const unitMat = new MeshStandardMaterial({ color: 0x2f5bff, emissive: 0x2f5bff, emissiveIntensity: 1.4, roughness: 0.4 });
  const units = new InstancedMesh(unitGeo, unitMat, RAILS * UNITS_PER_RAIL);
  group.add(units);

  // One copper "hand-off" node where the rails pass closest.
  const node = new Mesh(new SphereGeometry(0.22, 24, 24), new MeshBasicMaterial({ color: 0xc8905a }));
  node.position.copy(curves[1].getPointAt(0.52));
  group.add(node);

  // Pointer parallax (desktop only, cheap).
  let targetX = 0, targetY = 0, px = 0, py = 0;
  const onMove = (e: PointerEvent) => {
    targetX = (e.clientX / innerWidth - 0.5) * 0.35;
    targetY = (e.clientY / innerHeight - 0.5) * 0.2;
  };
  if (!reduced && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', onMove, { passive: true });

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Push the object right on wide screens so it sits beside the headline.
    group.position.x = w > 900 ? 2.2 : 0;
    group.position.y = w > 900 ? 0 : 1.4;
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(canvas);

  let raf = 0;
  const start = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = (now - start) / 1000;

    let i = 0;
    for (let r = 0; r < RAILS; r++) {
      for (let u = 0; u < UNITS_PER_RAIL; u++) {
        const phase = ((t * 0.07 * (1 + r * 0.15)) + u / UNITS_PER_RAIL) % 1;
        const p = curves[r].getPointAt(phase);
        dummy.position.copy(p);
        dummy.rotation.set(t * 0.8 + u, t * 0.6, 0);
        const s = 0.8 + 0.25 * Math.sin(t * 3 + u * 2 + r);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        units.setMatrixAt(i++, dummy.matrix);
      }
    }
    units.instanceMatrix.needsUpdate = true;

    group.rotation.y = -0.35 + Math.sin(t * 0.18) * 0.08;
    px += (targetX - px) * 0.05; py += (targetY - py) * 0.05;
    camera.position.x = px * 2; camera.position.y = 0.6 - py * 2;
    camera.lookAt(group.position.x * 0.6, 0, 0);

    renderer.render(scene, camera);
  };

  if (reduced) { renderer.render(scene, camera); }
  else { raf = requestAnimationFrame(frame); }

  return () => { cancelAnimationFrame(raf); renderer.dispose(); };
}
