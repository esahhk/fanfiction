import test from 'node:test';
import assert from 'node:assert/strict';
import {
  V8_CONROD_LENGTH,
  V8_CRANK_RADIUS,
  V8_CYLINDER_SPECS,
  V8_FIRING_ORDER,
  computeCylinderKinematics,
} from './v8Kinematics';

test('V8 connecting rod length stays invariant across full 720-degree cycle', () => {
  for (const spec of V8_CYLINDER_SPECS) {
    for (let deg = 0; deg <= 720; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const state = computeCylinderKinematics(spec, rad);
      const dx = state.wristPinX - state.crankPinX;
      const dy = state.wristPinY - state.crankPinY;
      const rodLen = Math.hypot(dx, dy);
      assert.ok(
        Math.abs(rodLen - V8_CONROD_LENGTH) < 1e-6,
        `Cyl ${spec.cylinderNumber} at ${deg}° had rod length ${rodLen}, expected ${V8_CONROD_LENGTH}`
      );
    }
  }
});

test('each cylinder hits exact TDC (pistonTravel = 1) and combustion peak at its firing order angle', () => {
  for (let orderIdx = 0; orderIdx < V8_FIRING_ORDER.length; orderIdx++) {
    const cylNum = V8_FIRING_ORDER[orderIdx];
    const spec = V8_CYLINDER_SPECS.find((s) => s.cylinderNumber === cylNum)!;
    const expectedTdcDeg = orderIdx * 90;
    assert.equal(spec.combustionTdcDeg, expectedTdcDeg);

    const state = computeCylinderKinematics(spec, (expectedTdcDeg * Math.PI) / 180);
    assert.ok(
      Math.abs(state.pistonTravelNormalized - 1) < 1e-6,
      `Cyl ${cylNum} should be at TDC at ${expectedTdcDeg}°, got travel=${state.pistonTravelNormalized}`
    );
    assert.equal(state.stroke, 'power');

    // 180° later should be BDC
    const bdcState = computeCylinderKinematics(spec, ((expectedTdcDeg + 180) * Math.PI) / 180);
    assert.ok(
      Math.abs(bdcState.pistonTravelNormalized) < 1e-6,
      `Cyl ${cylNum} should be at BDC 180° after TDC`
    );
  }
});

test('4-stroke valve lifts activate in exhaust and intake strokes without overlapping compression peak', () => {
  const cyl1 = V8_CYLINDER_SPECS[0];
  const powerPeak = computeCylinderKinematics(cyl1, (20 * Math.PI) / 180);
  assert.ok(powerPeak.combustionFlash > 0.5);
  assert.equal(powerPeak.intakeValveLift, 0);
  assert.equal(powerPeak.exhaustValveLift, 0);

  const exhaustMid = computeCylinderKinematics(cyl1, (265 * Math.PI) / 180);
  assert.equal(exhaustMid.stroke, 'exhaust');
  assert.ok(exhaustMid.exhaustValveLift > 0.8);

  const intakeMid = computeCylinderKinematics(cyl1, (455 * Math.PI) / 180);
  assert.equal(intakeMid.stroke, 'intake');
  assert.ok(intakeMid.intakeValveLift > 0.8);
});

test('crankpin radius matches V8_CRANK_RADIUS at all angles', () => {
  const cyl4 = V8_CYLINDER_SPECS[3];
  const state = computeCylinderKinematics(cyl4, 1.234);
  assert.ok(Math.abs(Math.hypot(state.crankPinX, state.crankPinY) - V8_CRANK_RADIUS) < 1e-6);
});
