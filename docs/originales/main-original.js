import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const viewer = document.querySelector('#viewer');
const loading = document.querySelector('#loading');
const playButton = document.querySelector('#playButton');
const playLabel = document.querySelector('#playLabel');
const playIcon = document.querySelector('#playIcon');
const waveButton = document.querySelector('#waveButton');
const orbitToggle = document.querySelector('#orbitToggle');
const resetViewButton = document.querySelector('#resetViewButton');
const exportButton = document.querySelector('#exportButton');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#15161c');
scene.fog = new THREE.Fog('#15161c', 11, 25);

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
const initialCamera = new THREE.Vector3(5.25, 4.25, 7.9);
camera.position.copy(initialCamera);
camera.lookAt(0, 1.55, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
viewer.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.48, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 4.3;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.49;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.75;

scene.add(new THREE.HemisphereLight('#d9e2ff', '#29202a', 2.0));
const keyLight = new THREE.DirectionalLight('#ffe5c5', 3.2);
keyLight.position.set(-4, 8, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -6;
keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 7;
keyLight.shadow.camera.bottom = -5;
keyLight.shadow.bias = -0.00025;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#b7c8ff', 1.5);
fillLight.position.set(5, 4, -4);
scene.add(fillLight);
const rimLight = new THREE.PointLight('#d8a66e', 55, 10, 2);
rimLight.position.set(0, 4, -3.2);
scene.add(rimLight);

const studioFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: '#17181e', roughness: 0.82, metalness: 0.12 })
);
studioFloor.rotation.x = -Math.PI / 2;
studioFloor.position.y = -0.015;
studioFloor.receiveShadow = true;
scene.add(studioFloor);

const exportRoot = new THREE.Group();
exportRoot.name = 'Pareja_Siempre_Juntos';
scene.add(exportRoot);

const mats = {
  skin: new THREE.MeshStandardMaterial({ color: '#b97855', roughness: 0.72 }),
  skinLight: new THREE.MeshStandardMaterial({ color: '#d79a72', roughness: 0.72 }),
  hair: new THREE.MeshStandardMaterial({ color: '#171519', roughness: 0.88 }),
  hairBrown: new THREE.MeshStandardMaterial({ color: '#241b1b', roughness: 0.86 }),
  hairHighlight: new THREE.MeshStandardMaterial({ color: '#45302a', roughness: 0.78 }),
  jacket: new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.38, metalness: 0.22 }),
  jacketEdge: new THREE.MeshStandardMaterial({ color: '#34343a', roughness: 0.42, metalness: 0.25 }),
  shirt: new THREE.MeshStandardMaterial({ color: '#271e58', roughness: 0.8 }),
  denim: new THREE.MeshStandardMaterial({ color: '#367da8', roughness: 0.88 }),
  denimLight: new THREE.MeshStandardMaterial({ color: '#79b3d0', roughness: 0.95 }),
  denimSeam: new THREE.MeshStandardMaterial({ color: '#9bc2d2', roughness: 0.95 }),
  shoe: new THREE.MeshStandardMaterial({ color: '#17191e', roughness: 0.62 }),
  sole: new THREE.MeshStandardMaterial({ color: '#d8d7d3', roughness: 0.78 }),
  gold: new THREE.MeshStandardMaterial({ color: '#c49a5d', metalness: 0.82, roughness: 0.28 }),
  goldLight: new THREE.MeshStandardMaterial({ color: '#ead09a', metalness: 0.8, roughness: 0.25 }),
  silver: new THREE.MeshStandardMaterial({ color: '#c4c8cf', metalness: 0.82, roughness: 0.26 }),
  glasses: new THREE.MeshStandardMaterial({ color: '#08090d', roughness: 0.2, metalness: 0.24 }),
  lens: new THREE.MeshStandardMaterial({ color: '#1c202b', roughness: 0.12, metalness: 0.2 }),
  phone: new THREE.MeshStandardMaterial({ color: '#101116', roughness: 0.25, metalness: 0.3 }),
  rose: new THREE.MeshStandardMaterial({ color: '#740d1d', roughness: 0.72 }),
  roseLight: new THREE.MeshStandardMaterial({ color: '#a91c31', roughness: 0.72 }),
  leaf: new THREE.MeshStandardMaterial({ color: '#304b31', roughness: 0.9 }),
  petal: new THREE.MeshStandardMaterial({ color: '#8f1828', roughness: 0.76 }),
  base: new THREE.MeshStandardMaterial({ color: '#101116', roughness: 0.31, metalness: 0.36 }),
  baseTop: new THREE.MeshStandardMaterial({ color: '#17151a', roughness: 0.35, metalness: 0.26 }),
};

