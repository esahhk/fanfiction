import * as THREE from 'three';
import {
  V8_BORE_RADIUS,
  V8_CONROD_LENGTH,
  V8_CRANK_RADIUS,
  V8_CYLINDER_SPECS,
  computeCylinderKinematics,
} from './v8Kinematics';
import type { V8MaterialSet } from './v8Materials';

export interface EnginePartInfo {
  id: string;
  nameZh: string;
  nameEn: string;
  materialNote: string;
  description: string;
}

export interface V8EngineHandle {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  update: (deltaSec: number, rpm: number, isRunning: boolean, targetExplode: number, cutaway: boolean) => {
    firingCycleRad: number;
    currentExplode: number;
  };
  getPartInfo: (object: THREE.Object3D) => EnginePartInfo | null;
  dispose: () => void;
}

interface ExplodableGroup {
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

interface ValveAssembly {
  mesh: THREE.Group;
  basePos: THREE.Vector3;
  stemDirY: number; // -1 moves valve down into chamber
  springMesh: THREE.Mesh;
}

interface CylinderVisualUnit {
  specIndex: number;
  pistonGroup: THREE.Group;
  conrodGroup: THREE.Group;
  flashMesh: THREE.Mesh;
  flashMat: THREE.MeshBasicMaterial;
  intakeValves: ValveAssembly[];
  exhaustValves: ValveAssembly[];
}

const PART_CATALOG: Record<string, EnginePartInfo> = {
  block: {
    id: 'block',
    nameZh: '90° V8 铝合金缸体与铸铁缸套',
    nameEn: '90° V8 Die-Cast Cylinder Block & Honed Liners',
    materialNote: 'A356-T6 铸铝缸体 · 交叉网纹珩磨钢套',
    description: '左右两列气缸呈 90° 夹角对称排列，共 8 个气缸，底部配有高强度主轴承盖以承受曲轴高速运转载荷。',
  },
  crankshaft: {
    id: 'crankshaft',
    nameZh: '十字曲轴（Cross-Plane Crankshaft）',
    nameEn: '90° Cross-Plane Forged Steel Crankshaft',
    materialNote: '4340 锻造合金钢 · 90° 曲拐相位',
    description: '4 组曲拐呈 0°–90°–270°–180° 空间十字分布，配合泪滴形配重块抵消二阶往复惯性力，造就 V8 标志性的低沉煮水声浪。',
  },
  pistons: {
    id: 'pistons',
    nameZh: '锻造活塞与工字形连杆总成',
    nameEn: 'Forged Pistons & I-Beam Connecting Rods',
    materialNote: '2618 锻造铝活塞 · 三道活塞环 · 4340 锻钢连杆',
    description: '将燃烧膨胀推力通过活塞销与工字连杆转化为曲轴旋转扭矩，每组气缸伴随做功冲程产生蓝橙色爆燃脉冲。',
  },
  heads: {
    id: 'heads',
    nameZh: 'DOHC 四气门铝合金气缸盖',
    nameEn: 'DOHC 4-Valve Cylinder Heads',
    materialNote: 'CNC 精加工铝合金 · 每缸 4 气门（共 32 气门）',
    description: '每侧缸盖容纳进、排气双顶置凸轮轴、32 根气门与螺旋气门弹簧，实现高转速下的精准配气正时。',
  },
  camshafts: {
    id: 'camshafts',
    nameZh: '双顶置凸轮轴与配气机构',
    nameEn: 'Quad DOHC Camshafts & Valvetrain',
    materialNote: '冷激铸铁凸轮 · 曲轴 1/2 转速同步驱动',
    description: '进气与排气共 4 根凸轮轴以曲轴一半的转速旋转，卵形凸轮桃尖按 1-8-4-3-6-5-7-2 点火顺序精准顶开气门。',
  },
  valvecovers: {
    id: 'valvecovers',
    nameZh: '皱纹红镁铝合金气门室盖与点火线圈',
    nameEn: 'Crinkle-Red Valve Covers & Coil-on-Plug',
    materialNote: '压铸镁合金皱纹漆 · 独立高压点火线圈',
    description: '密封缸盖顶部润滑油路，顶部居中排列 8 支独立点火线圈与陶瓷火花塞，精准控制每缸压缩上止点点火。',
  },
  intake: {
    id: 'intake',
    nameZh: '上置稳压腔进气歧管与油轨',
    nameEn: 'Cross-Ram Intake Plenum, Throttle Body & Fuel Rails',
    materialNote: '轻量化复合材料稳压腔 · 阳极蓝 CNC 燃油导轨',
    description: '中央电子节气门引入新鲜空气，通过 8 根等长弯曲进气道分配至各缸，配合双侧高压油轨与喷油嘴形成混合气。',
  },
  exhaust: {
    id: 'exhaust',
    nameZh: '等长 4-合-1 不锈钢排气歧管',
    nameEn: 'Equal-Length 4-into-1 Tubular Exhaust Headers',
    materialNote: '耐高温薄壁不锈钢 / 因科镍合金热色管路',
    description: '每侧 4 根弯管先各自汇入 4-合-1 集气器以优化排气脉冲扫气效率，高温运行后呈古铜色氧化光泽。',
  },
  timing: {
    id: 'timing',
    nameZh: '前端正时齿轮组与附件皮带轮系',
    nameEn: 'Front Timing Drive, Pulleys & Alternator',
    materialNote: '谐波减振曲轴皮带轮 · 多楔带 · 发电机与水泵',
    description: '通过 1:2 齿比精确同步曲轴与四根凸轮轴相位，并由前端多楔带驱动冷却水泵与发电机。',
  },
  oilpan: {
    id: 'oilpan',
    nameZh: '带散热鳍片干/湿式油底壳',
    nameEn: 'Finned Cast Aluminum Oil Sump Pan',
    materialNote: '高压铸铝 · 底部导流散热鳍片',
    description: '封闭曲轴箱底部并储存机油，底面纵向散热鳍片借助车底气流降低高温机油温度。',
  },
  flywheel: {
    id: 'flywheel',
    nameZh: '轻量化钢制飞轮与起动机齿圈',
    nameEn: 'Machined Steel Flywheel & 60-Tooth Ring Gear',
    materialNote: '高碳铬钼钢 · 60 齿外缘启动齿圈',
    description: '连接曲轴后端与变速箱，利用转动惯量平顺输出动力，外缘齿圈与起动机啮合完成冷启动。',
  },
};

function tagPart(obj: THREE.Object3D, partId: string, interactables: THREE.Object3D[]): void {
  obj.userData.partId = partId;
  interactables.push(obj);
}

function createCounterweightGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.13, Math.PI * 0.15, Math.PI * 0.85, false);
  shape.lineTo(-0.32, -0.34);
  shape.absarc(0, -0.1, 0.36, Math.PI * 1.18, Math.PI * 1.82, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 18,
  });
  geo.center();
  return geo;
}

