import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// ── Renderer ──
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ── Scene ──
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a3328); // jungle green fallback
scene.fog = new THREE.FogExp2(0x1a3328, 0.022); // deep jungle fog

// ── Camera ──
const BASE_FOV = 65;
const camera = new THREE.PerspectiveCamera(
  BASE_FOV,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);
camera.position.set(0, 5, 9);
camera.lookAt(0, 0, -12);

// ── Jungle Skybox (HDR) ──
const rgbeLoader = new RGBELoader();
rgbeLoader.load(
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/rainforest_trail_4k.hdr',
  (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = texture;
    scene.environment = texture;
  },
  undefined,
  (err) => {
    console.warn('HDR skybox failed to load, using fallback color', err);
  },
);

// ── Lights ──
const ambientLight = new THREE.AmbientLight(0x405040, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffeedd, 0.8);
directionalLight.position.set(15, 25, 10);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
const d = 30;
directionalLight.shadow.camera.left = -d;
directionalLight.shadow.camera.right = d;
directionalLight.shadow.camera.top = d;
directionalLight.shadow.camera.bottom = -d;
directionalLight.shadow.camera.near = 1;
directionalLight.shadow.camera.far = 60;
scene.add(directionalLight);

const fillLight = new THREE.DirectionalLight(0x77dd88, 0.25);
fillLight.position.set(-10, 5, -10);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0x88aaff, 0.2);
rimLight.position.set(0, 3, -15);
scene.add(rimLight);

// ── Texture Loader ──
const textureLoader = new THREE.TextureLoader();

