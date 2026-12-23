(() => {
  const stage  = document.getElementById('vertanStage');
  const canvas = document.getElementById('vertanCanvas');
  if (!stage || !canvas || typeof THREE === 'undefined') return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    stage.classList.add('no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  /* ---------- Lights ---------- */
  scene.add(new THREE.HemisphereLight(0xdfe9f5, 0x1a2029, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(6, 9, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb4d6, 0.7);
  rim.position.set(-8, 2, -6);
  scene.add(rim);

  /* ---------- Materials ---------- */
  const steel = new THREE.MeshStandardMaterial({
    color: 0xaeb6bf, metalness: 0.45, roughness: 0.4,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
  });
  const flightMat = steel.clone();
  flightMat.flatShading = true;
  flightMat.side = THREE.DoubleSide;
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x8fa6bb });

  /* ---------- Screw press shaft (1 unit = 100 mm) ---------- */
  const L = 11.8;                                  // 1180 mm
  const profile = [                                // [radius, position along axis]
    [0, -L / 2], [0.70, -L / 2], [0.70, -4.9], [0.925, -4.9],
    [1.075, 4.9], [0.70, 4.9], [0.70, L / 2], [0, L / 2]
  ].map(([r, y]) => new THREE.Vector2(r, y));

  const shaftGeo = new THREE.LatheGeometry(profile, 72);
  shaftGeo.rotateZ(-Math.PI / 2);                  // axis along X

  function makeFlight({ x0, x1, pitch, rootA, rootB, outer, half }) {
    const turns = (x1 - x0) / pitch;
    const steps = Math.ceil(turns * 72);
    const pos = [], idx = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2;
      const xc = x0 + t * (x1 - x0);
      const root = rootA + (rootB - rootA) * t - 0.03;
      [[root, -half], [outer, -half], [outer, half], [root, half]].forEach(([r, dx]) => {
        pos.push(xc + dx, r * Math.cos(a), r * Math.sin(a));
      });
    }
    for (let i = 0; i < steps; i++) {
      for (let k = 0; k < 4; k++) {
        const a = 4 * i + k, b = 4 * i + (k + 1) % 4;
        const c = 4 * (i + 1) + (k + 1) % 4, d = 4 * (i + 1) + k;
        idx.push(a, b, c, a, c, d);
      }
    }
    const last = 4 * steps;
    idx.push(0, 1, 2, 0, 2, 3, last, last + 1, last + 2, last, last + 2, last + 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const flightGeo = makeFlight({
    x0: -4.9, x1: 4.9, pitch: 1.6,                 // P = 160 mm
    rootA: 0.925, rootB: 1.075, outer: 1.7, half: 0.09
  });

  const shaftMesh  = new THREE.Mesh(shaftGeo, steel);
  const flightMesh = new THREE.Mesh(flightGeo, flightMat);
  const shaftEdges  = new THREE.LineSegments(new THREE.EdgesGeometry(shaftGeo, 30), edgeMat);
  const flightEdges = new THREE.LineSegments(new THREE.EdgesGeometry(flightGeo, 30), edgeMat);

  const spin = new THREE.Group();                  // spins around its own axis (X)
  spin.add(shaftMesh, flightMesh, shaftEdges, flightEdges);

  /* Length dimension line with end ticks */
  const dimY = -2.45;
  const dimGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-L / 2, dimY, 0), new THREE.Vector3(L / 2, dimY, 0),
    new THREE.Vector3(-L / 2, dimY + 0.18, 0), new THREE.Vector3(-L / 2, dimY - 0.18, 0),
    new THREE.Vector3(L / 2, dimY + 0.18, 0), new THREE.Vector3(L / 2, dimY - 0.18, 0),
    new THREE.Vector3(3.5, 1.9, 0), new THREE.Vector3(3.5, 2.28, 0)
  ]);
  const dimLine = new THREE.LineSegments(dimGeo, new THREE.LineBasicMaterial({ color: 0x9cc3e8 }));

  const pivot = new THREE.Group();                 // user-controlled view rotation
  pivot.rotation.order = 'YXZ';
  pivot.add(spin, dimLine);
  scene.add(pivot);

  /* ---------- Dimension labels ---------- */
  const labels = [
    { el: document.getElementById('dimLength'), at: new THREE.Vector3(0, dimY - 0.35, 0) },
    { el: document.getElementById('dimDia'),    at: new THREE.Vector3(3.5, 2.5, 0) }
  ];
  const tmp = new THREE.Vector3();
  function placeLabels(w, h) {
    labels.forEach(({ el, at }) => {
      if (!el) return;
      tmp.copy(at);
      pivot.localToWorld(tmp);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });
  }

  /* ---------- Interaction ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const view = { yaw: -0.55, pitch: 0.28, vyaw: 0, dragging: false, x: 0, y: 0 };

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    view.dragging = true; view.x = e.clientX; view.y = e.clientY; view.vyaw = 0;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!view.dragging) return;
    const dx = e.clientX - view.x, dy = e.clientY - view.y;
    view.x = e.clientX; view.y = e.clientY;
    view.yaw += dx * 0.008;
    view.pitch = Math.max(-0.8, Math.min(0.8, view.pitch + dy * 0.006));
    view.vyaw = dx * 0.008 * 60;
  });
  const endDrag = () => { view.dragging = false; };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  view.yaw -= 0.1;
    if (e.key === 'ArrowRight') view.yaw += 0.1;
    if (e.key === 'ArrowUp')    view.pitch = Math.max(-0.8, view.pitch - 0.1);
    if (e.key === 'ArrowDown')  view.pitch = Math.min(0.8, view.pitch + 0.1);
    if (!running) draw();
  });

  const toggle = document.getElementById('stageToggle');
  toggle.addEventListener('click', () => {
    const edgesOnly = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', edgesOnly);
    toggle.textContent = edgesOnly ? 'Solid' : 'Edges only';
    shaftMesh.visible = flightMesh.visible = !edgesOnly;
    if (!running) draw();
  });

  /* ---------- Render loop ---------- */
  let width = 1, height = 1, running = false, last = performance.now();

  function draw() {
    pivot.rotation.set(view.pitch, view.yaw, 0);
    renderer.render(scene, camera);
    placeLabels(width, height);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!view.dragging) {
      view.yaw += view.vyaw * dt;
      view.vyaw *= Math.pow(0.05, dt);             // inertia fades out
    }
    if (!reduce) spin.rotation.x += 0.5 * dt;      // shaft turns on its axis
    draw();
    requestAnimationFrame(frame);
  }

  function resize() {
    width = stage.clientWidth; height = stage.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0, 17 * Math.max(1, 1.25 / camera.aspect));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    if (!running) draw();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  /* Only animate while the section is on screen */
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) {
      running = true; last = performance.now(); requestAnimationFrame(frame);
    } else if (!entry.isIntersecting) {
      running = false;
    }
  }).observe(stage);
})();