function createGearGeometry(
  innerRadius: number,
  pitchRadius: number,
  teeth: number,
  thickness: number,
  spokes = 0
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const toothDepth = Math.min(0.035, pitchRadius * 0.12);
  const outerR = pitchRadius + toothDepth * 0.5;
  const rootR = pitchRadius - toothDepth * 0.5;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.72;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    } else {
      shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    }
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  if (spokes > 0 && rootR - innerRadius > 0.08) {
    const holeRingR = (innerRadius + rootR) * 0.52;
    const holeR = Math.min((rootR - innerRadius) * 0.26, (Math.PI * holeRingR) / (spokes * 1.8));
    for (let s = 0; s < spokes; s++) {
      const sa = (s / spokes) * Math.PI * 2;
      const spHole = new THREE.Path();
      spHole.absarc(Math.cos(sa) * holeRingR, Math.sin(sa) * holeRingR, holeR, 0, Math.PI * 2, true);
      shape.holes.push(spHole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

function createValveCoverGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.37, -0.12);
  shape.lineTo(0.37, -0.12);
  shape.lineTo(0.35, -0.02);
  shape.lineTo(0.28, 0.14);
  shape.lineTo(0.11, 0.14);
  shape.lineTo(0.08, 0.06);
  shape.lineTo(-0.08, 0.06);
  shape.lineTo(-0.11, 0.14);
  shape.lineTo(-0.28, 0.14);
  shape.lineTo(-0.35, -0.02);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 2.92,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -1.46);
  return geo;
}

function createPlenumGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.32, -0.16);
  shape.lineTo(0.32, -0.16);
  shape.lineTo(0.36, -0.04);
  shape.lineTo(0.27, 0.16);
  shape.lineTo(-0.27, 0.16);
  shape.lineTo(-0.36, -0.04);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 2.52,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -1.26);
  return geo;
}

function createCamLobeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const baseR = 0.052;
  const noseR = 0.088;
  shape.absarc(0, 0, baseR, -Math.PI * 0.65, Math.PI * 0.65, false);
  shape.quadraticCurveTo(0, noseR * 1.18, Math.cos(Math.PI * 0.65) * baseR, Math.sin(Math.PI * 0.65) * baseR);
  // Actually let's point lobe nose along +Y cleanly:
  const lobe = new THREE.Shape();
  lobe.absarc(0, 0, baseR, Math.PI * 0.15, Math.PI * 0.85, true);
  lobe.quadraticCurveTo(-0.028, noseR * 1.15, 0, noseR);
  lobe.quadraticCurveTo(0.028, noseR * 1.15, Math.cos(Math.PI * 0.15) * baseR, Math.sin(Math.PI * 0.15) * baseR);
  lobe.closePath();

  const geo = new THREE.ExtrudeGeometry(lobe, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 14,
  });
  geo.translate(0, 0, -0.021);
  return geo;
}

function createConrodGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const len = V8_CONROD_LENGTH;
  // Center of big end at (0,0), small end at (0, len)
  shape.absarc(0, 0, 0.115, Math.PI * 1.12, Math.PI * 1.88, false);
  shape.lineTo(0.055, 0.14);
  shape.lineTo(0.042, len - 0.1);
  shape.absarc(0, len, 0.068, -Math.PI * 0.12, Math.PI * 1.12, false);
  shape.lineTo(-0.042, len - 0.1);
  shape.lineTo(-0.055, 0.14);
  shape.closePath();

  const bigHole = new THREE.Path();
  bigHole.absarc(0, 0, 0.072, 0, Math.PI * 2, true);
  shape.holes.push(bigHole);

  const smallHole = new THREE.Path();
  smallHole.absarc(0, len, 0.036, 0, Math.PI * 2, true);
  shape.holes.push(smallHole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.064,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.032);
  return geo;
}

function createHelicalSpringGeometry(radius: number, height: number, turns: number): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const totalSteps = turns * 12;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, totalSteps, 0.0085, 6, false);
}

function createBeltLoopGeometry(points2d: [number, number][], width: number, thickness: number): THREE.ExtrudeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points2d.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    true,
    'catmullrom',
    0.22
  );
  const sampled = curve.getPoints(96);
  const outer: THREE.Vector2[] = [];
  const inner: THREE.Vector2[] = [];

  for (let i = 0; i < sampled.length; i++) {
    const prev = sampled[(i - 1 + sampled.length) % sampled.length];
    const next = sampled[(i + 1) % sampled.length];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    // Outward normal
    const nx = ty / len;
    const ny = -tx / len;
    outer.push(new THREE.Vector2(sampled[i].x + nx * thickness * 0.5, sampled[i].y + ny * thickness * 0.5));
    inner.push(new THREE.Vector2(sampled[i].x - nx * thickness * 0.5, sampled[i].y - ny * thickness * 0.5));
  }

  const shape = new THREE.Shape();
  outer.forEach((p, idx) => (idx === 0 ? shape.moveTo(p.x, p.y) : shape.lineTo(p.x, p.y)));
  shape.closePath();

  const hole = new THREE.Path();
  inner.reverse().forEach((p, idx) => (idx === 0 ? hole.moveTo(p.x, p.y) : hole.lineTo(p.x, p.y)));
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -width * 0.5);
  return geo;
}