// ── Procedural stone + moss texture (fallback + for variety) ──
function createStoneMossTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Base stone fill
  const baseGray = 90 + (Math.random() * 20 - 10);
  ctx.fillStyle = `rgb(${baseGray},${baseGray},${baseGray})`;
  ctx.fillRect(0, 0, size, size);

  // Stone grain noise
  for (let i = 0; i < 35000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const b = baseGray + Math.random() * 50 - 25;
    const r = b + Math.random() * 15 - 7;
    const g = b + Math.random() * 12 - 6;
    const bl = b + Math.random() * 10 - 5;
    ctx.fillStyle = `rgb(${r|0},${g|0},${bl|0})`;
    ctx.fillRect(x, y, 1 + (Math.random() * 3) | 0, 1 + (Math.random() * 3) | 0);
  }

  // Mortar lines (stone joints) – staggered
  ctx.strokeStyle = 'rgba(35,35,40,0.35)';
  ctx.lineWidth = 1.5;
  const stepH = 56 + Math.random() * 16;
  const stepV = 48 + Math.random() * 16;
  for (let x = 0; x < size; x += stepH) {
    ctx.beginPath();
    ctx.moveTo(x + Math.random() * 10, 0);
    ctx.lineTo(x + Math.random() * 10, size);
    ctx.stroke();
  }
  for (let y = 0; y < size; y += stepV) {
    const offset = ((y / stepV) % 2) * stepH * 0.5;
    ctx.beginPath();
    ctx.moveTo(offset + Math.random() * 8, y + Math.random() * 8);
    ctx.lineTo(size + Math.random() * 8, y + Math.random() * 8);
    ctx.stroke();
  }

  // Dark/light weathering patches
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const radius = 12 + Math.random() * 50;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    const a = Math.random() * 0.15;
    const dark = Math.random() > 0.5;
    grad.addColorStop(0, dark
      ? `rgba(20,20,25,${a})`
      : `rgba(160,160,150,${a * 0.6})`);
    grad.addColorStop(1, 'rgba(20,20,25,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moss/lichen patches
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const radius = 10 + Math.random() * 35;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    const opacity = Math.random() * 0.35 + 0.05;
    grad.addColorStop(0, `rgba(60,95,40,${opacity})`);
    grad.addColorStop(0.5, `rgba(50,80,30,${opacity * 0.6})`);
    grad.addColorStop(1, 'rgba(60,90,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine cracks
  for (let i = 0; i < 20; i++) {
    ctx.strokeStyle = `rgba(25,25,30,${Math.random() * 0.18})`;
    ctx.lineWidth = 0.5 + Math.random() * 1.5;
    ctx.beginPath();
    let cx = Math.random() * size;
    let cy = Math.random() * size;
    ctx.moveTo(cx, cy);
    for (let j = 0; j < 6; j++) {
      cx += (Math.random() - 0.5) * 35;
      cy += (Math.random() - 0.5) * 35;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(c);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7.5, 7.5); // 30-unit segment / 4 units per repeat
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

// ── Load real stone texture from CDN, fall back to procedural ──
let roadTexture;

function setupRoadTexture(loadedTexture) {
  roadTexture = loadedTexture;
  roadTexture.wrapS = roadTexture.wrapT = THREE.RepeatWrapping;
  roadTexture.repeat.set(7.5, 7.5); // 30-unit segment / 4 units per repeat
  roadTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (roadMaterial) {
    roadMaterial.map = roadTexture;
    roadMaterial.needsUpdate = true;
  }
}

// Try loading real texture from CDN
const realTextureUrl =
  'https://cdn.jsdelivr.net/gh/mrdoob/three.js@dev/examples/textures/brick_diffuse.jpg';
const realTexture = textureLoader.load(
  realTextureUrl,
  () => setupRoadTexture(realTexture),
);

// Fallback procedural texture (used immediately)
const procTexture = createStoneMossTexture();

// ── Road (3 looping segments) ──
const ROAD_WIDTH = 10;
const ROAD_SEGMENT_LENGTH = 30;
const ROAD_SEGMENTS_COUNT = 3;
let roadMaterial;

roadMaterial = new THREE.MeshStandardMaterial({
  map: procTexture,
  roughness: 0.85,
  metalness: 0.08,
});

const roadSegments = [];
const borderMat = new THREE.MeshStandardMaterial({
  color: 0x555577,
  roughness: 0.9,
  metalness: 0.2,
});
for (let i = 0; i < ROAD_SEGMENTS_COUNT; i++) {
  const seg = new THREE.Group();
  const roadGeo = new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_SEGMENT_LENGTH);
  const roadMesh = new THREE.Mesh(roadGeo, roadMaterial);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.receiveShadow = true;
  seg.add(roadMesh);
  // Border lines for this segment
  const borderGeo = new THREE.BoxGeometry(0.12, 0.04, ROAD_SEGMENT_LENGTH);
  [-ROAD_WIDTH / 2 - 0.08, ROAD_WIDTH / 2 + 0.08].forEach((x) => {
    const bm = new THREE.Mesh(borderGeo, borderMat);
    bm.position.set(x, 0.02, 0);
    bm.receiveShadow = true;
    seg.add(bm);
  });
  seg.position.z = i * ROAD_SEGMENT_LENGTH - 15;
  scene.add(seg);
  roadSegments.push(seg);
}

// ── Ground plane (jungle floor) ──
const groundGeo = new THREE.PlaneGeometry(150, 120);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x1a2e1a,
  roughness: 1,
  metalness: 0,
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.z = -25;
ground.receiveShadow = true;
scene.add(ground);

// ── Temple Pillars ──
// Shared stone material for pillars (slightly warm gray)
const pillarStoneMat = new THREE.MeshStandardMaterial({
  color: 0x8a8575,
  roughness: 0.92,
  metalness: 0.08,
});

const pillarShaftMat = new THREE.MeshStandardMaterial({
  color: 0x9a9585,
  roughness: 0.88,
  metalness: 0.05,
});

const pillarDarkMat = new THREE.MeshStandardMaterial({
  color: 0x7a7565,
  roughness: 0.95,
  metalness: 0.05,
});

const mossMat = new THREE.MeshStandardMaterial({
  color: 0x4a7a3a,
  roughness: 1,
  metalness: 0,
});

const mossLightMat = new THREE.MeshStandardMaterial({
  color: 0x5a8a4a,
  roughness: 1,
  metalness: 0,
});

function createTemplePillar(heightScale = 1) {
  const group = new THREE.Group();
  const hs = heightScale;

  // ── Base ──
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * hs, 0.65 * hs, 0.25 * hs, 8),
    pillarStoneMat,
  );
  base.position.y = 0.125 * hs;
  base.castShadow = true;
  group.add(base);

  // ── Shaft ──
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * hs, 0.38 * hs, 2.2 * hs, 8),
    pillarShaftMat,
  );
  shaft.position.y = 1.35 * hs;
  shaft.castShadow = true;
  group.add(shaft);

  // ── Fluting rings (decorative horizontal bands) ──
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36 * hs, 0.035 * hs, 6, 12),
      pillarStoneMat,
    );
    ring.position.y = (0.4 + i * 0.5) * hs;
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    group.add(ring);
  }

  // ── Capital ──
  const capital = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6 * hs, 0.38 * hs, 0.2 * hs, 8),
    pillarDarkMat,
  );
  capital.position.y = 2.5 * hs;
  capital.castShadow = true;
  group.add(capital);

  // ── Top decorative block ──
  const topBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.55 * hs, 0.08 * hs, 0.55 * hs),
    pillarStoneMat,
  );
  topBlock.position.y = 2.64 * hs;
  topBlock.castShadow = true;
  group.add(topBlock);

  // ── Moss overgrowth on top ──
  const mossCount = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < mossCount; i++) {
    const mossMatUsed = Math.random() > 0.5 ? mossMat : mossLightMat;
    const moss = new THREE.Mesh(
      new THREE.SphereGeometry((0.08 + Math.random() * 0.12) * hs, 5, 4),
      mossMatUsed,
    );
    moss.position.set(
      (Math.random() - 0.5) * 0.5 * hs,
      2.7 * hs,
      (Math.random() - 0.5) * 0.5 * hs,
    );
    moss.scale.y = 0.3 + Math.random() * 0.4;
    moss.scale.x = 0.8 + Math.random() * 0.4;
    moss.scale.z = 0.8 + Math.random() * 0.4;
    group.add(moss);
  }

  // ── Moss patches on the shaft ──
  for (let i = 0; i < (Math.random() * 3) | 0; i++) {
    const moss = new THREE.Mesh(
      new THREE.SphereGeometry((0.04 + Math.random() * 0.06) * hs, 4, 3),
      mossMat,
    );
    const angle = Math.random() * Math.PI * 2;
    const yPos = 0.5 + Math.random() * 1.5 * hs;
    moss.position.set(
      Math.cos(angle) * 0.36 * hs,
      yPos,
      Math.sin(angle) * 0.36 * hs,
    );
    moss.scale.set(
      1 + Math.random() * 0.5,
      0.3 + Math.random() * 0.3,
      1 + Math.random() * 0.5,
    );
    group.add(moss);
  }

  // ── Vine strand hanging from capital ──
  if (Math.random() > 0.5) {
    const vineMat = new THREE.MeshStandardMaterial({
      color: 0x3a6a2a,
      roughness: 1,
      metalness: 0,
    });
    const vine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02 * hs, 0.01 * hs, 0.3 + Math.random() * 0.5, 4),
      vineMat,
    );
    vine.position.set(
      (Math.random() - 0.5) * 0.4 * hs,
      2.3 * hs - (Math.random() * 0.3),
      (Math.random() - 0.5) * 0.4 * hs,
    );
    vine.castShadow = true;
    group.add(vine);
  }

  return group;
}