function makeMesh(parent, geometry, material, name, position = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function ellipsoid(parent, name, material, position, scale, segments = 24) {
  return makeMesh(parent, new THREE.SphereGeometry(1, segments, Math.max(12, Math.round(segments * 0.65))), material, name, position, scale);
}
function roundedBox(parent, name, material, position, size, radius = 0.06, segments = 4) {
  return makeMesh(parent, new RoundedBoxGeometry(size[0], size[1], size[2], segments, radius), material, name, position);
}
function capsule(parent, name, material, position, radius, length, scale = [1, 1, 1]) {
  return makeMesh(parent, new THREE.CapsuleGeometry(radius, length, 5, 12), material, name, position, scale);
}
function lineTube(parent, name, points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return makeMesh(parent, new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), radius, 8, false), material, name);
}
function addTriangle(parent, name, material, points, z) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  shape.lineTo(points[1][0], points[1][1]);
  shape.lineTo(points[2][0], points[2][1]);
  shape.closePath();
  return makeMesh(parent, new THREE.ShapeGeometry(shape), material, name, [0, 0, z]);
}

function createPedestal() {
  const group = new THREE.Group();
  group.name = 'Base_Circular_Decorada';
  exportRoot.add(group);
  const lower = makeMesh(group, new THREE.CylinderGeometry(1.56, 1.56, 0.23, 96), mats.base, 'Base_Negra', [0, 0.13, 0]);
  lower.castShadow = true;
  const upper = makeMesh(group, new THREE.CylinderGeometry(1.5, 1.54, 0.08, 96), mats.baseTop, 'Superficie_Base', [0, 0.285, 0]);
  upper.castShadow = true;
  const trim = makeMesh(group, new THREE.TorusGeometry(1.53, 0.026, 10, 100), mats.gold, 'Borde_Dorado', [0, 0.245, 0]);
  trim.rotation.x = Math.PI / 2;
  const topTrim = makeMesh(group, new THREE.TorusGeometry(1.495, 0.012, 8, 100), mats.goldLight, [0, 0.326, 0]);
  topTrim.rotation.x = Math.PI / 2;

  roundedBox(group, 'Placa_Metalica', mats.gold, [0, 0.18, 1.505], [1.23, 0.24, 0.065], 0.055, 5);
  const plateInner = roundedBox(group, 'Placa_Interior', mats.base, [0, 0.18, 1.543], [1.12, 0.175, 0.025], 0.035, 5);
  plateInner.material = new THREE.MeshStandardMaterial({ color: '#1b1714', roughness: 0.48, metalness: 0.4 });
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 180;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(226,184,115,.42)'; ctx.shadowBlur = 9;
  ctx.fillStyle = '#e3c181';
  ctx.font = 'bold 78px Georgia, serif';
  ctx.fillText('♥  LOVE FOREVER  ♥', 512, 92);
  const textTexture = new THREE.CanvasTexture(canvas);
  textTexture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.18), new THREE.MeshBasicMaterial({ map: textTexture, transparent: true, side: THREE.DoubleSide }));
  label.name = 'Texto_Love_Forever';
  label.position.set(0, 0.18, 1.56);
  group.add(label);
  for (const x of [-0.54, 0.54]) {
    ellipsoid(group, 'Tornillo_Placa', mats.goldLight, [x, 0.18, 1.568], [0.035, 0.035, 0.012], 12);
  }
  return group;
}