export function buildV8Engine(mats: V8MaterialSet): V8EngineHandle {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const tempMaterials: THREE.Material[] = [];
  const interactables: THREE.Object3D[] = [];
  const explodables: ExplodableGroup[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const registerExplodable = (
    group: THREE.Group,
    explodeOffset: THREE.Vector3
  ): THREE.Group => {
    explodables.push({
      group,
      basePos: group.position.clone(),
      explodeOffset,
    });
    return group;
  };

  // Engine mounts centered at y = 1.65 above dyno stand floor
  const engineOrigin = new THREE.Group();
  engineOrigin.position.set(0, 1.65, 0);
  root.add(engineOrigin);

  // =========================================================================
  // 0. DYNO TEST CRADLE / FLOOR GROUNDING (Static base)
  // =========================================================================
  const standGroup = new THREE.Group();
  const basePlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 0.1, 3.8)), mats.dynoFrame);
  basePlate.position.set(0, 0.05, 0);
  basePlate.receiveShadow = true;
  standGroup.add(basePlate);

  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.45, 0.16));
  const mountLocations: [number, number][] = [
    [-0.78, 0.95],
    [0.78, 0.95],
    [-0.78, -0.95],
    [0.78, -0.95],
  ];
  mountLocations.forEach(([x, z]) => {
    const leg = new THREE.Mesh(pillarGeo, mats.dynoFrame);
    leg.position.set(x, 0.78, z);
    leg.castShadow = true;
    standGroup.add(leg);

    const footPad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12)), mats.forgedSteel);
    footPad.position.set(x, 0.12, z);
    standGroup.add(footPad);
  });

  // Crossrails supporting engine mounts
  const railGeo = trackGeo(new THREE.BoxGeometry(1.7, 0.1, 0.16));
  [-0.95, 0.95].forEach((z) => {
    const rail = new THREE.Mesh(railGeo, mats.dynoFrame);
    rail.position.set(0, 1.42, z);
    standGroup.add(rail);
  });
  root.add(standGroup);

  // =========================================================================
  // 1. CRANKCASE & ENGINE BLOCK CORE + HONED CYLINDER SLEEVE BANKS
  // =========================================================================
  const blockCoreGroup = new THREE.Group();
  const blockCastMeshes: THREE.Mesh[] = [];

  // Lower crankcase skirt
  const skirtShape = new THREE.Shape();
  skirtShape.moveTo(-0.56, -0.34);
  skirtShape.lineTo(0.56, -0.34);
  skirtShape.lineTo(0.68, 0.18);
  skirtShape.lineTo(0.24, 0.56);
  skirtShape.lineTo(-0.24, 0.56);
  skirtShape.lineTo(-0.68, 0.18);
  skirtShape.closePath();

  const crankHollow = new THREE.Path();
  crankHollow.absarc(0, 0, 0.42, 0, Math.PI * 2, true);
  skirtShape.holes.push(crankHollow);

  const skirtGeo = trackGeo(
    new THREE.ExtrudeGeometry(skirtShape, {
      depth: 2.95,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
  );
  skirtGeo.translate(0, 0, -1.475);
  const skirtMesh = new THREE.Mesh(skirtGeo, mats.cutawayBlock);
  skirtMesh.castShadow = true;
  skirtMesh.receiveShadow = true;
  blockCoreGroup.add(skirtMesh);
  blockCastMeshes.push(skirtMesh);

  // 5 Main Bearing Caps along Z + external block stiffening ribs + oil filter
  const capGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.22, 0.14));
  [-1.4, -0.7, 0, 0.7, 1.4].forEach((z) => {
    const cap = new THREE.Mesh(capGeo, mats.forgedSteel);
    cap.position.set(0, -0.22, z);
    blockCoreGroup.add(cap);
  });

  const blockRibGeo = trackGeo(new THREE.BoxGeometry(1.38, 0.045, 0.06));
  [-1.05, -0.35, 0.35, 1.05].forEach((z) => {
    const rib = new THREE.Mesh(blockRibGeo, mats.castAluminum);
    rib.position.set(0, 0.02, z);
    blockCoreGroup.add(rib);
  });

  // Spin-on oil filter canister on lower front-right block skirt
  const oilFilterHousing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 18)).rotateZ(Math.PI / 3),
    mats.intakePlenumDark
  );
  oilFilterHousing.position.set(-0.74, -0.1, 0.85);
  blockCoreGroup.add(oilFilterHousing);

  tagPart(blockCoreGroup, 'block', interactables);
  engineOrigin.add(blockCoreGroup);

  // Separate Left & Right Cylinder Liner Banks (explode outward along ±45° bore axis!)
  const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.295, 0.295, 0.84, 24, 1, true));
  const sleeveOuterRimGeo = trackGeo(new THREE.RingGeometry(0.258, 0.305, 24));
  const blockBankCheekGeo = trackGeo(new THREE.BoxGeometry(0.66, 0.82, 2.94));

  const leftBankGroup = new THREE.Group();
  const rightBankGroup = new THREE.Group();

  // Outer cast-aluminum water jacket cheeks (toggleable cutaway!)
  const leftCheek = new THREE.Mesh(blockBankCheekGeo, mats.cutawayBlock);
  leftCheek.position.set(Math.sin(Math.PI / 4) * 0.98, Math.cos(Math.PI / 4) * 0.98, 0);
  leftCheek.rotation.z = -Math.PI / 4;
  leftBankGroup.add(leftCheek);
  blockCastMeshes.push(leftCheek);

  const rightCheek = new THREE.Mesh(blockBankCheekGeo, mats.cutawayBlock);
  rightCheek.position.set(Math.sin(-Math.PI / 4) * 0.98, Math.cos(-Math.PI / 4) * 0.98, 0);
  rightCheek.rotation.z = Math.PI / 4;
  rightBankGroup.add(rightCheek);
  blockCastMeshes.push(rightCheek);

  V8_CYLINDER_SPECS.forEach((spec) => {
    const targetBank = spec.bank === 'left' ? leftBankGroup : rightBankGroup;
    const sleeveHolder = new THREE.Group();
    const midDist = 0.98;
    sleeveHolder.position.set(
      Math.sin(spec.bankAngleRad) * midDist,
      Math.cos(spec.bankAngleRad) * midDist,
      spec.zOffset
    );
    sleeveHolder.rotation.z = -spec.bankAngleRad;

    const sleeve = new THREE.Mesh(sleeveGeo, mats.honedLiner);
    sleeveHolder.add(sleeve);

    const topRim = new THREE.Mesh(sleeveOuterRimGeo, mats.machinedBillet);
    topRim.rotation.x = -Math.PI / 2;
    topRim.position.y = 0.42;
    sleeveHolder.add(topRim);

    targetBank.add(sleeveHolder);
  });

  tagPart(leftBankGroup, 'block', interactables);
  tagPart(rightBankGroup, 'block', interactables);
  registerExplodable(leftBankGroup, new THREE.Vector3(0.42, 0.42, 0));
  registerExplodable(rightBankGroup, new THREE.Vector3(-0.42, 0.42, 0));
  engineOrigin.add(leftBankGroup, rightBankGroup);

  // =========================================================================
  // 2. CROSS-PLANE CRANKSHAFT (90° throws: 0, π/2, 3π/2, π)
  // =========================================================================
  const crankshaftAssembly = new THREE.Group();
  const crankshaftSpinGroup = new THREE.Group();

  const mainJournalGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 20));
  mainJournalGeo.rotateX(Math.PI / 2);
  [-1.4, -0.7, 0, 0.7, 1.4].forEach((z) => {
    const mj = new THREE.Mesh(mainJournalGeo, mats.chromeSteel);
    mj.position.set(0, 0, z);
    crankshaftSpinGroup.add(mj);
  });

  // Nose & rear flange
  const snout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.082, 0.09, 0.45, 18)).rotateX(Math.PI / 2), mats.forgedSteel);
  snout.position.set(0, 0, 1.62);
  crankshaftSpinGroup.add(snout);

  const rearFlange = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 20)).rotateX(Math.PI / 2), mats.forgedSteel);
  rearFlange.position.set(0, 0, -1.62);
  crankshaftSpinGroup.add(rearFlange);

  const cwGeo = trackGeo(createCounterweightGeometry());
  const crankPinGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.34, 18));
  crankPinGeo.rotateX(Math.PI / 2);

  const journalZ = [1.05, 0.35, -0.35, -1.05];
  const throwPhases = [0, Math.PI / 2, (3 * Math.PI) / 2, Math.PI];

  journalZ.forEach((z, idx) => {
    const phase = throwPhases[idx];
    const throwHolder = new THREE.Group();
    throwHolder.position.set(0, 0, z);
    // Rotation around Z by -phase places +Y throw at (R*sin(phase), R*cos(phase))
    throwHolder.rotation.z = -phase;

    const pin = new THREE.Mesh(crankPinGeo, mats.chromeSteel);
    pin.position.set(0, V8_CRANK_RADIUS, 0);
    throwHolder.add(pin);

    // Pair of counterweights flanking each crankpin
    [-0.21, 0.21].forEach((dz) => {
      const cw = new THREE.Mesh(cwGeo, mats.forgedSteel);
      cw.position.set(0, 0.05, dz);
      throwHolder.add(cw);
    });

    crankshaftSpinGroup.add(throwHolder);
  });

  crankshaftAssembly.add(crankshaftSpinGroup);
  tagPart(crankshaftAssembly, 'crankshaft', interactables);
  engineOrigin.add(crankshaftAssembly);

  // =========================================================================
  // 3. 8 PISTONS, RINGS, WRIST PINS & CONNECTING RODS
  // =========================================================================
  const pistonsGroup = new THREE.Group();
  const pistonBodyGeo = trackGeo(new THREE.CylinderGeometry(V8_BORE_RADIUS - 0.008, V8_BORE_RADIUS - 0.012, 0.28, 24));
  const pistonCrownRimGeo = trackGeo(new THREE.CylinderGeometry(V8_BORE_RADIUS - 0.025, V8_BORE_RADIUS - 0.01, 0.025, 24));
  const ringGeo = trackGeo(new THREE.TorusGeometry(V8_BORE_RADIUS - 0.006, 0.009, 8, 24));
  ringGeo.rotateX(Math.PI / 2);
  const wristPinGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.36, 14));
  wristPinGeo.rotateX(Math.PI / 2);
  const conrodGeo = trackGeo(createConrodGeometry());
  const capBoltGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.09, 6));
  const flashSphereGeo = trackGeo(new THREE.SphereGeometry(0.18, 12, 10));

  // =========================================================================
  // 4. CYLINDER HEADS, CAMSHAFTS, 32 VALVES & VALVE COVERS (Left & Right)
  // =========================================================================
  const leftHeadGroup = new THREE.Group();
  const rightHeadGroup = new THREE.Group();
  const leftCamGroup = new THREE.Group();
  const rightCamGroup = new THREE.Group();
  const leftCoverGroup = new THREE.Group();
  const rightCoverGroup = new THREE.Group();

  const headCastingGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.44, 2.98));
  const camShaftBarGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 2.92, 16));
  camShaftBarGeo.rotateX(Math.PI / 2);
  const camLobeGeo = trackGeo(createCamLobeGeometry());
  const valveStemGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 10));
  const valveHeadGeo = trackGeo(new THREE.ConeGeometry(0.052, 0.028, 14));
  const springGeo = trackGeo(createHelicalSpringGeometry(0.034, 0.14, 5));
  const retainerGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 14));
  const sparkPlugBodyGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10));
  const coilPackTopGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.08, 0.11));

  // Sculpted chamfered valve cover shell + perimeter flange bolts
  const valveCoverGeo = trackGeo(createValveCoverGeometry());
  const valveCoverBoltGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 6));
  const oilCapGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16));

  const camSpinMeshes: { mesh: THREE.Group; phaseOffset: number }[] = [];
  const valveCoverMeshes: THREE.Mesh[] = [];

  const setupBankHead = (bank: 'left' | 'right', bankAngle: number) => {
    const headGroup = bank === 'left' ? leftHeadGroup : rightHeadGroup;
    const camGroup = bank === 'left' ? leftCamGroup : rightCamGroup;
    const coverGroup = bank === 'left' ? leftCoverGroup : rightCoverGroup;

    // Orient the bank groups along ±45°
    [headGroup, camGroup, coverGroup].forEach((g) => {
      g.rotation.z = -bankAngle;
    });

    // Cylinder head casting (at y = 1.62 in rotated bank space)
    const headBody = new THREE.Mesh(headCastingGeo, mats.castAluminum);
    headBody.position.set(0, 1.62, 0);
    headBody.castShadow = true;
    headGroup.add(headBody);

    // 4 Camshafts (2 per bank: intake on V-valley side, exhaust on outer side)
    const intakeX = bank === 'left' ? -0.17 : 0.17;
    const exhaustX = -intakeX;

    [intakeX, exhaustX].forEach((cx, camIdx) => {
      const camShaft = new THREE.Group();
      camShaft.position.set(cx, 1.96, 0);
      const bar = new THREE.Mesh(camShaftBarGeo, mats.forgedSteel);
      camShaft.add(bar);

      // Add 2 cam lobes per cylinder along this camshaft
      const bankCyls = V8_CYLINDER_SPECS.filter((s) => s.bank === bank);
      bankCyls.forEach((spec) => {
        // Peak lift angle in 720° cycle: exhaust ~265°, intake ~455°
        const peakCycleDeg = camIdx === 0 ? 455 : 265;
        // Total firing deg at peak = spec.combustionTdcDeg + peakCycleDeg
        // Cam rotates at +0.5 * firingCycleRad around Z (-camAngle)
        const lobeAngleRad = ((spec.combustionTdcDeg + peakCycleDeg) * 0.5 * Math.PI) / 180;
        [-0.08, 0.08].forEach((dz) => {
          const lobe = new THREE.Mesh(camLobeGeo, mats.chromeSteel);
          lobe.position.set(0, 0, spec.zOffset + dz);
          // Point nose toward -Y (down to valve) when firingCycleRad reaches peak
          lobe.rotation.z = Math.PI + lobeAngleRad;
          camShaft.add(lobe);
        });
      });

      camGroup.add(camShaft);
      camSpinMeshes.push({ mesh: camShaft, phaseOffset: 0 });
    });

    // Valve cover sitting at y = 2.08
    const coverMesh = new THREE.Mesh(valveCoverGeo, mats.valveCoverRed);
    coverMesh.position.set(0, 2.08, 0);
    coverMesh.castShadow = true;
    coverGroup.add(coverMesh);
    valveCoverMeshes.push(coverMesh);

    // Perimeter M6 valve cover flange bolts (InstancedMesh)
    const vcBolts = new THREE.InstancedMesh(valveCoverBoltGeo, mats.chromeSteel, 10);
    const vcDummy = new THREE.Object3D();
    let bIdx = 0;
    [-0.33, 0.33].forEach((bx) => {
      [-1.3, -0.65, 0, 0.65, 1.3].forEach((bz) => {
        vcDummy.position.set(bx, 1.98, bz);
        vcDummy.updateMatrix();
        vcBolts.setMatrixAt(bIdx++, vcDummy.matrix);
      });
    });
    vcBolts.instanceMatrix.needsUpdate = true;
    coverGroup.add(vcBolts);

    // Machined oil cap on front of valve cover
    if (bank === 'left') {
      const cap = new THREE.Mesh(oilCapGeo, mats.machinedBillet);
      cap.position.set(-0.2, 2.24, 1.18);
      coverGroup.add(cap);
    }

    // Spark plugs + coil packs (4 per bank)
    V8_CYLINDER_SPECS.filter((s) => s.bank === bank).forEach((spec) => {
      const plug = new THREE.Mesh(sparkPlugBodyGeo, mats.ceramicInsulator);
      plug.position.set(0, 1.68, spec.zOffset);
      headGroup.add(plug);

      const coil = new THREE.Mesh(coilPackTopGeo, mats.intakePlenumDark);
      coil.position.set(0, 2.24, spec.zOffset);
      coverGroup.add(coil);

      const coilCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.025, 0.06)), mats.valveCoverRed);
      coilCap.position.set(0, 2.29, spec.zOffset);
      coverGroup.add(coilCap);
    });
  };

  setupBankHead('left', Math.PI / 4);
  setupBankHead('right', -Math.PI / 4);

  // Build individual CylinderVisualUnits (Pistons + Conrods + 4 Valves + Combustion Flash)
  const cylinderUnits: CylinderVisualUnit[] = [];

  V8_CYLINDER_SPECS.forEach((spec, idx) => {
    // Piston
    const pistonGroup = new THREE.Group();
    const pBody = new THREE.Mesh(pistonBodyGeo, mats.pistonCrown);
    pBody.position.set(0, -0.02, 0);
    pistonGroup.add(pBody);

    const pDome = new THREE.Mesh(pistonCrownRimGeo, mats.machinedBillet);
    pDome.position.set(0, 0.13, 0);
    pistonGroup.add(pDome);

    [0.095, 0.06, 0.025].forEach((ry) => {
      const ring = new THREE.Mesh(ringGeo, mats.pistonRing);
      ring.position.set(0, ry, 0);
      pistonGroup.add(ring);
    });

    const wPin = new THREE.Mesh(wristPinGeo, mats.chromeSteel);
    pistonGroup.add(wPin);
    pistonGroup.position.z = spec.zOffset;
    pistonGroup.rotation.z = -spec.bankAngleRad;
    pistonsGroup.add(pistonGroup);

    // Connecting Rod
    const conrodGroup = new THREE.Group();
    const rodMesh = new THREE.Mesh(conrodGeo, mats.conrodBronze);
    conrodGroup.add(rodMesh);

    [-0.092, 0.092].forEach((bx) => {
      const bolt = new THREE.Mesh(capBoltGeo, mats.chromeSteel);
      bolt.position.set(bx, -0.05, 0);
      conrodGroup.add(bolt);
    });
    conrodGroup.position.z = spec.zOffset;
    pistonsGroup.add(conrodGroup);

    // Combustion Plasma Flash orb positioned right under the head deck
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xff8a2b,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    tempMaterials.push(flashMat);
    const flashMesh = new THREE.Mesh(flashSphereGeo, flashMat);
    const flashDist = 1.33;
    flashMesh.position.set(
      Math.sin(spec.bankAngleRad) * flashDist,
      Math.cos(spec.bankAngleRad) * flashDist,
      spec.zOffset
    );
    pistonsGroup.add(flashMesh);

    // 4 Valves per cylinder inside the head (2 intake, 2 exhaust)
    const camGroup = spec.bank === 'left' ? leftCamGroup : rightCamGroup;
    const intakeX = spec.bank === 'left' ? -0.15 : 0.15;
    const exhaustX = -intakeX;

    const makeValvePair = (vx: number): ValveAssembly[] => {
      return [-0.08, 0.08].map((dz) => {
        const valveRoot = new THREE.Group();
        valveRoot.position.set(vx, 1.66, spec.zOffset + dz);
        valveRoot.rotation.z = vx < 0 ? 0.16 : -0.16;

        const stem = new THREE.Mesh(valveStemGeo, mats.chromeSteel);
        valveRoot.add(stem);

        const head = new THREE.Mesh(valveHeadGeo, mats.forgedSteel);
        head.position.set(0, -0.17, 0);
        valveRoot.add(head);

        const retainer = new THREE.Mesh(retainerGeo, mats.machinedBillet);
        retainer.position.set(0, 0.15, 0);
        valveRoot.add(retainer);

        const spring = new THREE.Mesh(springGeo, mats.forgedSteel);
        spring.position.set(0, 0.01, 0);
        valveRoot.add(spring);

        camGroup.add(valveRoot);
        return {
          mesh: valveRoot,
          basePos: valveRoot.position.clone(),
          stemDirY: -1,
          springMesh: spring,
        };
      });
    };

    cylinderUnits.push({
      specIndex: idx,
      pistonGroup,
      conrodGroup,
      flashMesh,
      flashMat,
      intakeValves: makeValvePair(intakeX),
      exhaustValves: makeValvePair(exhaustX),
    });
  });

  tagPart(pistonsGroup, 'pistons', interactables);
  engineOrigin.add(pistonsGroup);

  tagPart(leftHeadGroup, 'heads', interactables);
  tagPart(rightHeadGroup, 'heads', interactables);
  tagPart(leftCamGroup, 'camshafts', interactables);
  tagPart(rightCamGroup, 'camshafts', interactables);
  tagPart(leftCoverGroup, 'valvecovers', interactables);
  tagPart(rightCoverGroup, 'valvecovers', interactables);

  // Explode along bank axes (±45°)
  const bankOutLeft = new THREE.Vector3(Math.sin(Math.PI / 4), Math.cos(Math.PI / 4), 0);
  const bankOutRight = new THREE.Vector3(Math.sin(-Math.PI / 4), Math.cos(-Math.PI / 4), 0);

  registerExplodable(leftHeadGroup, bankOutLeft.clone().multiplyScalar(0.84));
  registerExplodable(rightHeadGroup, bankOutRight.clone().multiplyScalar(0.84));
  registerExplodable(leftCamGroup, bankOutLeft.clone().multiplyScalar(1.36));
  registerExplodable(rightCamGroup, bankOutRight.clone().multiplyScalar(1.36));
  registerExplodable(leftCoverGroup, bankOutLeft.clone().multiplyScalar(1.86));
  registerExplodable(rightCoverGroup, bankOutRight.clone().multiplyScalar(1.86));

  engineOrigin.add(
    leftHeadGroup,
    rightHeadGroup,
    leftCamGroup,
    rightCamGroup,
    leftCoverGroup,
    rightCoverGroup
  );

  // =========================================================================
  // 5. INTAKE MANIFOLD, THROTTLE BODY & BILLET FUEL RAILS
  // =========================================================================
  const intakeGroup = new THREE.Group();
  const plenumMesh = new THREE.Mesh(trackGeo(createPlenumGeometry()), mats.intakePlenumDark);
  plenumMesh.position.set(0, 1.88, 0);
  plenumMesh.castShadow = true;
  intakeGroup.add(plenumMesh);

  // Plenum fins
  const finGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.03, 0.06));
  for (let z = -1.0; z <= 1.0; z += 0.33) {
    const fin = new THREE.Mesh(finGeo, mats.machinedBillet);
    fin.position.set(0, 2.055, z);
    intakeGroup.add(fin);
  }

  // Throttle Body & Cone Air Horn at front
  const throttleBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.22, 0.32, 24)).rotateX(Math.PI / 2),
    mats.machinedBillet
  );
  throttleBody.position.set(0, 1.88, 1.44);
  intakeGroup.add(throttleBody);

  const butterflyPlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 20)), mats.copperCoil);
  butterflyPlate.position.set(0, 1.88, 1.56);
  butterflyPlate.rotation.z = Math.PI / 2;
  butterflyPlate.rotation.y = 0.45;
  intakeGroup.add(butterflyPlate);

  // 8 Curved Intake Runners & 2 Billet Fuel Rails
  [-0.5, 0.5].forEach((rx) => {
    const rail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 2.65, 14)).rotateX(Math.PI / 2), mats.fuelRailAnodized);
    rail.position.set(rx, 1.58, 0);
    intakeGroup.add(rail);
  });

  V8_CYLINDER_SPECS.forEach((spec) => {
    const sign = spec.bank === 'left' ? 1 : -1;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.28, 1.86, spec.zOffset),
      new THREE.Vector3(sign * 0.54, 1.72, spec.zOffset),
      new THREE.Vector3(sign * 0.72, 1.38, spec.zOffset),
    ]);
    const runner = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 14, 0.078, 12, false)), mats.intakePlenumDark);
    intakeGroup.add(runner);
  });

  tagPart(intakeGroup, 'intake', interactables);
  registerExplodable(intakeGroup, new THREE.Vector3(0, 1.12, 0));
  engineOrigin.add(intakeGroup);

  // =========================================================================
  // 6. DUAL 4-INTO-1 TUBULAR EXHAUST HEADERS
  // =========================================================================
  const leftExhaustGroup = new THREE.Group();
  const rightExhaustGroup = new THREE.Group();

  const buildBankExhaust = (bank: 'left' | 'right', targetGroup: THREE.Group) => {
    const s = bank === 'left' ? 1 : -1;
    const collectorPos = new THREE.Vector3(s * 1.72, -0.08, -0.78);

    V8_CYLINDER_SPECS.filter((c) => c.bank === bank).forEach((spec) => {
      const start = new THREE.Vector3(s * 1.32, 0.88, spec.zOffset);
      const mid1 = new THREE.Vector3(s * 1.82, 0.72, spec.zOffset);
      const mid2 = new THREE.Vector3(s * 1.84, 0.25, (spec.zOffset + collectorPos.z) * 0.5);
      const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, collectorPos]);
      const tube = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 22, 0.068, 12, false)), mats.exhaustHeader);
      tube.castShadow = true;
      targetGroup.add(tube);

      // Exhaust flange at head port
      const flange = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.18, 0.04)), mats.forgedSteel);
      flange.position.copy(start);
      flange.rotation.z = -spec.bankAngleRad;
      flange.rotation.y = Math.PI / 2;
      targetGroup.add(flange);
    });

    // 4-into-1 Collector cone, V-band clamp & short downpipe
    const collector = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.105, 0.148, 0.42, 18)).rotateX(Math.PI / 2),
      mats.exhaustHeader
    );
    collector.position.set(collectorPos.x, collectorPos.y, collectorPos.z - 0.22);
    targetGroup.add(collector);

    const vBand = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.115, 0.018, 8, 22)),
      mats.chromeSteel
    );
    vBand.position.set(collectorPos.x, collectorPos.y, collectorPos.z - 0.44);
    targetGroup.add(vBand);

    const tailPipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.102, 0.102, 0.36, 18)).rotateX(Math.PI / 2),
      mats.exhaustHeader
    );
    tailPipe.position.set(collectorPos.x, collectorPos.y, collectorPos.z - 0.62);
    targetGroup.add(tailPipe);
  };

  buildBankExhaust('left', leftExhaustGroup);
  buildBankExhaust('right', rightExhaustGroup);

  tagPart(leftExhaustGroup, 'exhaust', interactables);
  tagPart(rightExhaustGroup, 'exhaust', interactables);
  registerExplodable(leftExhaustGroup, new THREE.Vector3(1.05, -0.08, 0));
  registerExplodable(rightExhaustGroup, new THREE.Vector3(-1.05, -0.08, 0));
  engineOrigin.add(leftExhaustGroup, rightExhaustGroup);

  // =========================================================================
  // 7. FRONT TIMING DRIVE, PULLEYS, ALTERNATOR & SERPENTINE BELT
  // =========================================================================
  const timingGroup = new THREE.Group();
  const timingSpinPulleys: { mesh: THREE.Object3D; ratio: number }[] = [];

  const crankPulleyGeo = trackGeo(createGearGeometry(0.06, 0.22, 24, 0.09, 5));
  const crankPulley = new THREE.Mesh(crankPulleyGeo, mats.machinedBillet);
  crankPulley.position.set(0, 0, 1.72);
  timingGroup.add(crankPulley);
  timingSpinPulleys.push({ mesh: crankPulley, ratio: 1 });

  // Cam sprockets (2:1 ratio => 0.5x crank speed, 5 billet spokes)
  const camGearGeo = trackGeo(createGearGeometry(0.05, 0.22, 32, 0.06, 5));
  const camGearPositions: [number, number][] = [
    [1.26, 1.48],
    [1.50, 1.24],
    [-1.26, 1.48],
    [-1.50, 1.24],
  ];
  camGearPositions.forEach(([x, y]) => {
    const cg = new THREE.Mesh(camGearGeo, mats.forgedSteel);
    cg.position.set(x, y, 1.62);
    timingGroup.add(cg);
    timingSpinPulleys.push({ mesh: cg, ratio: 0.5 });
  });

  // Water pump center pulley + Alternator pulley
  const wpPulley = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 22)).rotateX(Math.PI / 2), mats.machinedBillet);
  wpPulley.position.set(0, 0.62, 1.72);
  timingGroup.add(wpPulley);
  timingSpinPulleys.push({ mesh: wpPulley, ratio: 1.25 });

  const altBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 18)).rotateX(Math.PI / 2), mats.castAluminum);
  altBody.position.set(-0.62, 0.42, 1.54);
  timingGroup.add(altBody);

  const altPulley = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16)).rotateX(Math.PI / 2), mats.chromeSteel);
  altPulley.position.set(-0.62, 0.42, 1.72);
  timingGroup.add(altPulley);
  timingSpinPulleys.push({ mesh: altPulley, ratio: 2.0 });

  // Serpentine & Timing Belt Loop
  const beltGeo = trackGeo(
    createBeltLoopGeometry(
      [
        [0, -0.22],
        [0.24, 0.05],
        [1.58, 1.15],
        [1.36, 1.62],
        [0, 0.78],
        [-1.36, 1.62],
        [-1.58, 1.15],
        [-0.73, 0.42],
        [-0.22, -0.05],
      ],
      0.075,
      0.032
    )
  );
  const beltMesh = new THREE.Mesh(beltGeo, mats.rubberBelt);
  beltMesh.position.set(0, 0, 1.68);
  timingGroup.add(beltMesh);

  tagPart(timingGroup, 'timing', interactables);
  registerExplodable(timingGroup, new THREE.Vector3(0, 0, 1.05));
  engineOrigin.add(timingGroup);

  // =========================================================================
  // 8. OIL PAN (BOTTOM SUMP)
  // =========================================================================
  const oilPanGroup = new THREE.Group();
  const sumpMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.08, 0.34, 2.86)), mats.castAluminum);
  sumpMain.position.set(0, -0.54, 0);
  sumpMain.castShadow = true;
  oilPanGroup.add(sumpMain);

  const deepSump = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.24, 1.35)), mats.castAluminum);
  deepSump.position.set(0, -0.78, -0.52);
  oilPanGroup.add(deepSump);

  // Cooling fins underneath
  const panFinGeo = trackGeo(new THREE.BoxGeometry(0.03, 0.06, 2.65));
  for (let fx = -0.4; fx <= 0.4; fx += 0.16) {
    const fin = new THREE.Mesh(panFinGeo, mats.machinedBillet);
    fin.position.set(fx, -0.72, 0);
    oilPanGroup.add(fin);
  }

  tagPart(oilPanGroup, 'oilpan', interactables);
  registerExplodable(oilPanGroup, new THREE.Vector3(0, -0.78, 0));
  engineOrigin.add(oilPanGroup);

  // =========================================================================
  // 9. REAR FLYWHEEL WITH 60-TOOTH RING GEAR
  // =========================================================================
  const flywheelGroup = new THREE.Group();
  const flywheelSpin = new THREE.Group();
  flywheelSpin.position.set(0, 0, -1.72);

  const flywheelDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 36)).rotateX(Math.PI / 2),
    mats.flywheelSteel
  );
  flywheelSpin.add(flywheelDisc);

  const ringGear = new THREE.Mesh(trackGeo(createGearGeometry(0.61, 0.68, 60, 0.06)), mats.forgedSteel);
  flywheelSpin.add(ringGear);

  // 8 Flywheel Center Bolts (InstancedMesh)
  const fwBoltGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 6)).rotateX(Math.PI / 2);
  const fwBolts = new THREE.InstancedMesh(fwBoltGeo, mats.chromeSteel, 8);
  const boltDummy = new THREE.Object3D();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    boltDummy.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.14, -0.045);
    boltDummy.updateMatrix();
    fwBolts.setMatrixAt(i, boltDummy.matrix);
  }
  fwBolts.instanceMatrix.needsUpdate = true;
  flywheelSpin.add(fwBolts);

  flywheelGroup.add(flywheelSpin);
  tagPart(flywheelGroup, 'flywheel', interactables);
  registerExplodable(flywheelGroup, new THREE.Vector3(0, 0, -1.0));
  engineOrigin.add(flywheelGroup);

  // =========================================================================
  // STATE & UPDATE LOOP
  // =========================================================================
  let firingCycleRad = 0;
  let currentExplode = 0;
  let lastCutaway: boolean | null = null;

  const setCutawayState = (cutaway: boolean) => {
    if (lastCutaway === cutaway) return;
    lastCutaway = cutaway;
    blockCastMeshes.forEach((m) => {
      m.material = cutaway ? mats.cutawayBlock : mats.castAluminum;
    });
    valveCoverMeshes.forEach((m) => {
      m.material = cutaway ? mats.valveCoverCutaway : mats.valveCoverRed;
    });
  };

  setCutawayState(true);

  const update = (
    deltaSec: number,
    rpm: number,
    isRunning: boolean,
    targetExplode: number,
    cutaway: boolean
  ) => {
    setCutawayState(cutaway);

    // Smooth exponential damping for exploded-view separation
    currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7.5, deltaSec);
    for (let i = 0; i < explodables.length; i++) {
      const item = explodables[i];
      item.group.position.copy(item.basePos).addScaledVector(item.explodeOffset, currentExplode);
    }

    // Advance crankshaft & valvetrain rotation
    if (isRunning) {
      // Visual angular speed scaled cleanly so 800-7500 RPM feels visceral yet trackable
      const visualRps = (rpm / 60) * 0.35;
      firingCycleRad += deltaSec * visualRps * Math.PI * 2;
    }

    // Spin crankshaft: crankAngleRad = firingCycleRad + π/4 (rotated around Z negatively in Three.js)
    const crankAngleRad = firingCycleRad + Math.PI / 4;
    crankshaftSpinGroup.rotation.z = -crankAngleRad;
    flywheelSpin.rotation.z = -crankAngleRad;

    // Spin timing pulleys
    for (let i = 0; i < timingSpinPulleys.length; i++) {
      const p = timingSpinPulleys[i];
      p.mesh.rotation.z = -crankAngleRad * p.ratio;
    }

    // Spin 4 DOHC camshafts at exact 0.5x crank speed
    for (let i = 0; i < camSpinMeshes.length; i++) {
      camSpinMeshes[i].mesh.rotation.z = -firingCycleRad * 0.5;
    }

    // Update all 8 pistons, connecting rods, 32 valves & combustion plasma flashes
    for (let i = 0; i < cylinderUnits.length; i++) {
      const unit = cylinderUnits[i];
      const spec = V8_CYLINDER_SPECS[unit.specIndex];
      const kin = computeCylinderKinematics(spec, firingCycleRad);

      unit.pistonGroup.position.x = kin.wristPinX;
      unit.pistonGroup.position.y = kin.wristPinY;

      unit.conrodGroup.position.x = kin.crankPinX;
      unit.conrodGroup.position.y = kin.crankPinY;
      unit.conrodGroup.rotation.z = kin.rodAngleRad;

      // Combustion flash glow
      if (kin.combustionFlash > 0.02) {
        unit.flashMesh.visible = true;
        unit.flashMat.opacity = kin.combustionFlash * 0.88;
        const s = 0.75 + kin.combustionFlash * 0.65;
        unit.flashMesh.scale.set(s, s, s);
      } else {
        unit.flashMesh.visible = false;
      }

      // Actuate intake & exhaust valves + compress valve springs
      const intakeDrop = kin.intakeValveLift * 0.075;
      for (let v = 0; v < unit.intakeValves.length; v++) {
        const va = unit.intakeValves[v];
        va.mesh.position.y = va.basePos.y + va.stemDirY * intakeDrop;
        va.springMesh.scale.y = Math.max(0.55, 1 - kin.intakeValveLift * 0.35);
      }

      const exhaustDrop = kin.exhaustValveLift * 0.075;
      for (let v = 0; v < unit.exhaustValves.length; v++) {
        const va = unit.exhaustValves[v];
        va.mesh.position.y = va.basePos.y + va.stemDirY * exhaustDrop;
        va.springMesh.scale.y = Math.max(0.55, 1 - kin.exhaustValveLift * 0.35);
      }
    }

    return {
      firingCycleRad,
      currentExplode,
    };
  };

  const getPartInfo = (object: THREE.Object3D): EnginePartInfo | null => {
    let cur: THREE.Object3D | null = object;
    while (cur) {
      if (typeof cur.userData.partId === 'string') {
        return PART_CATALOG[cur.userData.partId] ?? null;
      }
      cur = cur.parent;
    }
    return null;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    tempMaterials.forEach((m) => m.dispose());
  };

  return {
    root,
    interactables,
    update,
    getPartInfo,
    dispose,
  };
}
