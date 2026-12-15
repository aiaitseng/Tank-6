import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const _vec3 = new THREE.Vector3();
const _projVec = new THREE.Vector3();

function detectSoftwareWebGL() {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function getTankVisualArchetype(tank) {
  const id = tank.id || '';
  const country = tank.countryId || '';
  const isCast = id === 'm60a3-patton' || id === 'cm11-brave-tiger' || id === 't72b3m' || id === 'pt91-twardy';
  const isWedge =
    id === 'leopard-2a7v' ||
    id === 'strv-122' ||
    id === 'ztz-99a' ||
    id === 'k2-black-panther' ||
    id === 'type-10' ||
    id === 'merkava-mk4m';
  const isUnmanned = id === 't14-armata';
  const isFrontEngine = id === 'merkava-mk4m';
  const hasEraBlocks =
    country === 'russia' ||
    country === 'ukraine' ||
    country === 'poland' ||
    id === 'ztz-99a' ||
    id === 'ztq-15' ||
    id === 'arjun-mk1a' ||
    id === 'altay-t1';

  let baseColor = 0x4f5a44; // NATO / Ordnance Olive
  if (id === 'm1a2-sepv3' || id === 'm1a2t-abrams' || id === 'merkava-mk4m') baseColor = 0x7b7158;
  if (id === 'arjun-mk1a' || id === 'altay-t1') baseColor = 0x8a7957;
  if (country === 'russia' || country === 'ukraine') baseColor = 0x43513a;
  if (id === 'kf51-panther' || id === 't14-armata') baseColor = 0x4a4f49;
  if (id === 'strv-122' || id === 'type-10') baseColor = 0x3f4e3c;

  const lengthScale = Math.max(0.84, Math.min(1.16, (tank.lengthM || 9.8) / 9.8));
  const widthScale = Math.max(0.88, Math.min(1.14, (tank.widthM || 3.6) / 3.6));
  const barrelLen =
    tank.caliberMm >= 130 ? 3.55 : tank.mainGun?.includes('55') || tank.mainGun?.includes('52') ? 3.25 : 2.85;

  return {
    isCast,
    isWedge,
    isUnmanned,
    isFrontEngine,
    hasEraBlocks,
    baseColor,
    lengthScale,
    widthScale,
    barrelLen
  };
}

function createProceduralArmorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle rolled steel micro-grain + panel seam lines
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 232 + Math.floor(Math.random() * 22);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(4, 4, 248, 248);
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function buildHullMesh(arch, armorMat) {
  const shape = new THREE.Shape();
  // Side profile of tank hull (facing +X)
  shape.moveTo(-2.35, 0.25);
  shape.lineTo(2.15, 0.25);
  shape.lineTo(2.45, 0.58); // Lower glacis slope
  shape.lineTo(1.75, 0.92); // Upper glacis slope
  shape.lineTo(-2.25, 0.92);
  shape.lineTo(-2.42, 0.65);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.82 * arch.widthScale,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2
  });
  geo.center();
  // Extrude is along Z, profile is X/Y; keep +X forward
  const mesh = new THREE.Mesh(geo, armorMat);
  mesh.scale.x = arch.lengthScale;
  mesh.position.y = 0.66;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildTurretMesh(arch, armorMat) {
  if (arch.isCast) {
    const geo = new THREE.SphereGeometry(0.95, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const mesh = new THREE.Mesh(geo, armorMat);
    mesh.scale.set(1.25, 0.68, 0.92);
    mesh.position.set(0.05, 1.02, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  const shape = new THREE.Shape();
  if (arch.isUnmanned) {
    shape.moveTo(-1.15, 0);
    shape.lineTo(0.95, 0);
    shape.lineTo(1.18, 0.22);
    shape.lineTo(0.65, 0.50);
    shape.lineTo(-1.05, 0.48);
    shape.closePath();
  } else if (arch.isWedge) {
    // Modern angled wedge front + long bustle rear
    shape.moveTo(-1.45, 0);
    shape.lineTo(0.95, 0);
    shape.lineTo(1.38, 0.26); // Wedge tip
    shape.lineTo(0.75, 0.56);
    shape.lineTo(-1.38, 0.54);
    shape.closePath();
  } else {
    // Classic angular composite box turret
    shape.moveTo(-1.45, 0);
    shape.lineTo(1.05, 0);
    shape.lineTo(1.18, 0.48);
    shape.lineTo(-1.38, 0.54);
    shape.closePath();
  }

  const turretDepth = arch.isUnmanned ? 0.95 : 1.48 * arch.widthScale;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: turretDepth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, armorMat);
  mesh.position.set(-0.08, 1.32, 0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createTank3DViewer(containerEl, tank, onPartSelect) {
  if (!containerEl) return null;

  const isSoftwareGl = detectSoftwareWebGL();
  const isDark = document.documentElement.classList.contains('dark');
  const bgHex = isDark ? 0x161916 : 0xebe7dc;

  const width = containerEl.clientWidth || 640;
  const height = containerEl.clientHeight || 420;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.FogExp2(bgHex, 0.042);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();
  roomEnv.dispose();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
  camera.position.set(5.4, 3.0, 5.2);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.25, 0.95, 0);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.2;
  controls.maxDistance = 12.5;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.1;

  // 3-Point Warm/Cool Studio Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xdbe8ff, 0x4a4538, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
  keyLight.position.set(6, 9, 5);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa4c6e8, 0.9);
  rimLight.position.set(-6, 4, -5);
  scene.add(rimLight);

  // Ground Plane & Engineering Grid + Soft Contact Grounding
  const groundMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x1d201d : 0xe2ddd0,
    roughness: 0.92,
    metalness: 0.04
  });
  const groundPlane = new THREE.Mesh(new THREE.CircleGeometry(18, 48), groundMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);

  const gridHelper = new THREE.GridHelper(18, 24, isDark ? 0x3b423a : 0xc0b9a7, isDark ? 0x262b25 : 0xd3cdbe);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);

  const contactTexCanvas = document.createElement('canvas');
  contactTexCanvas.width = 128;
  contactTexCanvas.height = 128;
  const cCtx = contactTexCanvas.getContext('2d');
  const grad = cCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.48)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, 128, 128);
  const contactTex = new THREE.CanvasTexture(contactTexCanvas);
  contactTex.colorSpace = THREE.SRGBColorSpace;
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 3.6),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.72 })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  scene.add(contactShadow);

  // Build Tank Group
  const arch = getTankVisualArchetype(tank);
  const armorTex = createProceduralArmorTexture();
  armorTex.anisotropy = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1;

  const hullArmorMat = new THREE.MeshStandardMaterial({
    color: arch.baseColor,
    map: armorTex,
    roughness: 0.72,
    metalness: 0.24
  });
  const turretArmorMat = new THREE.MeshStandardMaterial({
    color: arch.baseColor,
    map: armorTex,
    roughness: 0.68,
    metalness: 0.28
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x333633,
    roughness: 0.34,
    metalness: 0.84
  });
  const rubberTrackMat = new THREE.MeshStandardMaterial({
    color: 0x222320,
    roughness: 0.88,
    metalness: 0.16
  });
  const opticGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x2e6d5e,
    roughness: 0.1,
    metalness: 0.15,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.85
  });

  // Internal Cutaway Components (Engine, Ammo Rack, Composite Core)
  const engineCoreMat = new THREE.MeshStandardMaterial({
    color: 0xc26c2d,
    roughness: 0.38,
    metalness: 0.72
  });
  const ammoCoreMat = new THREE.MeshStandardMaterial({
    color: 0xb08b36,
    roughness: 0.32,
    metalness: 0.78
  });
  const compositeCoreMat = new THREE.MeshStandardMaterial({
    color: 0x3f7854,
    roughness: 0.45,
    metalness: 0.42
  });

  const tankRoot = new THREE.Group();
  scene.add(tankRoot);

  // 1. Hull Group
  const hullGroup = new THREE.Group();
  const hullMesh = buildHullMesh(arch, hullArmorMat);
  hullGroup.add(hullMesh);

  // Rear / Front Engine Deck Louvers
  const deckGeo = new THREE.BoxGeometry(1.15, 0.08, 1.38 * arch.widthScale);
  const deckMesh = new THREE.Mesh(deckGeo, steelMat);
  deckMesh.position.set(arch.isFrontEngine ? 1.05 : -1.45, 1.06, 0);
  hullGroup.add(deckMesh);

  // Internal Engine Powerpack (visible in X-Ray mode)
  const engineBlock = new THREE.Group();
  const engBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.46, 0.96), engineCoreMat);
  const engTurbo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 16), steelMat);
  engTurbo.rotation.z = Math.PI / 2;
  engTurbo.position.set(0, 0.24, 0.24);
  engineBlock.add(engBody, engTurbo);
  engineBlock.position.set(arch.isFrontEngine ? 1.15 : -1.42, 0.65, 0);
  hullGroup.add(engineBlock);

  // Internal Composite Front Insert (visible in X-Ray mode)
  const glacisComposite = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.46, 1.54 * arch.widthScale),
    compositeCoreMat
  );
  glacisComposite.rotation.z = -0.45;
  glacisComposite.position.set(1.88 * arch.lengthScale, 0.68, 0);
  hullGroup.add(glacisComposite);

  // Optional ERA / Composite Skirts
  const sideSkirtsGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(4.45 * arch.lengthScale, 0.46, 0.08),
      hullArmorMat
    );
    skirt.position.set(0, 0.56, side * (1.06 * arch.widthScale));
    skirt.castShadow = true;
    sideSkirtsGroup.add(skirt);

    if (arch.hasEraBlocks) {
      for (let i = 0; i < 6; i++) {
        const era = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.06), hullArmorMat);
        era.position.set(-1.3 + i * 0.55, 0.60, side * (1.12 * arch.widthScale));
        sideSkirtsGroup.add(era);
      }
    }
  }
  hullGroup.add(sideSkirtsGroup);
  tankRoot.add(hullGroup);

  // 2. Tracks & Instanced Road Wheels
  const tracksGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const trackBox = new THREE.Mesh(
      new THREE.BoxGeometry(4.55 * arch.lengthScale, 0.52, 0.46),
      rubberTrackMat
    );
    trackBox.position.set(0, 0.29, side * (0.88 * arch.widthScale));
    trackBox.castShadow = true;
    tracksGroup.add(trackBox);
  }
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 18);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelCount = 14;
  const roadWheels = new THREE.InstancedMesh(wheelGeo, steelMat, wheelCount);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      dummy.position.set(-1.75 + i * 0.58, 0.26, side * (0.88 * arch.widthScale));
      dummy.updateMatrix();
      roadWheels.setMatrixAt(idx++, dummy.matrix);
    }
  }
  roadWheels.instanceMatrix.needsUpdate = true;
  roadWheels.computeBoundingSphere();
  tracksGroup.add(roadWheels);
  tankRoot.add(tracksGroup);

  // 3. Turret Group (Explodes upward cleanly in Exploded Mode)
  const turretGroup = new THREE.Group();
  const turretMesh = buildTurretMesh(arch, turretArmorMat);
  turretGroup.add(turretMesh);

  // Internal Turret Composite Cheek & Ammo Stowage
  const turretComposite = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.38, 1.24 * arch.widthScale),
    compositeCoreMat
  );
  turretComposite.position.set(0.86, 1.32, 0);
  turretGroup.add(turretComposite);

  const ammoRackGroup = new THREE.Group();
  if (!tank.autoloader || !arch.isCast) {
    // Rear bustle ammo rack (Western / JP / KR / KF51)
    for (let r = 0; r < 6; r++) {
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 10), ammoCoreMat);
      shell.rotation.z = Math.PI / 2;
      shell.position.set(-1.02, 1.30 + (r % 2) * 0.14, -0.35 + Math.floor(r / 2) * 0.35);
      ammoRackGroup.add(shell);
    }
  } else {
    // Hull carousel autoloader ring (Russian / Chinese / Ukrainian / Polish)
    for (let r = 0; r < 10; r++) {
      const angle = (r / 10) * Math.PI * 2;
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 10), ammoCoreMat);
      shell.rotation.z = Math.PI / 2;
      shell.rotation.y = angle;
      shell.position.set(Math.cos(angle) * 0.52, 0.62, Math.sin(angle) * 0.52);
      ammoRackGroup.add(shell);
    }
  }
  turretGroup.add(ammoRackGroup);

  // 4. Main Gun Group (Explodes forward slightly)
  const gunGroup = new THREE.Group();
  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.44), steelMat);
  mantlet.position.set(1.18, 1.32, 0);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.088, arch.barrelLen, 18),
    steelMat
  );
  barrel.rotation.z = -Math.PI / 2;
  barrel.position.set(1.2 + arch.barrelLen / 2, 1.32, 0);
  barrel.castShadow = true;

  const boreEvacuator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.48, 18),
    turretArmorMat
  );
  boreEvacuator.rotation.z = -Math.PI / 2;
  boreEvacuator.position.set(1.2 + arch.barrelLen * 0.42, 1.32, 0);

  gunGroup.add(mantlet, barrel, boreEvacuator);
  turretGroup.add(gunGroup);

  // 5. Optics / CITV / RWS Cupola
  const opticsGroup = new THREE.Group();
  const citvBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.28), turretArmorMat);
  citvBody.position.set(0.18, 1.72, -0.36);
  const citvLens = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.18), opticGlassMat);
  citvLens.position.set(0.32, 1.73, -0.36);

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.14, 16), steelMat);
  cupola.position.set(-0.22, 1.66, 0.34);

  const rwsMg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.72, 10), steelMat);
  rwsMg.rotation.z = -Math.PI / 2;
  rwsMg.position.set(0.08, 1.84, 0.34);

  opticsGroup.add(citvBody, citvLens, cupola, rwsMg);
  turretGroup.add(opticsGroup);

  tankRoot.add(turretGroup);

  // Part Callouts Metadata & Invisible Raycast Targets / 3D Anchors
  const parts = [
    {
      id: 'gun',
      code: '01',
      label: '主砲與砲盾系統',
      detail: `${tank.mainGun}（備彈 ${tank.ammoCount} 發）`,
      anchor: new THREE.Vector3(1.2 + arch.barrelLen * 0.55, 1.38, 0),
      cameraFocus: new THREE.Vector3(3.8, 2.1, 3.6),
      mesh: gunGroup
    },
    {
      id: 'turret',
      code: '02',
      label: '砲塔複合裝甲',
      detail: tank.armorType,
      anchor: new THREE.Vector3(0.62, 1.48, 0.52),
      cameraFocus: new THREE.Vector3(4.2, 2.6, 3.8),
      mesh: turretMesh
    },
    {
      id: 'optics',
      code: '03',
      label: '獵殲光電與武器站',
      detail: tank.fcs,
      anchor: new THREE.Vector3(0.15, 1.92, -0.25),
      cameraFocus: new THREE.Vector3(3.2, 3.1, -3.4),
      mesh: opticsGroup
    },
    {
      id: 'engine',
      code: '04',
      label: arch.isFrontEngine ? '前置動力艙配置' : '後置動力動力包',
      detail: `${tank.engine}（${tank.horsepower} 匹馬力 / ${tank.powerToWeight} hp/t）`,
      anchor: new THREE.Vector3(arch.isFrontEngine ? 1.18 : -1.45, 0.88, 0.25),
      cameraFocus: arch.isFrontEngine ? new THREE.Vector3(4.5, 2.3, 3.4) : new THREE.Vector3(-4.6, 2.6, 3.6),
      mesh: engineBlock
    },
    {
      id: 'ammo',
      code: '05',
      label: tank.autoloader ? '自動裝彈彈藥艙' : '尾艙隔離彈藥庫',
      detail: `${tank.autoloaderLabel} · 備彈 ${tank.ammoCount} 發`,
      anchor: tank.autoloader && arch.isCast ? new THREE.Vector3(0, 0.72, 0) : new THREE.Vector3(-1.05, 1.38, 0),
      cameraFocus: new THREE.Vector3(-4.2, 2.5, -3.5),
      mesh: ammoRackGroup
    },
    {
      id: 'tracks',
      code: '06',
      label: '懸吊與履帶側裙',
      detail: `全重 ${tank.weightTons.toFixed(1)} 噸 · 公路極速 ${tank.maxSpeedKmh} km/h · 航程 ${tank.rangeKm} km`,
      anchor: new THREE.Vector3(0.25, 0.45, 1.12 * arch.widthScale),
      cameraFocus: new THREE.Vector3(3.4, 1.4, 4.6),
      mesh: sideSkirtsGroup
    }
  ];

  // Mode State & Smooth Damping
  let viewMode = 'exterior'; // 'exterior' | 'xray' | 'exploded'
  let autoRotate = true;
  let activePartId = null;
  let cameraTargetGoal = null;
  let explodeProgress = 0;
  let xrayProgress = 0;

  // Create Annotated HTML Callout Pins Overlay
  const pinsLayer = document.createElement('div');
  pinsLayer.className = 'tank3d-pins-layer';
  containerEl.appendChild(pinsLayer);

  const pinElements = {};
  for (const part of parts) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tank3d-pin';
    btn.setAttribute('aria-label', `${part.code} ${part.label}`);
    btn.innerHTML = `<span class="tank3d-pin-code">${part.code}</span><span class="tank3d-pin-label">${part.label}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectPart(part.id);
    });
    pinsLayer.appendChild(btn);
    pinElements[part.id] = btn;
  }

  function updatePinPositions() {
    const w = containerEl.clientWidth || width;
    const h = containerEl.clientHeight || height;
    for (const part of parts) {
      const btn = pinElements[part.id];
      if (!btn) continue;
      _projVec.copy(part.anchor);
      if (part.id === 'turret' || part.id === 'optics' || (part.id === 'ammo' && (!tank.autoloader || !arch.isCast))) {
        _projVec.y += explodeProgress * 0.72;
      } else if (part.id === 'gun') {
        _projVec.y += explodeProgress * 0.72;
        _projVec.x += explodeProgress * 0.55;
      }
      _projVec.project(camera);

      const visible = _projVec.z < 1 && _projVec.z > -1;
      if (!visible) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }
      const x = (_projVec.x * 0.5 + 0.5) * w;
      const y = (-_projVec.y * 0.5 + 0.5) * h;
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    }
  }

  function selectPart(partId) {
    activePartId = partId;
    const part = parts.find((p) => p.id === partId) || null;

    Object.entries(pinElements).forEach(([id, el]) => {
      el.classList.toggle('is-active', id === partId);
    });

    if (part) {
      autoRotate = false;
      controls.autoRotate = false;
      cameraTargetGoal = part.cameraFocus.clone();
      if (typeof onPartSelect === 'function') {
        onPartSelect(part);
      }
    }
    requestRender();
  }

  // Cancel scripted camera fly-to immediately if user touches OrbitControls
  controls.addEventListener('start', () => {
    cameraTargetGoal = null;
  });

  // Coalesced Render-on-Demand + Software-WebGL Paced Loop
  let frameId = 0;
  let disposed = false;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();

  function afterDraw(cb) {
    try {
      const gl = renderer.getContext();
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } catch {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame((now) => {
      if (disposed) return;
      renderDirty = false;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetExplode = viewMode === 'exploded' ? 1 : 0;
      const targetXray = viewMode === 'xray' ? 1 : 0;
      explodeProgress = THREE.MathUtils.damp(explodeProgress, targetExplode, 6.5, dt);
      xrayProgress = THREE.MathUtils.damp(xrayProgress, targetXray, 7.5, dt);

      // Apply exploded offsets smoothly
      turretGroup.position.y = explodeProgress * 0.72;
      gunGroup.position.x = explodeProgress * 0.55;
      sideSkirtsGroup.children.forEach((child, idx) => {
        const sign = child.position.z >= 0 ? 1 : -1;
        child.position.z =
          sign * (1.06 * arch.widthScale + (idx >= 2 ? 0.06 : 0) + explodeProgress * 0.48);
      });

      // Apply X-ray transparency smoothly
      const hullAlpha = 1 - xrayProgress * 0.72;
      hullArmorMat.transparent = xrayProgress > 0.02;
      hullArmorMat.opacity = hullAlpha;
      hullArmorMat.depthWrite = xrayProgress < 0.05;

      turretArmorMat.transparent = xrayProgress > 0.02;
      turretArmorMat.opacity = hullAlpha;
      turretArmorMat.depthWrite = xrayProgress < 0.05;

      // Smooth camera preset focus
      if (cameraTargetGoal) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraTargetGoal.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraTargetGoal.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraTargetGoal.z, 5.5, dt);
        if (camera.position.distanceTo(cameraTargetGoal) < 0.04) {
          cameraTargetGoal = null;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotate;
      controls.update();
      renderer.render(scene, camera);
      updatePinPositions();

      const stillSettling =
        Math.abs(explodeProgress - targetExplode) > 0.004 ||
        Math.abs(xrayProgress - targetXray) > 0.004 ||
        Boolean(cameraTargetGoal) ||
        (!isSoftwareGl && autoRotate);

      const done = () => {
        renderBusy = false;
        if (renderDirty || stillSettling) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    });
  }

  controls.addEventListener('change', requestRender);

  function handleResize() {
    if (disposed) return;
    const w = containerEl.clientWidth || 640;
    const h = containerEl.clientHeight || 420;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  }
  window.addEventListener('resize', handleResize);

  // Initial pre-warm & render
  if (!isSoftwareGl && typeof renderer.compile === 'function') {
    renderer.compile(scene, camera);
  }
  requestRender();

  return {
    parts,
    setMode(mode) {
      viewMode = mode;
      requestRender();
    },
    setAutoRotate(enabled) {
      autoRotate = Boolean(enabled);
      controls.autoRotate = !isSoftwareGl && autoRotate;
      requestRender();
    },
    resetCamera() {
      activePartId = null;
      Object.values(pinElements).forEach((el) => el.classList.remove('is-active'));
      cameraTargetGoal = new THREE.Vector3(5.4, 3.0, 5.2);
      requestRender();
    },
    selectPart,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      armorTex.dispose();
      contactTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    }
  };
}