// ── Wall segment between pillars ──
function createWallSegment(width, height) {
  const group = new THREE.Group();
  const wMat = new THREE.MeshStandardMaterial({
    color: 0x7a7565,
    roughness: 0.95,
    metalness: 0.05,
  });

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, height, width),
    wMat,
  );
  wall.position.y = height / 2;
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);

  // Top moss
  if (Math.random() > 0.4) {
    const topMoss = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.08 + Math.random() * 0.15,
        4, 3,
      ),
      mossMat,
    );
    topMoss.position.set(
      (Math.random() - 0.5) * width * 0.6,
      height + 0.05,
      (Math.random() - 0.5) * 0.05,
    );
    topMoss.scale.y = 0.3;
    group.add(topMoss);
  }

  return group;
}

// ── Pillar placement & scrolling system ──
const PILLAR_SPACING = 5.5;
const PILLAR_PAIRS = 14;
const ROAD_HALF = ROAD_WIDTH / 2;
const ROAD_OFFSET = ROAD_HALF + 2.0;
const START_Z = 10;
const END_Z = -55;

const environmentItems = []; // array of { group, baseZ }

function createPillarPair() {
  const pair = new THREE.Group();

  // Slightly randomized heights for organic feel
  const hLeft = 0.85 + Math.random() * 0.3;
  const hRight = 0.85 + Math.random() * 0.3;

  // Left pillar
  const leftPillar = createTemplePillar(hLeft);
  leftPillar.position.set(-ROAD_OFFSET, 0, 0);
  pair.add(leftPillar);

  // Right pillar
  const rightPillar = createTemplePillar(hRight);
  rightPillar.position.set(ROAD_OFFSET, 0, 0);
  pair.add(rightPillar);

  // Wall segment between pillars (60% chance)
  if (Math.random() > 0.4) {
    const wallWidth = ROAD_OFFSET * 2 - 0.8;
    const wallHeight = 0.4 + Math.random() * 0.6;
    const wall = createWallSegment(wallWidth, wallHeight);
    wall.position.set(0, 0, 0);
    pair.add(wall);
  }

  // Scattered rubble at base (small stone chunks)
  for (let i = 0; i < (Math.random() * 4) | 0; i++) {
    const side = Math.random() > 0.5 ? -1 : 1;
    const rubbleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.08, 0.05, 0.3 + Math.random() * 0.2),
      roughness: 0.95,
      metalness: 0,
    });
    const rubble = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.06 + Math.random() * 0.1),
      rubbleMat,
    );
    rubble.position.set(
      side * (ROAD_OFFSET + 0.2 + Math.random() * 0.3),
      0.05,
      (Math.random() - 0.5) * 1.0,
    );
    rubble.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    rubble.castShadow = true;
    pair.add(rubble);
  }

  return pair;
}

// Initialize pillar pairs along the track
for (let i = 0; i < PILLAR_PAIRS; i++) {
  const pair = createPillarPair();  const z = START_Z - i * PILLAR_SPACING;
  pair.position.z = z;
  scene.add(pair);
  environmentItems.push({ group: pair });
}

// ── Jungle vegetation (low-poly trees & bushes flanking the track) ──
const trunkMat = new THREE.MeshStandardMaterial({
  color: 0x4a3a2a,
  roughness: 1,
  metalness: 0,
});
const foliageMat = new THREE.MeshStandardMaterial({
  color: 0x2a6a2a,
  roughness: 0.9,
  metalness: 0,
});
const foliageLightMat = new THREE.MeshStandardMaterial({
  color: 0x3a8a3a,
  roughness: 0.9,
  metalness: 0,
});

function createTree(height) {
  const group = new THREE.Group();

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, height * 0.6, 5),
    trunkMat,
  );
  trunk.position.y = height * 0.3;
  trunk.castShadow = true;
  group.add(trunk);

  // Foliage (layered cones)
  const fMat = Math.random() > 0.5 ? foliageMat : foliageLightMat;
  const crown1 = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.35, height * 0.3, 6),
    fMat,
  );
  crown1.position.y = height * 0.55;
  crown1.castShadow = true;
  group.add(crown1);

  const crown2 = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.3, height * 0.25, 6),
    fMat,
  );
  crown2.position.y = height * 0.75;
  crown2.castShadow = true;
  group.add(crown2);

  const crown3 = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.2, height * 0.2, 6),
    fMat,
  );
  crown3.position.y = height * 0.9;
  group.add(crown3);

  return group;
}

// Place trees and bushes behind the pillars
const vegetationItems = [];
for (let i = 0; i < PILLAR_PAIRS * 2; i++) {
  const isTree = Math.random() > 0.4;
  const veg = isTree
    ? createTree(1.5 + Math.random() * 1.0)
    : (() => {
        // Bush
        const bush = new THREE.Group();
        const bMat = Math.random() > 0.5 ? foliageMat : foliageLightMat;
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.3 + Math.random() * 0.2, 5, 4),
          bMat,
        );
        sphere.position.y = 0.2 + Math.random() * 0.2;
        sphere.scale.y = 0.6;
        sphere.castShadow = true;
        bush.add(sphere);
        const sphere2 = new THREE.Mesh(
          new THREE.SphereGeometry(0.2 + Math.random() * 0.15, 5, 4),
          bMat,
        );
        sphere2.position.set(
          (Math.random() - 0.5) * 0.3,
          0.1 + Math.random() * 0.15,
          (Math.random() - 0.5) * 0.3,
        );
        sphere2.scale.y = 0.5;
        bush.add(sphere2);
        return bush;
      })();

  const side = Math.random() > 0.5 ? -1 : 1;
  const z = START_Z - (i * PILLAR_SPACING * 0.75);
  const x = side * (ROAD_OFFSET + 1.0 + Math.random() * 1.5);
  veg.position.set(x, 0, z);
  veg.rotation.y = Math.random() * 6;
  scene.add(veg);
  vegetationItems.push(veg);
}