function addRose(parent, x, z, size = 1, angle = 0) {
  const rose = new THREE.Group();
  rose.name = 'Rosa_Roja';
  rose.position.set(x, 0.355, z);
  rose.rotation.y = angle;
  rose.scale.setScalar(size);
  parent.add(rose);
  ellipsoid(rose, 'Centro_Rosa', mats.rose, [0, 0.04, 0], [0.095, 0.07, 0.095], 16);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const petal = ellipsoid(rose, 'Petalo_Rosa', i % 2 ? mats.roseLight : mats.rose, [Math.cos(a) * 0.105, 0.035 + (i % 2) * 0.012, Math.sin(a) * 0.105], [0.09, 0.035, 0.07], 14);
    petal.rotation.y = -a;
    petal.rotation.z = 0.18 * Math.cos(a);
  }
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const leaf = ellipsoid(rose, 'Hoja_Rosa', mats.leaf, [Math.cos(a) * 0.18, -0.005, Math.sin(a) * 0.18], [0.12, 0.018, 0.045], 12);
    leaf.rotation.y = -a;
  }
}
function addLoosePetal(parent, x, z, rotation, scale = 1) {
  const petal = ellipsoid(parent, 'Petalo_Suelto', mats.petal, [x, 0.35, z], [0.12 * scale, 0.018, 0.055 * scale], 12);
  petal.rotation.y = rotation;
  petal.rotation.x = 0.08;
}
function createDecorations() {
  const g = new THREE.Group();
  g.name = 'Rosas_y_Petalos';
  exportRoot.add(g);
  [
    [-1.19, -0.52, 0.85, -0.3], [-0.97, -0.95, 0.8, 0.4], [-1.28, 0.35, 0.68, 1.1],
    [1.18, -0.54, 0.82, 0.5], [1.0, -0.98, 0.74, -0.7], [1.29, 0.31, 0.7, 0.2],
    [-0.58, -1.18, 0.55, 0.3], [0.53, -1.2, 0.58, -0.5]
  ].forEach(v => addRose(g, ...v));
  [
    [-0.75, 0.85, .7], [-0.3, 1.15, .3], [0.25, 1.12, 1.5], [0.77, .87, .1],
    [-1.42, -.05, .5], [1.4, .02, 1.8], [-.85, -1.25, .2], [.87, -1.24, 1.2],
    [-.25, -.96, .8], [.34, -.9, .4], [-1.3, -.7, 1.1], [1.28, -.73, .7]
  ].forEach(([x, z, r], i) => addLoosePetal(g, x, z, r, i % 3 === 0 ? 1.15 : 0.85));
}

function addGlasses(head, width = 1) {
  const glasses = new THREE.Group();
  glasses.name = 'Gafas_Negras';
  glasses.position.set(0, 0.025, 0.49);
  head.add(glasses);
  for (const side of [-1, 1]) {
    const x = side * 0.205 * width;
    roundedBox(glasses, 'Marco_Gafa', mats.glasses, [x, 0, 0], [0.36 * width, 0.22, 0.075], 0.045, 5);
    roundedBox(glasses, 'Cristal_Oscuro', mats.lens, [x, 0, 0.041], [0.29 * width, 0.15, 0.018], 0.025, 4);
    roundedBox(glasses, 'Patilla_Gafa', mats.glasses, [side * 0.39 * width, 0.015, -0.085], [0.18 * width, 0.045, 0.045], 0.018, 3).rotation.y = side * -0.18;
  }
  roundedBox(glasses, 'Puente_Gafas', mats.glasses, [0, 0.025, 0.018], [0.14, 0.055, 0.06], 0.02, 3);
  return glasses;
}

