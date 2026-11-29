import * as THREE from 'three';

export interface V8MaterialSet {
  castAluminum: THREE.MeshStandardMaterial;
  cutawayBlock: THREE.MeshPhysicalMaterial;
  machinedBillet: THREE.MeshPhysicalMaterial;
  forgedSteel: THREE.MeshStandardMaterial;
  honedLiner: THREE.MeshStandardMaterial;
  pistonCrown: THREE.MeshStandardMaterial;
  pistonRing: THREE.MeshStandardMaterial;
  conrodBronze: THREE.MeshStandardMaterial;
  valveCoverRed: THREE.MeshPhysicalMaterial;
  valveCoverCutaway: THREE.MeshPhysicalMaterial;
  intakePlenumDark: THREE.MeshStandardMaterial;
  fuelRailAnodized: THREE.MeshStandardMaterial;
  exhaustHeader: THREE.MeshPhysicalMaterial;
  rubberBelt: THREE.MeshStandardMaterial;
  copperCoil: THREE.MeshStandardMaterial;
  ceramicInsulator: THREE.MeshStandardMaterial;
  chromeSteel: THREE.MeshStandardMaterial;
  flywheelSteel: THREE.MeshStandardMaterial;
  dynoFrame: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeNoiseBumpTexture(size: number, contrast: number, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(size, size);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const val = 128 + (Math.random() - 0.5) * contrast;
    const clamped = Math.max(0, Math.min(255, val));
    imgData.data[i] = clamped;
    imgData.data[i + 1] = clamped;
    imgData.data[i + 2] = clamped;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function makeBrushedMetalTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const tone = 110 + Math.floor(Math.random() * 38);
    ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeHonedCrosshatchTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#7e848c';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(220,226,234,0.35)';
  ctx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeBeltRibTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1d1f23';
  ctx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 16) {
    ctx.fillStyle = '#2d3138';
    ctx.fillRect(x, 0, 4, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

export function createV8Materials(maxAnisotropy: number, isSoftwareGl: boolean): V8MaterialSet {
  const castBump = makeNoiseBumpTexture(256, 70, 4, 4);
  const crinkleBump = makeNoiseBumpTexture(256, 130, 6, 6);
  const brushedBump = makeBrushedMetalTexture(256);
  const honedMap = makeHonedCrosshatchTexture(256);
  const beltMap = makeBeltRibTexture(128);

  [castBump, crinkleBump, brushedBump, honedMap, beltMap].forEach((tex) => {
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  });

  const castAluminum = new THREE.MeshStandardMaterial({
    color: 0xaab0b8,
    metalness: 0.72,
    roughness: 0.56,
    bumpMap: castBump,
    bumpScale: 0.008,
  });

  const cutawayBlock = new THREE.MeshPhysicalMaterial({
    color: 0x9aa4b2,
    metalness: 0.35,
    roughness: 0.22,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const machinedBillet = new THREE.MeshPhysicalMaterial({
    color: 0xd9dfe6,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    bumpMap: brushedBump,
    bumpScale: 0.004,
  });

  const forgedSteel = new THREE.MeshStandardMaterial({
    color: 0x5c626b,
    metalness: 0.88,
    roughness: 0.32,
    bumpMap: brushedBump,
    bumpScale: 0.005,
  });

  const honedLiner = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: honedMap,
    metalness: 0.85,
    roughness: 0.25,
    side: THREE.DoubleSide,
  });

  const pistonCrown = new THREE.MeshStandardMaterial({
    color: 0xcfd6de,
    metalness: 0.9,
    roughness: 0.24,
    bumpMap: brushedBump,
    bumpScale: 0.003,
  });

  const pistonRing = new THREE.MeshStandardMaterial({
    color: 0x2a2e35,
    metalness: 0.9,
    roughness: 0.28,
  });

  const conrodBronze = new THREE.MeshStandardMaterial({
    color: 0x7b6a58,
    metalness: 0.86,
    roughness: 0.36,
  });

  const valveCoverRed = new THREE.MeshPhysicalMaterial({
    color: 0x9f2321,
    metalness: 0.25,
    roughness: 0.58,
    clearcoat: 0.15,
    bumpMap: crinkleBump,
    bumpScale: 0.015,
  });

  const valveCoverCutaway = new THREE.MeshPhysicalMaterial({
    color: 0xb4302d,
    metalness: 0.2,
    roughness: 0.25,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });

  const intakePlenumDark = new THREE.MeshStandardMaterial({
    color: 0x262930,
    metalness: 0.45,
    roughness: 0.52,
    bumpMap: castBump,
    bumpScale: 0.006,
  });

  const fuelRailAnodized = new THREE.MeshStandardMaterial({
    color: 0x254978,
    metalness: 0.82,
    roughness: 0.24,
  });

  const exhaustHeader = new THREE.MeshPhysicalMaterial({
    color: 0xb99d7c,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2,
  });

  const rubberBelt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: beltMap,
    metalness: 0.08,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  const copperCoil = new THREE.MeshStandardMaterial({
    color: 0xb67242,
    metalness: 0.88,
    roughness: 0.26,
  });

  const ceramicInsulator = new THREE.MeshStandardMaterial({
    color: 0xf0eee9,
    metalness: 0.05,
    roughness: 0.3,
  });

  const chromeSteel = new THREE.MeshStandardMaterial({
    color: 0xe7ecf2,
    metalness: 0.96,
    roughness: 0.12,
  });

  const flywheelSteel = new THREE.MeshStandardMaterial({
    color: 0x767c85,
    metalness: 0.86,
    roughness: 0.34,
    bumpMap: brushedBump,
    bumpScale: 0.006,
  });

  const dynoFrame = new THREE.MeshStandardMaterial({
    color: 0x2a2f38,
    metalness: 0.55,
    roughness: 0.55,
  });

  const allMaterials: THREE.Material[] = [
    castAluminum,
    cutawayBlock,
    machinedBillet,
    forgedSteel,
    honedLiner,
    pistonCrown,
    pistonRing,
    conrodBronze,
    valveCoverRed,
    valveCoverCutaway,
    intakePlenumDark,
    fuelRailAnodized,
    exhaustHeader,
    rubberBelt,
    copperCoil,
    ceramicInsulator,
    chromeSteel,
    flywheelSteel,
    dynoFrame,
  ];

  const allTextures = [castBump, crinkleBump, brushedBump, honedMap, beltMap];

  return {
    castAluminum,
    cutawayBlock,
    machinedBillet,
    forgedSteel,
    honedLiner,
    pistonCrown,
    pistonRing,
    conrodBronze,
    valveCoverRed,
    valveCoverCutaway,
    intakePlenumDark,
    fuelRailAnodized,
    exhaustHeader,
    rubberBelt,
    copperCoil,
    ceramicInsulator,
    chromeSteel,
    flywheelSteel,
    dynoFrame,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
    },
  };
}