// ── GLTF Model Loading Attempt ──
// Try to load additional decorative models from public URLs
// This is non-critical — procedural pillars provide the environment
const gltfLoader = new GLTFLoader();
const gltfModels = [];

function attemptGLTFLoad(url, x, z, scale = 1) {
  gltfLoader.load(
    url,
    (gltf) => {
      const model = gltf.scene;
      model.position.set(x, 0, z);
      model.scale.set(scale, scale, scale);
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      scene.add(model);
      gltfModels.push(model);
      console.log(`GLTF loaded: ${url}`);
    },
    undefined,
    () => {
      // Silently fail – pillars already provide the environment
    },
  );
}

// ── Animated Character (Soldier with Run animation) ──
let character = null;
let characterMixer = null;
let characterLoaded = false;
let runAction = null; // stored for game restart
let slideAction = null; // slide/crouch animation if available

const characterUrl =
  'https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/models/gltf/Soldier.glb';
gltfLoader.load(
  characterUrl,
  (gltf) => {
    character = gltf.scene;
    character.scale.set(1.5, 1.5, 1.5);
    character.position.set(0, 0.05, -2); // Center of road, ahead of camera
    character.rotation.y = 0; // Model faces -Z by default — back to camera, toward the track

    character.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    scene.add(character);

    // Set up animation mixer with running animation
    characterMixer = new THREE.AnimationMixer(character);
    const runAnim =
      gltf.animations.find((a) => a.name === 'Run') ||
      gltf.animations.find((a) => a.name.toLowerCase().includes('run')) ||
      gltf.animations[1];
    if (runAnim) {
      runAction = characterMixer.clipAction(runAnim);
      runAction.play();
      console.log('Character running animation loaded:', runAnim.name);
    }

    // Try to find a slide / crouch animation
    const slideAnim =
      gltf.animations.find((a) => a.name === 'Slide' || a.name === 'Crouch') ||
      gltf.animations.find((a) => a.name.toLowerCase().includes('slide') || a.name.toLowerCase().includes('crouch'));
    if (slideAnim) {
      slideAction = characterMixer.clipAction(slideAnim);
      console.log('Character slide animation loaded:', slideAnim.name);
    }

    characterLoaded = true;
    console.log(
      'Character loaded! Animations:',
      gltf.animations.map((a) => a.name),
    );
  },
  undefined,
  (err) => console.warn('Character model failed to load:', err),
);

// ── Ambient particles (dust / fireflies) ──
const FIREFLY_COUNT = 120;
const fireflyGeo = new THREE.BufferGeometry();
const fireflyPos = new Float32Array(FIREFLY_COUNT * 3);
const fireflySpeeds = new Float32Array(FIREFLY_COUNT);
const fireflyPhases = new Float32Array(FIREFLY_COUNT);
for (let i = 0; i < FIREFLY_COUNT; i++) {
  const i3 = i * 3;
  fireflyPos[i3] = (Math.random() - 0.5) * 80;
  fireflyPos[i3 + 1] = 0.5 + Math.random() * 4;
  fireflyPos[i3 + 2] = (Math.random() - 0.5) * 70 - 10;
  fireflySpeeds[i] = 0.05 + Math.random() * 0.1;
  fireflyPhases[i] = Math.random() * Math.PI * 2;
}
fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));

const fireflyMat = new THREE.PointsMaterial({
  color: 0x88ff66,
  size: 0.12,
  transparent: true,
  opacity: 0.7,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
scene.add(fireflies);

// ── Dust particles ──
const PARTICLE_COUNT = 500;
const particlesGeo = new THREE.BufferGeometry();
const pos = new Float32Array(PARTICLE_COUNT * 3);
for (let i = 0; i < PARTICLE_COUNT * 3; i += 3) {
  pos[i] = (Math.random() - 0.5) * 120;
  pos[i + 1] = Math.random() * 12 + 2;
  pos[i + 2] = (Math.random() - 0.5) * 100 - 10;
}
particlesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0x88aacc,
  size: 0.06,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const particles = new THREE.Points(particlesGeo, particleMat);
scene.add(particles);

// ── Footstep Dust Trail ──
// Particle pool for dust puffs emitted at the character's feet during running
const DUST_POOL_SIZE = 150;
const footstepDust = [];
const dustPosArr = new Float32Array(DUST_POOL_SIZE * 3);
const dustFreeList = [];

for (let i = 0; i < DUST_POOL_SIZE; i++) {
  footstepDust.push({
    alive: false,
    age: 0,
    maxAge: 0.5,
    x: 0,
    y: -100, // hidden below ground
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
  });
  dustPosArr[i * 3 + 1] = -100;
  dustFreeList.push(i);
}

const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPosArr, 3));

const dustMat = new THREE.PointsMaterial({
  color: 0xc8b8a0,
  size: 0.08,
  transparent: true,
  opacity: 0.5,
  blending: THREE.NormalBlending,
  depthWrite: false,
  sizeAttenuation: true,
});

const dustPoints = new THREE.Points(dustGeo, dustMat);
scene.add(dustPoints);

let dustEmitTimer = 0;
let dustFootSide = 1; // alternates -1/1 for left/right foot

// ══════════════════════════════════════════
// ── Temple Run Game Mechanics ──
// ══════════════════════════════════════════

// ── Game state ──
const GAME_PLAYING = 0;
const GAME_OVER_STATE = 1;
let gameState = GAME_PLAYING;
let score = 0;

// ── Lane system ──
const LANES = [-4, 0, 4];
let currentLaneIdx = 1;
let targetX = 0;