function addCurlyHair(head) {
  // Capilar corto, negro y rizado, basado en el retrato del chico.
  const cap = makeMesh(head, new THREE.SphereGeometry(0.61, 32, 22, 0, Math.PI * 2, 0, 1.52), mats.hair, 'Masa_Cabello_Corto', [0, 0.2, -0.005], [1.0, 1.0, 0.88]);
  cap.castShadow = true;
  for (let ring = 0; ring < 3; ring++) {
    const count = ring === 0 ? 12 : 18;
    const theta = 0.37 + ring * 0.34;
    for (let i = 0; i < count; i++) {
      const phi = (i / count) * Math.PI * 2 + ring * 0.16;
      const x = 0.53 * Math.sin(theta) * Math.cos(phi);
      const z = 0.47 * Math.sin(theta) * Math.sin(phi);
      const y = 0.2 + 0.56 * Math.cos(theta);
      ellipsoid(head, 'Rizo_Cabello', i % 5 === 0 ? mats.jacketEdge : mats.hair, [x, y, z], [0.085, 0.075, 0.08], 12);
    }
  }
  // Patillas laterales cortas.
  for (const side of [-1, 1]) ellipsoid(head, 'Patilla_Cabello', mats.hair, [side * 0.49, -0.02, 0.04], [0.105, 0.27, 0.18], 16);
}

function addLongWavyHair(head) {
  // Cabello oscuro, con ondas laterales y mechones hasta los hombros.
  ellipsoid(head, 'Cabello_Largo_Trasero', mats.hairBrown, [0, -0.12, -0.16], [0.65, 0.77, 0.46], 28);
  makeMesh(head, new THREE.SphereGeometry(0.62, 32, 20, 0, Math.PI * 2, 0, 1.72), mats.hairBrown, 'Capuchon_Cabello', [0, 0.22, -0.035], [1.04, 1.0, 0.9]);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const offset = j * 0.07;
      const points = [
        [side * (0.43 + offset * 0.22), 0.3 - offset, 0.23],
        [side * (0.58 + offset * 0.24), 0.08 - offset * 0.45, 0.18],
        [side * (0.57 + offset * 0.2), -0.26 - offset * 0.25, 0.09],
        [side * (0.47 + offset * 0.18), -0.53 - offset * 0.18, 0.04],
        [side * (0.56 + offset * 0.15), -0.68 - offset * 0.12, 0.08]
      ];
      lineTube(head, 'Mechon_Ondulado', points, 0.075 - j * 0.006, j === 0 ? mats.hairHighlight : mats.hairBrown);
    }
  }
  // Flequillo suave, partido al centro.
  for (const side of [-1, 1]) {
    const fringe = ellipsoid(head, 'Flequillo', mats.hairBrown, [side * 0.15, 0.36, 0.43], [0.23, 0.24, 0.13], 20);
    fringe.rotation.z = side * -0.23;
  }
  for (let i = 0; i < 5; i++) {
    const x = -0.3 + i * 0.15;
    const strand = ellipsoid(head, 'Detalle_Flequillo', mats.hairHighlight, [x, 0.22 + 0.05 * Math.cos(i), 0.50], [0.06, 0.19, 0.035], 12);
    strand.rotation.z = (i - 2) * 0.1;
  }
}

function addFace(head, isGirl) {
  addGlasses(head, isGirl ? 1.08 : 1.0);
  ellipsoid(head, 'Nariz', mats.skinLight, [0, -0.115, 0.505], [0.075, 0.065, 0.075], 16);
  lineTube(head, 'Sonrisa', [[-0.105, -0.25, 0.485], [-0.04, -0.275, 0.505], [0.035, -0.275, 0.505], [0.105, -0.25, 0.485]], 0.012, new THREE.MeshStandardMaterial({ color: '#63352e', roughness: 0.8 }));
  if (isGirl) {
    const gold = mats.goldLight;
    for (const side of [-1, 1]) {
      const hoop = makeMesh(head, new THREE.TorusGeometry(0.072, 0.012, 8, 18), gold, 'Aro_Dorado', [side * 0.57, -0.13, 0.02]);
      hoop.rotation.x = Math.PI / 2;
      ellipsoid(head, 'Arete_Piedra', gold, [side * 0.58, -0.22, 0.03], [0.038, 0.055, 0.035], 12);
    }
  }
}

