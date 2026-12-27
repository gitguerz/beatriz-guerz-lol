// Beatriz Unisex Salon — High-Visibility Two-Layer 3D Silk-Plum & Champagne Gaussian Splatter
// Luminous orchid-lilac, champagne-silk & velvet-berry Normal + AdditiveBlending splats
// reacting to scroll scenes, Hair Goal taps, service tabs, and Pause motion.
(() => {
  const canvas = document.getElementById('splat-canvas');
  if (!canvas) return;

  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = window.beatrizMotion ? window.beatrizMotion.isPaused() : prefersReduced;

  const SCENES = {
    hero:     { a: [0.85, 0.59, 1.00], b: [0.94, 0.79, 0.53], c: [0.98, 0.96, 1.00], speed: 0.26 },
    why:      { a: [0.76, 0.40, 0.94], b: [0.94, 0.79, 0.53], c: [0.96, 0.92, 0.99], speed: 0.22 },
    services: { a: [0.92, 0.44, 0.78], b: [0.95, 0.80, 0.54], c: [0.88, 0.68, 1.00], speed: 0.26 },
    inside:   { a: [0.94, 0.79, 0.53], b: [0.78, 0.48, 0.96], c: [0.98, 0.95, 0.99], speed: 0.23 },
    reviews:  { a: [0.85, 0.59, 1.00], b: [0.96, 0.82, 0.58], c: [0.99, 0.96, 1.00], speed: 0.21 },
    visit:    { a: [0.74, 0.36, 0.88], b: [0.94, 0.79, 0.53], c: [0.96, 0.92, 0.98], speed: 0.23 }
  };

  let target = { ...SCENES.hero };
  let curA = [...SCENES.hero.a];
  let curB = [...SCENES.hero.b];
  let curC = [...SCENES.hero.c];
  let burst = 0;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('beatriz:scene', (e) => {
    const s = SCENES[e.detail && e.detail.scene];
    if (s) {
      target = { ...s };
      burst = Math.min(1.2, burst + 0.42);
    }
  });

  window.addEventListener('beatriz:burst', (e) => {
    const p = e.detail && e.detail.palette;
    if (Array.isArray(p) && p.length === 3) {
      target = { ...target, a: p[0], b: p[1], c: p[2] };
      burst = 1.2;
    }
  });

  if (!isMobile) {
    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  function makeGaussianTexture(THREE) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.24, 'rgba(255,255,255,0.82)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.30)');
    g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  import('https://esm.sh/three@0.170.0').then((THREE) => {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 17;

    const tex = makeGaussianTexture(THREE);

    function buildLayer(count, size, opacity, blending, spreadZ) {
      const geom = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const seed = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.6 + Math.random() * 14.2;
        pos[i3]     = Math.cos(angle) * radius;
        pos[i3 + 1] = (Math.random() - 0.5) * 16;
        pos[i3 + 2] = (Math.random() - 0.5) * spreadZ;

        seed[i3]     = Math.random() * Math.PI * 2;
        seed[i3 + 1] = 0.26 + Math.random() * 0.70;
        seed[i3 + 2] = i % 3;

        col[i3]     = curA[0];
        col[i3 + 1] = curA[1];
        col[i3 + 2] = curA[2];
      }

      geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

      const mat = new THREE.PointsMaterial({
        size,
        map: tex,
        vertexColors: true,
        transparent: true,
        opacity,
        depthWrite: false,
        blending
      });

      const pts = new THREE.Points(geom, mat);
      pts.userData = { seed, basePos: Float32Array.from(pos), baseSize: size, count };
      scene.add(pts);
      return pts;
    }

    const baseLayer = buildLayer(isMobile ? 52 : 115, isMobile ? 5.6 : 7.2, 0.56, THREE.NormalBlending, 10);
    const glowLayer = buildLayer(isMobile ? 38 : 85,  isMobile ? 3.8 : 5.0, 0.68, THREE.AdditiveBlending, 14);
    const layers = [baseLayer, glowLayer];

    let rafId = 0;
    let t = 0;
    let last = performance.now();

    function applyColorsAndMotion(dt) {
      const lerp = Math.min(1, dt * 3.0);
      for (let k = 0; k < 3; k++) {
        curA[k] += (target.a[k] - curA[k]) * lerp;
        curB[k] += (target.b[k] - curB[k]) * lerp;
        curC[k] += (target.c[k] - curC[k]) * lerp;
      }
      burst = Math.max(0, burst - dt * 1.1);

      const speed = (target.speed || 0.24) + burst * 0.72;
      t += dt * speed;

      layers.forEach((pts, layerIdx) => {
        const pos = pts.geometry.attributes.position.array;
        const col = pts.geometry.attributes.color.array;
        const { seed, basePos, baseSize, count } = pts.userData;
        const amp = (layerIdx === 0 ? 1.15 : 1.65) + burst * 1.15;
        pts.material.size = baseSize * (1 + burst * (layerIdx === 0 ? 0.14 : 0.24));

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const phase = seed[i3] + t * seed[i3 + 1];
          pos[i3]     = basePos[i3] + Math.sin(phase) * amp;
          pos[i3 + 1] = basePos[i3 + 1] + Math.cos(phase * 0.85) * amp * 0.8;
          pos[i3 + 2] = basePos[i3 + 2] + Math.sin(phase * 0.6) * 0.8;

          const bucket = seed[i3 + 2];
          const src = bucket === 0 ? curA : bucket === 1 ? curB : curC;
          col[i3]     = src[0];
          col[i3 + 1] = src[1];
          col[i3 + 2] = src[2];
        }

        pts.geometry.attributes.position.needsUpdate = true;
        pts.geometry.attributes.color.needsUpdate = true;
        pts.rotation.z = t * (layerIdx === 0 ? 0.045 : -0.07);
      });

      if (!isMobile) {
        camera.position.x += (pointerX * 1.2 - camera.position.x) * 0.045;
        camera.position.y += (-pointerY * 0.8 - camera.position.y) * 0.045;
      }
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }

    function tick(now) {
      if (paused) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      applyColorsAndMotion(dt);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && !paused) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener('beatriz:motion', (e) => {
      paused = Boolean(e.detail && e.detail.paused);
      if (paused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!paused) {
        start();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !paused) {
        start();
      }
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.render(scene, camera);
    }, { passive: true });

    applyColorsAndMotion(0.016);
    if (!paused) start();
  }).catch(() => {});
})();