// ── Jump state ──
let isJumping = false;
let jumpVelocity = 0;
const JUMP_FORCE = 12;
const JUMP_GRAVITY = -20;
const BASE_Y = 0.05;

// ── Slide state ──
let isSliding = false;
let slideTimer = 0;
const SLIDE_DURATION = 0.7;

// ── Input handlers ──
function handleJump() {
  if (gameState !== GAME_PLAYING || !characterLoaded) return;
  if (!isJumping && !isSliding) {
    isJumping = true;
    jumpVelocity = JUMP_FORCE;
  }
}
function handleSlide() {
  if (gameState !== GAME_PLAYING || !characterLoaded) return;
  if (isJumping) {
    // Fast-fall: snap character to ground immediately
    character.position.y = BASE_Y;
    isJumping = false;
    jumpVelocity = 0;
  } else if (!isSliding) {
    isSliding = true;
    slideTimer = SLIDE_DURATION;
    character.scale.y = 0.5; // visually crouch

    // Cross-fade from Run to Slide animation (0.1s blend)
    if (slideAction && runAction) {
      runAction.crossFadeTo(slideAction, 0.1);
      slideAction.reset().play();
    } else {
      // No slide animation available — tilt character forward to simulate slide
      character.rotation.x = -Math.PI / 2.5;
      character.position.y = 0.02;
    }
  }
}
function handleDodge(dir) {
  if (gameState !== GAME_PLAYING || !characterLoaded) return;
  if (isSliding) return; // allow dodging while jumping
  const ni = currentLaneIdx + dir;
  if (ni >= 0 && ni < LANES.length) {
    currentLaneIdx = ni;
    targetX = LANES[ni];
  }
}
let animFrameId = null;

function triggerGameOver() {
  if (animFrameId !== null) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
  gameState = GAME_OVER_STATE;
  document.getElementById('final-score-value').textContent = Math.floor(score);
  document.getElementById('game-over-overlay').classList.remove('hidden');
  if (characterMixer) characterMixer.stopAllAction();
}
function restartGame() {
  if (gameState !== GAME_OVER_STATE) return;
  gameState = GAME_PLAYING;
  score = 0;
  document.getElementById('score-value').textContent = '0';
  currentLaneIdx = 1;
  targetX = 0;
  isJumping = false;
  isSliding = false;
  slideTimer = 0;
  jumpVelocity = 0;
  if (character) {
    character.position.set(0, BASE_Y, -2);
    character.scale.y = 1;
    character.rotation.x = 0;
    character.rotation.z = 0;
  }
  // Restart animation loop if stopped
  if (animFrameId === null) {
    animate();
  }

  // Remove all obstacles
  for (let i = activeObstacles.length - 1; i >= 0; i--) {
    scene.remove(activeObstacles[i].mesh);
  }
  activeObstacles.length = 0;
  // Remove all coins
  for (let i = activeCoins.length - 1; i >= 0; i--) {
    scene.remove(activeCoins[i].mesh);
  }
  activeCoins.length = 0;
  spawnTimer = 0;
  coinSpawnTimer = 0;
  document.getElementById('game-over-overlay').classList.add('hidden');
  if (characterMixer) {
    characterMixer.stopAllAction();
    if (runAction) runAction.reset().play();
    if (slideAction) slideAction.stop();
    if (character) character.scale.y = 1;
  }
}

// ── Keyboard input ──
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    e.preventDefault();
    gameState === GAME_OVER_STATE ? restartGame() : handleJump();
  }
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
    e.preventDefault();
    handleSlide();
  }
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    e.preventDefault();
    handleDodge(-1);
  }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    e.preventDefault();
    handleDodge(1);
  }
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    if (gameState === GAME_OVER_STATE) restartGame();
  }
  if (e.key === ' ' || e.key === 'Space') {
    e.preventDefault();
    gameState === GAME_OVER_STATE ? restartGame() : handleJump();
  }
});

// ── Touch swipe input ──
let touchSX = 0, touchSY = 0;
canvas.addEventListener('touchstart', (e) => {
  touchSX = e.touches[0].clientX;
  touchSY = e.touches[0].clientY;
}, { passive: true });
canvas.addEventListener('touchend', (e) => {
  if (gameState === GAME_OVER_STATE) { restartGame(); return; }
  const dx = e.changedTouches[0].clientX - touchSX;
  const dy = e.changedTouches[0].clientY - touchSY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
    handleDodge(dx > 0 ? 1 : -1);
  } else if (Math.abs(dy) > 30) {
    dy > 0 ? handleSlide() : handleJump();
  }
}, { passive: true });

// ── Obstacle system ──
const OBS_LOW = 0;    // fallen log / rock → jump over
const OBS_BLOCK = 1;   // full-block wall / pillar in one lane → dodge sideways
const OBS_HIGH = 2;    // stone arch / branch → duck under
const activeObstacles = [];
let spawnTimer = 0;
const SPAWN_Z = -20;

const obsStoneMat = new THREE.MeshStandardMaterial({ color: 0x7a7565, roughness: 0.9, metalness: 0.05 });
const obsWoodMat = new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.95, metalness: 0 });
const obsLogMat = new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 0.95, metalness: 0 });

