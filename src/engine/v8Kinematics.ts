export type EngineStroke = 'intake' | 'compression' | 'power' | 'exhaust';

export interface CylinderSpec {
  cylinderNumber: number; // 1..8
  bank: 'left' | 'right'; // left = 1,3,5,7 (+X in front view), right = 2,4,6,8 (-X in front view)
  journalIndex: number; // 0..3
  throwPhaseRad: number; // 0, π/2, 3π/2, π
  bankAngleRad: number; // +π/4 for left bank, -π/4 for right bank
  zOffset: number; // longitudinal Z position along crankshaft
  combustionTdcDeg: number; // 0, 90, 180, 270, 360, 450, 540, 630 in 720° cycle
}

export interface CylinderKinematicsState {
  cylinderNumber: number;
  crankPinX: number;
  crankPinY: number;
  wristPinX: number;
  wristPinY: number;
  rodMidX: number;
  rodMidY: number;
  rodAngleRad: number; // angle of connecting rod in XY plane (0 = pointing +Y)
  pistonTravelNormalized: number; // 0 at BDC, 1 at TDC
  stroke: EngineStroke;
  cycleDeg: number; // 0..720 relative to this cylinder's combustion TDC
  intakeValveLift: number; // 0..1
  exhaustValveLift: number; // 0..1
  combustionFlash: number; // 0..1
}

export const V8_CRANK_RADIUS = 0.29;
export const V8_CONROD_LENGTH = 0.92;
export const V8_BORE_RADIUS = 0.255;

// Classic 90° cross-plane V8 firing order: 1-8-4-3-6-5-7-2
export const V8_FIRING_ORDER = [1, 8, 4, 3, 6, 5, 7, 2] as const;

const JOURNAL_Z_POSITIONS = [1.05, 0.35, -0.35, -1.05] as const;
const JOURNAL_THROW_RAD = [0, Math.PI / 2, (3 * Math.PI) / 2, Math.PI] as const;
const BANK_PAIR_OFFSET_Z = 0.085; // Stagger between left & right con-rods sharing a crankpin

export const V8_CYLINDER_SPECS: CylinderSpec[] = [
  // Journal 1 (Front)
  {
    cylinderNumber: 1,
    bank: 'left',
    journalIndex: 0,
    throwPhaseRad: JOURNAL_THROW_RAD[0],
    bankAngleRad: Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[0] + BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 0,
  },
  {
    cylinderNumber: 2,
    bank: 'right',
    journalIndex: 0,
    throwPhaseRad: JOURNAL_THROW_RAD[0],
    bankAngleRad: -Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[0] - BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 630,
  },
  // Journal 2
  {
    cylinderNumber: 3,
    bank: 'left',
    journalIndex: 1,
    throwPhaseRad: JOURNAL_THROW_RAD[1],
    bankAngleRad: Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[1] + BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 270,
  },
  {
    cylinderNumber: 4,
    bank: 'right',
    journalIndex: 1,
    throwPhaseRad: JOURNAL_THROW_RAD[1],
    bankAngleRad: -Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[1] - BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 180,
  },
  // Journal 3
  {
    cylinderNumber: 5,
    bank: 'left',
    journalIndex: 2,
    throwPhaseRad: JOURNAL_THROW_RAD[2],
    bankAngleRad: Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[2] + BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 450,
  },
  {
    cylinderNumber: 6,
    bank: 'right',
    journalIndex: 2,
    throwPhaseRad: JOURNAL_THROW_RAD[2],
    bankAngleRad: -Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[2] - BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 360,
  },
  // Journal 4 (Rear)
  {
    cylinderNumber: 7,
    bank: 'left',
    journalIndex: 3,
    throwPhaseRad: JOURNAL_THROW_RAD[3],
    bankAngleRad: Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[3] + BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 540,
  },
  {
    cylinderNumber: 8,
    bank: 'right',
    journalIndex: 3,
    throwPhaseRad: JOURNAL_THROW_RAD[3],
    bankAngleRad: -Math.PI / 4,
    zOffset: JOURNAL_Z_POSITIONS[3] - BANK_PAIR_OFFSET_Z,
    combustionTdcDeg: 90,
  },
];

export function normalizeDeg720(deg: number): number {
  return ((deg % 720) + 720) % 720;
}

export function smoothCamLobeLift(angleInOpenWindowRad: number): number {
  // Smooth raised-cosine valve lift profile (0 at edges, 1 at peak)
  if (angleInOpenWindowRad <= 0 || angleInOpenWindowRad >= Math.PI) return 0;
  const s = Math.sin(angleInOpenWindowRad);
  return s * s;
}