function addLegs(root, isGirl) {
  const legMaterial = mats.denim;
  const legX = [-0.19, 0.19];
  legX.forEach((x, i) => {
    capsule(root, 'Pierna_Jeans', legMaterial, [x, 0.66, 0], 0.145, 0.52, [1.0, 1.0, 0.92]);
    roundedBox(root, 'Bajo_Pantalon', legMaterial, [x, 0.395, 0.005], [0.29, 0.09, 0.27], 0.045, 4);
    // Costura frontal sutil.
    lineTube(root, 'Costura_Jeans', [[x - 0.09, 0.94, 0.122], [x - 0.085, 0.72, 0.14], [x - 0.075, 0.49, 0.132]], 0.007, mats.denimSeam);
    if (isGirl) {
      // Desgastes y roturas inspirados en el jean de la fotografía.
      const y = i === 0 ? 0.74 : 0.82;
      roundedBox(root, 'Rotura_Jeans', mats.denimLight, [x + (i ? 0.012 : -0.01), y, 0.137], [0.16, 0.055, 0.018], 0.012, 3).rotation.z = i ? -0.12 : 0.16;
      for (let k = 0; k < 3; k++) {
        const slash = roundedBox(root, 'Hilo_Rotura', mats.denimSeam, [x + (k - 1) * 0.027, y + (k - 1) * 0.014, 0.149], [0.038, 0.009, 0.008], 0.004, 2);
        slash.rotation.z = (k - 1) * 0.18;
      }
    }
    // Zapatillas negras, con suela clara.
    roundedBox(root, 'Suela_Zapatilla', mats.sole, [x, 0.345, 0.065], [0.32, 0.075, 0.47], 0.07, 5);
    roundedBox(root, 'Zapatilla_Negra', mats.shoe, [x, 0.405, 0.075], [0.30, 0.14, 0.43], 0.07, 5);
    roundedBox(root, 'Lengueta_Zapatilla', mats.sole, [x, 0.48, 0.19], [0.105, 0.025, 0.13], 0.025, 3);
  });
}

function createArm(root, side, name, options = {}) {
  const pivot = new THREE.Group();
  pivot.name = name;
  pivot.position.set(side * 0.405, 1.72, 0.005);
  root.add(pivot);
  capsule(pivot, `${name}_Manga_Superior`, mats.jacket, [0, -0.23, 0], 0.135, 0.29, [1.0, 1.0, 0.95]);
  ellipsoid(pivot, `${name}_Codo`, mats.jacketEdge, [0, -0.44, 0], [0.13, 0.13, 0.13], 14);
  const forearm = new THREE.Group();
  forearm.name = `${name}_Antebrazo`;
  forearm.position.set(0, -0.44, 0);
  pivot.add(forearm);
  capsule(forearm, `${name}_Manga_Inferior`, mats.jacket, [0, -0.19, 0], 0.125, 0.27, [1.0, 1.0, 0.92]);
  roundedBox(forearm, `${name}_Puño`, mats.jacketEdge, [0, -0.35, 0.005], [0.245, 0.075, 0.22], 0.035, 3);
  ellipsoid(forearm, `${name}_Mano`, mats.skin, [0, -0.47, 0.025], [0.12, 0.14, 0.12], 16);
  if (options.handPose === 'hip') {
    pivot.rotation.z = side * -0.9;
    forearm.rotation.z = side * 1.25;
  } else if (options.handPose === 'shoulder') {
    pivot.rotation.z = side * 0.9;
    forearm.rotation.z = side * 0.9;
  } else if (options.handPose === 'raised') {
    pivot.rotation.z = side * 1.55;
    forearm.rotation.z = -side * 0.5;
  } else {
    pivot.rotation.z = side * 0.08;
    forearm.rotation.z = -side * 0.05;
  }
  return { pivot, forearm };
}