function createObstacle(type, lane) {
  let mesh;
  const lx = LANES[lane];

  if (type === OBS_LOW) {
    // Fallen tree trunk – must jump
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, ROAD_WIDTH - 0.5, 8),
      obsLogMat,
    );
    trunk.rotation.z = Math.PI / 2;
    trunk.position.y = 0.22;
    trunk.castShadow = true;
    g.add(trunk);
    // Small branch stubs
    for (let i = 0; i < 3; i++) {
      const stub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.05, 0.08 + Math.random() * 0.12, 4),
        obsLogMat,
      );
      stub.position.set(
        (Math.random() - 0.5) * 1.5,
        0.3 + Math.random() * 0.08,
        (Math.random() - 0.5) * 0.2,
      );
      stub.rotation.x = (Math.random() - 0.5) * 0.6;
      stub.rotation.z = (Math.random() - 0.5) * 0.6;
      g.add(stub);
    }
    mesh = g;
    mesh.position.set(0, 0, 0);
  } else if (type === OBS_BLOCK) {
    // Tall wooden barrier in one lane – must dodge (full block, too tall to jump)
    mesh = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.0, 0.3), obsWoodMat);
    mesh.position.set(lx, 2.5, 0);
  } else {
    // Stone arch across the road – must slide
    const g = new THREE.Group();
    // Cross beam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH - 0.4, 0.25, 0.4), obsStoneMat);
    beam.position.y = 1.7;
    beam.castShadow = true;
    g.add(beam);
    // Left pillar
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.0, 0.2), obsStoneMat);
    postL.position.set(-(ROAD_WIDTH - 0.4) / 2, 1.0, 0);
    postL.castShadow = true;
    g.add(postL);
    // Right pillar
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.0, 0.2), obsStoneMat);
    postR.position.set((ROAD_WIDTH - 0.4) / 2, 1.0, 0);
    postR.castShadow = true;
    g.add(postR);
    // Decorative keystone
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.15), obsStoneMat);
    key.position.set(0, 1.85, 0.18);
    g.add(key);
    mesh = g;
    mesh.position.set(0, 0, 0);
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.visible = false;
  scene.add(mesh);
  return { type, lane, mesh, lx };
}

function spawnObstacle() {
  const type = Math.floor(Math.random() * 3);
  const lane = Math.floor(Math.random() * 3);
  const obs = createObstacle(type, lane);
  const z = SPAWN_Z - Math.random() * 2;
  obs.mesh.position.z = z;
  obs.mesh.visible = true;
  activeObstacles.push(obs);
}

function getSpawnInterval() {
  return Math.max(0.8, 2.0 - score * 0.002);
}

function checkCollision() {
  if (!character || gameState !== GAME_PLAYING) return false;

  const charBox = new THREE.Box3();
  const obsBox = new THREE.Box3();
  const min = new THREE.Vector3();
  const max = new THREE.Vector3();

  let charCY, charHalfH;
  if (isSliding) {
    // Low, flat hitbox when sliding
    charCY = 0.2;
    charHalfH = 0.25;
  } else {
    // Full-height hitbox when running or jumping (taller when elevated)
    charCY = character.position.y + 0.85;
    charHalfH = 0.85;
  }
  const cx = character.position.x;
  const cz = character.position.z;

  for (const o of activeObstacles) {
    if (!o.mesh.visible) continue;
    const mp = o.mesh.position;

    let ox, oy, osx, osy;
    if (o.type === OBS_LOW) {
      ox = 0; oy = 0.22;
      osx = ROAD_WIDTH - 0.5; osy = 0.44;
    } else if (o.type === OBS_BLOCK) {
      ox = o.lx; oy = 2.5;
      osx = 0.7; osy = 5.0;
    } else {
      ox = 0; oy = 1.7;
      osx = ROAD_WIDTH - 0.4; osy = 0.25;
    }

    // Character Box3
    min.set(cx - 0.2, charCY - charHalfH, cz - 0.2);
    max.set(cx + 0.2, charCY + charHalfH, cz + 0.2);
    charBox.set(min, max);

    // Obstacle Box3
    min.set(ox - osx / 2, oy - osy / 2, mp.z - 0.15);
    max.set(ox + osx / 2, oy + osy / 2, mp.z + 0.15);
    obsBox.set(min, max);

    if (charBox.intersectsBox(obsBox)) {
      return true;
    }
  }
  return false;
}

// ── Spinning Coin System ──
const activeCoins = [];
let coinSpawnTimer = 0;
const COIN_SPAWN_Z = -22;

const coinMat = new THREE.MeshStandardMaterial({
  color: 0xffd700,
  metalness: 0.8,
  roughness: 0.2,
  emissive: 0xffcc00,
  emissiveIntensity: 0.25,
});
const coinDiscMat = new THREE.MeshStandardMaterial({
  color: 0xccaa00,
  metalness: 0.6,
  roughness: 0.3,
});

function createCoin(lane) {
  const lx = LANES[lane];
  const g = new THREE.Group();
  // Outer ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 14), coinMat);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  // Inner disc
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), coinDiscMat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.z = -0.005;
  g.add(disc);
  // Back disc
  const discB = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), coinDiscMat);
  discB.rotation.x = Math.PI / 2;
  discB.position.z = 0.005;
  g.add(discB);

  g.position.set(lx, 0.6, COIN_SPAWN_Z);
  scene.add(g);
  return { mesh: g, lane, lx, collected: false };
}

function spawnCoinRow() {
  const count = 1 + Math.floor(Math.random() * 3); // 1-3 coins
  const usedLanes = [];
  for (let i = 0; i < count; i++) {
    let lane;
    do {
      lane = Math.floor(Math.random() * 3);
    } while (usedLanes.includes(lane));
    usedLanes.push(lane);
    activeCoins.push(createCoin(lane));
  }
}