/**
 * Evaluates exact 90° V8 slider-crank & 4-stroke valvetrain state for a cylinder.
 * `firingCycleRad` runs continuously (0..4π per complete 4-stroke cycle), where
 * `firingCycleRad = 0` corresponds to Cylinder 1 Combustion TDC.
 */
export function computeCylinderKinematics(
  spec: CylinderSpec,
  firingCycleRad: number,
  crankRadius = V8_CRANK_RADIUS,
  conrodLength = V8_CONROD_LENGTH
): CylinderKinematicsState {
  // Crankshaft base rotation: at firingCycleRad = 0, crankAngle = +π/4 so Cyl 1 (bank +π/4, throw 0) is at TDC
  const crankAngleRad = firingCycleRad + Math.PI / 4;
  const thetaPin = crankAngleRad + spec.throwPhaseRad;

  const crankPinX = crankRadius * Math.sin(thetaPin);
  const crankPinY = crankRadius * Math.cos(thetaPin);

  // Angle relative to this cylinder's bore axis
  const alpha = thetaPin - spec.bankAngleRad;
  const sinAlpha = Math.sin(alpha);
  const cosAlpha = Math.cos(alpha);

  const wristDist =
    crankRadius * cosAlpha +
    Math.sqrt(Math.max(0.0001, conrodLength * conrodLength - crankRadius * crankRadius * sinAlpha * sinAlpha));

  const sinBeta = Math.sin(spec.bankAngleRad);
  const cosBeta = Math.cos(spec.bankAngleRad);

  const wristPinX = wristDist * sinBeta;
  const wristPinY = wristDist * cosBeta;

  const rodMidX = 0.5 * (crankPinX + wristPinX);
  const rodMidY = 0.5 * (crankPinY + wristPinY);

  // Rod angle in XY plane: atan2(dx, dy) gives angle from +Y axis toward +X
  const dx = wristPinX - crankPinX;
  const dy = wristPinY - crankPinY;
  const rodAngleRad = -Math.atan2(dx, dy);

  const minWrist = conrodLength - crankRadius;
  const maxWrist = conrodLength + crankRadius;
  const pistonTravelNormalized = Math.max(0, Math.min(1, (wristDist - minWrist) / (maxWrist - minWrist)));

  // 720-degree 4-stroke cycle relative to this cylinder's combustion TDC:
  //   0°..180°   : Power (expansion)
  //   180°..360° : Exhaust
  //   360°..540° : Intake
  //   540°..720° : Compression
  const totalFiringDeg = (firingCycleRad * 180) / Math.PI;
  const cycleDeg = normalizeDeg720(totalFiringDeg - spec.combustionTdcDeg);

  let stroke: EngineStroke;
  if (cycleDeg < 180) {
    stroke = 'power';
  } else if (cycleDeg < 360) {
    stroke = 'exhaust';
  } else if (cycleDeg < 540) {
    stroke = 'intake';
  } else {
    stroke = 'compression';
  }

  // Valve lift profiles with slight realistic overlap around 360° TDC
  // Exhaust open: ~155°..375° (220° duration)
  let exhaustValveLift = 0;
  if (cycleDeg >= 155 && cycleDeg <= 375) {
    exhaustValveLift = smoothCamLobeLift(((cycleDeg - 155) / 220) * Math.PI);
  }

  // Intake open: ~345°..565° (220° duration)
  let intakeValveLift = 0;
  if (cycleDeg >= 345 && cycleDeg <= 565) {
    intakeValveLift = smoothCamLobeLift(((cycleDeg - 345) / 220) * Math.PI);
  }

  // Combustion plasma flash near 0°..55° (peaks around 10° ATDC)
  let combustionFlash = 0;
  if (cycleDeg >= 0 && cycleDeg <= 62) {
    combustionFlash = Math.pow(Math.sin((cycleDeg / 62) * Math.PI), 1.6);
  } else if (cycleDeg >= 714) {
    // Spark ignition lead 6° BTDC
    combustionFlash = ((cycleDeg - 714) / 6) * 0.45;
  }

  return {
    cylinderNumber: spec.cylinderNumber,
    crankPinX,
    crankPinY,
    wristPinX,
    wristPinY,
    rodMidX,
    rodMidY,
    rodAngleRad,
    pistonTravelNormalized,
    stroke,
    cycleDeg,
    intakeValveLift,
    exhaustValveLift,
    combustionFlash,
  };
}