function createCharacter({ name, isGirl, x, scale }) {
  const root = new THREE.Group();
  root.name = name;
  const baseY = isGirl ? 0.055 : 0.02;
  root.position.set(x, baseY, 0.04);
  root.scale.setScalar(scale);
  exportRoot.add(root);

  addLegs(root, isGirl);
  // Cintura y torso del conjunto de chaqueta de cuero.
  roundedBox(root, 'Cadera_Jeans', mats.denim, [0, 1.02, 0], [0.54, 0.25, 0.34], 0.1, 5);
  capsule(root, 'Camiseta_Interior', isGirl ? mats.jacket : mats.shirt, [0, 1.41, 0.015], 0.27, 0.53, [1.28, 1.0, 0.72]);
  roundedBox(root, 'Torso_Chaqueta', mats.jacket, [0, 1.43, 0], [0.78, 0.82, 0.43], 0.14, 6);
  // Solapas de cuero y cierre delantero.
  addTriangle(root, 'Solapa_Izquierda', mats.jacketEdge, [[-0.34, 1.82], [-0.02, 1.65], [-0.22, 1.28]], 0.226);
  addTriangle(root, 'Solapa_Derecha', mats.jacketEdge, [[0.34, 1.82], [0.02, 1.65], [0.22, 1.28]], 0.227);
  lineTube(root, 'Cierre_Metalico', [[0.015, 1.77, 0.234], [0.018, 1.54, 0.236], [0.015, 1.19, 0.232]], 0.012, mats.silver);
  for (let i = 0; i < 4; i++) ellipsoid(root, 'Diente_Cierre', mats.silver, [0.035, 1.65 - i * 0.095, 0.24], [0.018, 0.018, 0.012], 8);
  // Cuello alto visible: violeta en él, oscuro en ella.
  roundedBox(root, 'Cuello_Alto', isGirl ? mats.jacketEdge : mats.shirt, [0, 1.87, 0.025], [0.37, 0.2, 0.34], 0.065, 4);

  const outerArmSide = isGirl ? 1 : -1;
  const nearArmSide = isGirl ? -1 : 1;
  const armA = createArm(root, outerArmSide, `${name}_Brazo_Exterior`, { handPose: isGirl ? 'raised' : 'down' });
  const armB = createArm(root, nearArmSide, `${name}_Brazo_Interior`, { handPose: isGirl ? 'hip' : 'shoulder' });
  if (isGirl) {
    // Teléfono pequeño en la mano levantada, como guiño a la figura de referencia.
    const phone = new THREE.Group();
    phone.name = 'Telefono_Negro';
    phone.position.set(0.11, -0.39, 0.04);
    armA.forearm.add(phone);
    roundedBox(phone, 'Cuerpo_Telefono', mats.phone, [0, 0, 0], [0.15, 0.26, 0.035], 0.022, 4);
    roundedBox(phone, 'Pantalla_Telefono', new THREE.MeshStandardMaterial({ color: '#333b4a', roughness: 0.16, metalness: 0.25 }), [0, 0.01, 0.02], [0.12, 0.21, 0.008], 0.012, 3);
    ellipsoid(phone, 'Camara_Telefono', mats.silver, [0.045, 0.095, 0.027], [0.012, 0.012, 0.006], 8);
  } else {
    // Un pequeño colgante metálico que asoma bajo la chaqueta.
    const chain = makeMesh(root, new THREE.TorusGeometry(0.16, 0.012, 8, 32, Math.PI), mats.silver, 'Cadena', [0, 1.83, 0.2]);
    chain.rotation.x = Math.PI;
    ellipsoid(root, 'Dije_Metalico', mats.goldLight, [0.02, 1.58, 0.247], [0.055, 0.08, 0.025], 12);
  }

  const head = new THREE.Group();
  head.name = `${name}_Cabeza`;
  head.position.set(0, 2.35, 0.01);
  root.add(head);
  ellipsoid(head, 'Cabeza', mats.skin, [0, 0, 0], [0.56, 0.62, 0.49], 32);
  if (isGirl) addLongWavyHair(head); else addCurlyHair(head);
  addFace(head, isGirl);
  // Orejas visibles en los laterales de la cabeza.
  for (const side of [-1, 1]) ellipsoid(head, 'Oreja', mats.skin, [side * 0.53, -0.07, 0.01], [0.105, 0.15, 0.095], 16);

  return { root, head, armA, armB, isGirl, baseY };
}

createPedestal();
createDecorations();
const boy = createCharacter({ name: 'Figura_Masculina', isGirl: false, x: -0.48, scale: 1.0 });
const girl = createCharacter({ name: 'Figura_Femenina', isGirl: true, x: 0.48, scale: 0.88 });