function checkCoinPickup() {
  if (!character || gameState !== GAME_PLAYING) return 0;
  let picked = 0;

  const charBox = new THREE.Box3();
  const coinBox = new THREE.Box3();
  const min = new THREE.Vector3();
  const max = new THREE.Vector3();

  const cx = character.position.x;
  const cz = character.position.z;

  // Character Box3 (larger for generous coin pickup)
  min.set(cx - 0.4, 0.1, cz - 0.4);
  max.set(cx + 0.4, 1.2, cz + 0.4);
  charBox.set(min, max);

  for (const c of activeCoins) {
    if (c.collected) continue;
    const mp = c.mesh.position;

    // Coin Box3
    min.set(mp.x - 0.18, mp.y - 0.18, mp.z - 0.18);
    max.set(mp.x + 0.18, mp.y + 0.18, mp.z + 0.18);
    coinBox.set(min, max);

    if (charBox.intersectsBox(coinBox)) {
      c.collected = true;
      c.collectTimer = 0.25;
      picked++;
    }
  }
  return picked;
}

// ── Resize ──
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// ── Animation loop ──
const SCROLL_SPEED = 0.6;
const TEXTURE_SPEED = 0.008;
// Texture scroll speed in world units:
// offset.y increments by TEXTURE_SPEED*SCROLL_SPEED per frame.
// Texture repeats 7.5x per 30-unit segment → 4 units per repeat.
const PILLAR_WORLD_SPEED = TEXTURE_SPEED * SCROLL_SPEED * 4;
const totalRange = PILLAR_PAIRS * PILLAR_SPACING;
let time = 0;

