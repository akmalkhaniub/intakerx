import { MassivePePertStratifierService } from './services/massivePePertStratifier';
import { VaricealHemorrhagePortalService } from './services/varicealHemorrhagePortal';
import { SjsTenScortenService } from './services/sjsTenScorten';
import { AmnioticFluidEmbolismService } from './services/amnioticFluidEmbolism';
import { HypertensiveEmergencyTargetsService } from './services/hypertensiveEmergencyTargets';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runSuite14Tests() {
  console.log('=== RUNNING SUITE 14: PULMONARY VASCULAR, PORTAL, DERM, OB-AFE & HTN EMERGENCIES (PHASES 141–145) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 141: MASSIVE-PE-PERT-STRATIFIER
    // -------------------------------------------------------------------------
    console.log('[Phase 141: MASSIVE-PE-PERT-STRATIFIER (sPESI, Shock Index & RV Fluid Guard)]');

    const massivePe = await MassivePePertStratifierService.recordEvaluation({
      patientId: 1,
      ageYears: 68,
      activeCancer: true, // +1
      chronicCardiopulmonaryDisease: false,
      heartRateBpm: 128, // +1
      systolicBpMmhg: 78, // +1
      spo2Pct: 86, // +1
      onVasopressorsOrArrest: true,
      rvToLvRatio: 1.35,
      troponinElevated: true,
      bnpElevated: true,
      absoluteBleedingContraindication: false,
      fluidBolusGivenMl: 1500
    });
    assert(massivePe.spesiScore === 4, `sPESI score is 4 (actual: ${massivePe.spesiScore})`);
    assert(massivePe.shockIndex === 1.64, `Shock index is 1.64 (actual: ${massivePe.shockIndex})`);
    assert(massivePe.peRiskCategory === 'HIGH_RISK_MASSIVE', 'Classified as HIGH_RISK_MASSIVE');
    assert(massivePe.reperfusionStrategy.includes('Systemic Thrombolysis'), 'Systemic thrombolysis recommended');
    assert(massivePe.rvFluidCautionAlert === true, 'RV fluid overdistension guardrail triggered (> 500 mL)');
    assert(massivePe.id !== undefined && massivePe.id > 0, `PE PERT eval persisted with ID ${massivePe.id}`);

    const massivePeBleedContra = MassivePePertStratifierService.evaluatePe({
      patientId: 1,
      ageYears: 55,
      activeCancer: false,
      chronicCardiopulmonaryDisease: false,
      heartRateBpm: 122,
      systolicBpMmhg: 82,
      spo2Pct: 88,
      onVasopressorsOrArrest: false,
      rvToLvRatio: 1.2,
      troponinElevated: true,
      bnpElevated: false,
      absoluteBleedingContraindication: true,
      fluidBolusGivenMl: 250
    });
    assert(massivePeBleedContra.reperfusionStrategy.includes('Mechanical Thrombectomy'), 'Mechanical thrombectomy + VA-ECMO routed when tPA contraindicated');
    assert(massivePeBleedContra.rvFluidCautionAlert === false, 'No fluid alert when <= 500 mL');

    // -------------------------------------------------------------------------
    // Phase 142: VARICEAL-HEMORRHAGE-HVPG-SENGSTAKEN
    // -------------------------------------------------------------------------
    console.log('\n[Phase 142: VARICEAL-HEMORRHAGE-HVPG-SENGSTAKEN (Child-Pugh, Restrictive Hb & TIPS)]');

    const childCVariceal = await VaricealHemorrhagePortalService.recordEvaluation({
      patientId: 1,
      hemoglobinGDl: 7.4,
      targetHbOrderedGDl: 10.0, // violates restrictive target > 8
      bilirubinMgDl: 4.2, // +3
      albuminGDl: 2.5, // +3
      inr: 2.4, // +3
      ascitesSeverity: 'MILD_MODERATE', // +2
      encephalopathyGrade: 'GRADE_1_2', // +2
      activeBleedingOnEndoscopy: true,
      refractoryToEndoscopicBanding: true
    });
    assert(childCVariceal.childPughScore === 13, `Child-Pugh score is 13 (actual: ${childCVariceal.childPughScore})`);
    assert(childCVariceal.childPughClass === 'Class C', 'Classified as Child-Pugh Class C');
    assert(childCVariceal.overtransfusionHazardAlert === true, 'Over-transfusion HVPG spike hazard flagged (target 10 > 8 g/dL)');
    assert(childCVariceal.preemptiveTipsIndicated === true, 'Pre-emptive TIPS indicated (Child-Pugh C 10-13)');
    assert(childCVariceal.rescueTamponadeIndicated === true, 'Rescue Danis stent / Blakemore tamponade indicated');
    assert(childCVariceal.portalBundleChecklist.length === 4, 'Full 4-part Baveno VII acute bundle returned');
    assert(childCVariceal.id !== undefined && childCVariceal.id > 0, `Variceal log persisted with ID ${childCVariceal.id}`);

    // -------------------------------------------------------------------------
    // Phase 143: SJS-TEN-SCORTEN-BURN-ICU
    // -------------------------------------------------------------------------
    console.log('\n[Phase 143: SJS-TEN-SCORTEN-BURN-ICU (SCORTEN Mortality & Modified Fluid Formula)]');

    const severeTen = await SjsTenScortenService.recordEvaluation({
      patientId: 1,
      ageYears: 58, // +1
      activeMalignancy: true, // +1
      heartRateBpm: 132, // +1
      detachedBsaPct: 38, // +1 (>30% TEN)
      serumBunMgDl: 34, // +1
      serumGlucoseMgDl: 270, // +1
      serumBicarbonateMeqL: 17, // +1
      patientWeightKg: 70,
      ocularInvolvementPresent: true,
      suspectedCulpritDrug: 'Allopurinol'
    });
    assert(severeTen.scortenScore === 7, `SCORTEN score is 7/7 (actual: ${severeTen.scortenScore})`);
    assert(severeTen.predictedMortalityPct === 90.0, `Predicted mortality is 90.0% (actual: ${severeTen.predictedMortalityPct}%)`);
    assert(severeTen.epidermalClassification === 'TEN (>30% BSA)', 'Classified as TEN (>30% BSA)');
    assert(severeTen.burnIcuTransferIndicated === true, 'Burn-ICU transfer mandated');
    assert(severeTen.fluidResuscitation24hMl === 5320, `Modified 2 mL/kg/%BSA fluid target = 5320 mL (actual: ${severeTen.fluidResuscitation24hMl})`);
    assert(severeTen.id !== undefined && severeTen.id > 0, `SJS/TEN log persisted with ID ${severeTen.id}`);

    // -------------------------------------------------------------------------
    // Phase 144: AMNIOTIC-FLUID-EMBOLISM-AFE
    // -------------------------------------------------------------------------
    console.log('\n[Phase 144: AMNIOTIC-FLUID-EMBOLISM-AFE (Clark Criteria, Ob-DIC & 4-Min Hysterotomy)]');

    const afeCrisis = await AmnioticFluidEmbolismService.recordEvaluation({
      patientId: 1,
      suddenCardiorespiratoryCollapse: true,
      onsetDuringLaborOrWithin30MinDelivery: true,
      temperatureC: 36.8,
      plateletsK: 38, // +2
      ptProlongationRatio: 1.8, // +2
      fibrinogenMgDl: 95, // +1 (<200)
      patientUndeliveredGestationalWeeks: 37,
      cardiacArrestMinutesElapsed: 4
    });
    assert(afeCrisis.obstetricIsthDicScore === 5, `Modified Obstetric ISTH DIC score is 5/5 (actual: ${afeCrisis.obstetricIsthDicScore})`);
    assert(afeCrisis.overtObstetricDicPresent === true, 'Overt obstetric DIC confirmed (>= 3)');
    assert(afeCrisis.afeCriteriaMet === true, 'SMFM / Clark AFE criteria met');
    assert(afeCrisis.perimortemCesareanIndicated === true, '4-minute Resuscitative Hysterotomy mandated');
    assert(afeCrisis.fibrinogenTargetMet === false, 'Critical hypofibrinogenemia flagged (< 200 mg/dL)');
    assert(afeCrisis.id !== undefined && afeCrisis.id > 0, `AFE log persisted with ID ${afeCrisis.id}`);

    // -------------------------------------------------------------------------
    // Phase 145: HYPERTENSIVE-EMERGENCY-AORTIC-PRES
    // -------------------------------------------------------------------------
    console.log('\n[Phase 145: HYPERTENSIVE-EMERGENCY-AORTIC-PRES (Organ Targets & Sequence Violations)]');

    const aorticViolation = await HypertensiveEmergencyTargetsService.recordEvaluation({
      patientId: 1,
      emergencyPhenotype: 'ACUTE_AORTIC_DISSECTION',
      systolicBpMmhg: 210,
      diastolicBpMmhg: 114,
      heartRateBpm: 108,
      vasodilatorStartedBeforeBetaBlocker: true,
      betaBlockerStartedBeforeAlphaBlocker: false
    });
    assert(aorticViolation.targetSbpCeilingMmhg === 120, 'Aortic dissection target SBP ceiling is 120 mmHg');
    assert(aorticViolation.sequenceSafetyViolation === true, 'Vasodilator-before-beta-blocker shear stress violation flagged');
    assert(aorticViolation.id !== undefined && aorticViolation.id > 0, `HTN emergency eval persisted with ID ${aorticViolation.id}`);

    const pheoViolation = HypertensiveEmergencyTargetsService.evaluateEmergency({
      patientId: 1,
      emergencyPhenotype: 'PHEOCHROMOCYTOMA_CRISIS',
      systolicBpMmhg: 230,
      diastolicBpMmhg: 130,
      heartRateBpm: 134,
      vasodilatorStartedBeforeBetaBlocker: false,
      betaBlockerStartedBeforeAlphaBlocker: true
    });
    assert(pheoViolation.sequenceSafetyViolation === true, 'Beta-blocker-before-alpha-blocker unopposed alpha crisis flagged');

    const presTarget = HypertensiveEmergencyTargetsService.evaluateEmergency({
      patientId: 1,
      emergencyPhenotype: 'PRES_OR_ENCEPHALOPATHY',
      systolicBpMmhg: 220,
      diastolicBpMmhg: 130,
      heartRateBpm: 92,
      vasodilatorStartedBeforeBetaBlocker: false,
      betaBlockerStartedBeforeAlphaBlocker: false
    });
    assert(presTarget.currentMapMmhg === 160, `MAP calculated as 160 mmHg (actual: ${presTarget.currentMapMmhg})`);
    assert(presTarget.targetMapFloor1HrMmhg === 120, `Max 25% 1-hr MAP drop floor is 120 mmHg (actual: ${presTarget.targetMapFloor1HrMmhg})`);

    const strokeNoTpa = HypertensiveEmergencyTargetsService.evaluateEmergency({
      patientId: 1,
      emergencyPhenotype: 'ACUTE_ISCHEMIC_STROKE_NO_TPA',
      systolicBpMmhg: 198,
      diastolicBpMmhg: 104,
      heartRateBpm: 80,
      vasodilatorStartedBeforeBetaBlocker: false,
      betaBlockerStartedBeforeAlphaBlocker: false
    });
    assert(strokeNoTpa.targetSbpCeilingMmhg === 220, 'Permissive hypertension ceiling 220 mmHg enforced in non-tPA ischemic stroke');

    console.log(`\n================================================================`);
    console.log(`SUITE 14 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 14 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite14Tests();