// Composición frontal: la figura femenina queda claramente más baja.
// Se mantiene un gesto de pareja: él se acerca hacia ella y ella levanta el teléfono.
boy.armB.pivot.rotation.z = 0.8;
boy.armB.forearm.rotation.z = 0.88;
girl.armA.pivot.rotation.z = 1.48;
girl.armA.forearm.rotation.z = -0.28;
girl.head.rotation.z = -0.035;
boy.head.rotation.z = 0.025;

const clock = new THREE.Clock();
let animationPlaying = true;
let wavePulse = 0;
let gestureRequested = false;
let stageRotation = 0;

function resize() {
  const width = viewer.clientWidth;
  const height = viewer.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener('resize', resize);
resize();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;
  controls.update();
  controls.autoRotate = orbitToggle.checked;
  if (animationPlaying) {
    boy.root.position.y = boy.baseY + Math.sin(elapsed * 1.6) * 0.012;
    girl.root.position.y = girl.baseY + Math.sin(elapsed * 1.6 + 0.5) * 0.012;
    boy.head.rotation.z = 0.025 + Math.sin(elapsed * 1.15) * 0.018;
    girl.head.rotation.z = -0.035 + Math.sin(elapsed * 1.25 + 0.6) * 0.025;
    // Micro movimiento de saludo en la muñeca de la chica.
    girl.armA.forearm.rotation.z = -0.28 + Math.sin(elapsed * 3.2 + wavePulse) * 0.18;
    if (gestureRequested) {
      girl.armA.pivot.rotation.z = 1.48 + Math.sin(elapsed * 5.5) * 0.11;
      boy.head.rotation.x = Math.sin(elapsed * 2.1) * 0.035;
    } else {
      girl.armA.pivot.rotation.z = 1.48;
      boy.head.rotation.x = 0;
    }
  }
  renderer.render(scene, camera);
}
animate();
loading.classList.add('hidden');

playButton.addEventListener('click', () => {
  animationPlaying = !animationPlaying;
  playLabel.textContent = animationPlaying ? 'Pausar animación' : 'Reproducir animación';
  playIcon.textContent = animationPlaying ? 'Ⅱ' : '▶';
});
waveButton.addEventListener('click', () => {
  gestureRequested = !gestureRequested;
  waveButton.innerHTML = gestureRequested
    ? '<span class="button-icon">✦</span> Detener saludo'
    : '<span class="button-icon">✧</span> Hacer que saluden';
  if (!animationPlaying) {
    animationPlaying = true;
    playLabel.textContent = 'Pausar animación';
    playIcon.textContent = 'Ⅱ';
  }
});
resetViewButton.addEventListener('click', () => {
  camera.position.copy(initialCamera);
  controls.target.set(0, 1.48, 0);
  controls.update();
});

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function buildWaveClip() {
  const nodeName = girl.armA.forearm.name;
  const times = [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1];
  const values = [-0.28, -0.7, -0.05, -0.7, -0.05, -0.7, -0.28];
  const track = new THREE.NumberKeyframeTrack(`${nodeName}.rotation[z]`, times, values);
  return new THREE.AnimationClip('Saludo_Suave', 2.1, [track]);
}

exportButton.addEventListener('click', () => {
  const label = exportButton.innerHTML;
  exportButton.disabled = true;
  exportButton.innerHTML = '<span class="button-icon">…</span> Preparando GLB';
  const exporter = new GLTFExporter();
  exporter.parse(
    exportRoot,
    result => {
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      downloadBlob(blob, 'pareja-siempre-juntos.glb');
      exportButton.disabled = false;
      exportButton.innerHTML = label;
    },
    error => {
      console.error('No se pudo exportar el GLB:', error);
      alert('No se pudo exportar el modelo. Revisa la consola del navegador.');
      exportButton.disabled = false;
      exportButton.innerHTML = label;
    },
    { binary: true, animations: [buildWaveClip()], onlyVisible: true }
  );
});