function animate() {
  animFrameId = requestAnimationFrame(animate);
  time += 0.016;

  // Gradual speed increase — acceleration sensation (caps at ~1.4x base)
  const speedMultiplier = 1.0 + Math.min(0.4, score * 0.0007);

  // Slide speed boost — environment scrolls faster during first 0.3s of slide
  const slideSpeedMult = 1.0 + (isSliding ? Math.max(0, (slideTimer - (SLIDE_DURATION - 0.3)) / 0.3) * 0.5 : 0);
  const scrollSpeed = PILLAR_WORLD_SPEED * slideSpeedMult * speedMultiplier;

  // ── Scroll road texture ──
  if (roadTexture) {
    roadTexture.offset.y += TEXTURE_SPEED * SCROLL_SPEED * slideSpeedMult * speedMultiplier;
  } else {
    procTexture.offset.y += TEXTURE_SPEED * SCROLL_SPEED * slideSpeedMult * speedMultiplier;
  }

  // ── Scroll road segments (3-loop seamless) ──
  roadSegments.forEach((seg) => {
    seg.position.z += scrollSpeed;
  });
  // Recycle the furthest-forward segment when it passes the threshold
  let maxIdx = 0, maxZ = -Infinity;
  roadSegments.forEach((seg, i) => {
    if (seg.position.z > maxZ) { maxZ = seg.position.z; maxIdx = i; }
  });
  if (maxZ > ROAD_SEGMENT_LENGTH * (ROAD_SEGMENTS_COUNT - 1)) {
    roadSegments[maxIdx].position.z -= ROAD_SEGMENT_LENGTH * ROAD_SEGMENTS_COUNT;
  }

  // ── Scroll pillars & environment ──
  environmentItems.forEach((item) => {
    item.group.position.z += scrollSpeed;
    if (item.group.position.z > 12) {
      // Recycle to the far end
      item.group.position.z -= totalRange + PILLAR_SPACING;
    }
  });

  // ── Scroll vegetation ──
  vegetationItems.forEach((veg) => {
    veg.position.z += scrollSpeed;
    if (veg.position.z > 15) {
      veg.position.z -= 80;
    }
  });

  // ── Scroll any loaded GLTF models ──
  gltfModels.forEach((model) => {
    model.position.z += scrollSpeed;
    if (model.position.z > 12) {
      model.position.z -= 60;
    }
  });

  // ── Scroll obstacles & check collisions ──
  for (let i = activeObstacles.length - 1; i >= 0; i--) {
    const o = activeObstacles[i];
    o.mesh.position.z += scrollSpeed;
    if (o.mesh.position.z > 15) {
      o.mesh.visible = false;
      scene.remove(o.mesh);
      activeObstacles.splice(i, 1);
    }
  }

  // ── Scroll & rotate coins ──
  for (let i = activeCoins.length - 1; i >= 0; i--) {
    const c = activeCoins[i];
    if (c.collected) {
      // Pop-up animation before removal
      c.collectTimer -= 0.016;
      const s = 1 + (1 - c.collectTimer / 0.25) * 2;
      c.mesh.scale.setScalar(s);
      if (c.collectTimer <= 0) {
        scene.remove(c.mesh);
        activeCoins.splice(i, 1);
      }
      continue;
    }
    c.mesh.position.z += scrollSpeed;
    c.mesh.rotation.y += 0.04; // spin effect
    c.mesh.rotation.x += 0.01;
    if (c.mesh.position.z > 12) {
      scene.remove(c.mesh);
      activeCoins.splice(i, 1);
    }
  }

  // ── Animate fireflies ──
  const positions = fireflies.geometry.attributes.position.array;
  for (let i = 0; i < FIREFLY_COUNT; i++) {
    const i3 = i * 3;
    // Gentle bobbing motion
    positions[i3 + 1] += Math.sin(time * 2 + fireflyPhases[i]) * 0.002;
    // Drift slowly
    positions[i3] += Math.sin(time * 0.5 + fireflyPhases[i]) * 0.001;
    positions[i3 + 2] += Math.cos(time * 0.7 + fireflyPhases[i]) * 0.001;
  }
  fireflies.geometry.attributes.position.needsUpdate = true;
  fireflies.material.opacity = 0.5 + Math.sin(time * 2) * 0.2;

  // ── Rotate particles ──
  particles.rotation.y += 0.0003;

  // ── Update character animation ──
  if (characterMixer) {
    characterMixer.update(0.016); // match fixed-step assumption
  }
  // Sync animation playback speed to game speed
  if (runAction) runAction.timeScale = speedMultiplier;

  // ── Footstep dust emission ──
  if (characterLoaded && character) {
    dustEmitTimer += 0.016;
    const emitInterval = 0.22; // ~4.5 steps/sec matching run cadence
    if (dustEmitTimer >= emitInterval) {
      dustEmitTimer -= emitInterval;
      dustFootSide *= -1;

      // Burst of 3-5 particles at the current foot position
      const burstSize = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < burstSize && dustFreeList.length > 0; i++) {
        const idx = dustFreeList.pop();
        const p = footstepDust[idx];
        p.alive = true;
        p.age = 0;
        p.maxAge = 0.35 + Math.random() * 0.4;

        const footX = character.position.x + dustFootSide * (0.2 + Math.random() * 0.1);
        p.x = footX;
        p.y = 0.04 + Math.random() * 0.02;
        p.z = character.position.z + (Math.random() - 0.5) * 0.25;

        p.vx = (Math.random() - 0.5) * 0.35;
        p.vy = 0.25 + Math.random() * 0.5; // rise upward
        p.vz = (Math.random() - 0.5) * 0.2;
      }
    }
  }

  // ── Update footstep dust particles ──
  let dustAliveCount = 0;
  for (let i = 0; i < DUST_POOL_SIZE; i++) {
    const p = footstepDust[i];
    if (!p.alive) {
      dustPosArr[i * 3 + 1] = -100;
      continue;
    }

    p.age += 0.016;
    const t = p.age / p.maxAge;

    if (t >= 1) {
      p.alive = false;
      dustFreeList.push(i);
      dustPosArr[i * 3 + 1] = -100;
      continue;
    }

    // Physics
    p.x += p.vx * 0.016;
    p.y += p.vy * 0.016;
    p.z += p.vz * 0.016;
    p.vy -= 0.4 * 0.016; // light gravity
    p.vx *= 0.96; // air resistance
    p.vz *= 0.96;

    // Drift backward with the scrolling environment
    p.z += scrollSpeed;

    dustPosArr[i * 3] = p.x;
    dustPosArr[i * 3 + 1] = p.y;
    dustPosArr[i * 3 + 2] = p.z;
    dustAliveCount++;
  }
  dustGeo.attributes.position.needsUpdate = true;
  // Opacity fades with particle count for a natural density feel
  dustMat.opacity = Math.min(dustAliveCount / 18, 0.5);

  // ── Character movement (jump / slide / lane) ──
  if (characterLoaded && character && gameState === GAME_PLAYING) {
    // Lane smoothing — smooth lane change over ~0.2s
    character.position.x += (targetX - character.position.x) * 0.3;

    // Lane-switch leaning — subtle Z-axis roll toward dodge direction
    // Uses the velocity (distance from target) to determine lean amount
    const targetLean = -(targetX - character.position.x) * 0.012;
    character.rotation.z += (targetLean - character.rotation.z) * 0.08;

    // Jump physics
    if (isJumping) {
      jumpVelocity += JUMP_GRAVITY * 0.016;
      character.position.y += jumpVelocity * 0.016;
      if (character.position.y <= BASE_Y) {
        character.position.y = BASE_Y;
        isJumping = false;
        jumpVelocity = 0;
      }
    }

    // Slide timer
    if (isSliding) {
      slideTimer -= 0.016;
      character.position.y = 0.02;
      if (slideTimer <= 0) {
        isSliding = false;
        character.position.y = BASE_Y;
        character.scale.y = 1; // restore height
        character.rotation.x = 0; // reset any custom tilt

        // Cross-fade back to Run animation (0.15s blend)
        if (slideAction && runAction) {
          slideAction.crossFadeTo(runAction, 0.15);
        } else {
          // Restore run animation directly
          if (runAction) runAction.reset().play();
        }
      }
    }

    // Score increments over time
    score += 0.016 * 10; // ~10 points per second
    document.getElementById('score-value').textContent = Math.floor(score);

    // Obstacle spawning
    spawnTimer += 0.016;
    if (spawnTimer >= getSpawnInterval()) {
      spawnTimer = 0;
      spawnObstacle();
    }

    // Coin row spawning (every 1.5-3s)
    coinSpawnTimer += 0.016;
    if (coinSpawnTimer >= 1.5 + Math.random() * 1.5) {
      coinSpawnTimer = 0;
      spawnCoinRow();
    }

    // Coin pickup
    const picked = checkCoinPickup();
    if (picked > 0) {
      score += picked * 50;
    }

    // Collision detection
    if (checkCollision()) {
      triggerGameOver();
    }
  }

  // ── Smooth camera follow (behind & above character) ──
  if (characterLoaded && character) {
    // Camera strictly behind the player — same X, above, and behind in Z
    camera.position.x = character.position.x;
    camera.position.y = character.position.y + 4;
    camera.position.z = character.position.z + 7;

    // Camera head-bob — subtle sine oscillation synced to running cadence
    if (gameState === GAME_PLAYING) {
      camera.position.y += Math.sin(time * 8) * 0.08;
    }

    // Look slightly ahead of the player (down the -Z track)
    camera.lookAt(
      character.position.x,
      character.position.y + 1.5,
      character.position.z - 5,
    );
  }

  // ── Dynamic FOV (pulse with run cadence for speed feel) ──
  if (characterLoaded && character && gameState === GAME_PLAYING) {
    const targetFov = BASE_FOV + Math.sin(time * 8) * 2.0; // 65 ± 2, pulses with footsteps
    camera.fov += (targetFov - camera.fov) * 0.08;
    camera.updateProjectionMatrix();
  } else if (camera.fov !== BASE_FOV) {
    // Smoothly return to base FOV
    camera.fov += (BASE_FOV - camera.fov) * 0.06;
    camera.updateProjectionMatrix();
  }

  renderer.render(scene, camera);
}

animate();
