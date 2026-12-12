import { CyanideHydroxocobalaminService } from './services/cyanideHydroxocobalamin';
import { OrganophosphateAtropine2pamService } from './services/organophosphateAtropine2pam';
import { HepatorenalSyndromeTerlipressinService } from './services/hepatorenalSyndromeTerlipressin';
import { PediatricDkaCerebralEdemaService } from './services/pediatricDkaCerebralEdema';
import { LithiumExtripNeurotoxicityService } from './services/lithiumExtripNeurotoxicity';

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

async function runSuite20Tests() {
  console.log('=== RUNNING SUITE 20: CYANIDE, ORGANOPHOSPHATE, HRS-AKI, PEDS DKA & LITHIUM (PHASES 171–175) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 171: CYANIDE-HYDROXOCOBALAMIN-SMOKE
    // -------------------------------------------------------------------------
    console.log('[Phase 171: CYANIDE-HYDROXOCOBALAMIN-SMOKE (Lactate >8, Venous Hyperoxia & Nitrite Block)]');

    const smokeCyanide = await CyanideHydroxocobalaminService.recordEvaluation({
      patientId: 1,
      serumLactateMmolL: 12.4,
      centralVenousO2SatPct: 93,
      closedSpaceFireOrSmokeInhalation: true,
      comaOrHypotensionOrArrest: true,
      sodiumNitriteOrdered: true,
      patientWeightKg: 80
    });
    assert(smokeCyanide.venousHyperoxiaPresent === true, 'Venous hyperoxia (ScvO2 93% >= 90%) detected');
    assert(smokeCyanide.hydroxocobalaminMandated === true, 'STAT Hydroxocobalamin mandated');
    assert(smokeCyanide.hydroxocobalaminDoseGrams === 5.0, `Hydroxocobalamin capped at 5.0 g (actual: ${smokeCyanide.hydroxocobalaminDoseGrams})`);
    assert(smokeCyanide.nitriteCoContraindicationBlock === true, 'Sodium Nitrite blocked in smoke inhalation (CO + MetHb hazard)');
    assert(smokeCyanide.id !== undefined && smokeCyanide.id > 0, `Cyanide log persisted with ID ${smokeCyanide.id}`);

    // -------------------------------------------------------------------------
    // Phase 172: ORGANOPHOSPHATE-ATROPINE-2PAM
    // -------------------------------------------------------------------------
    console.log('\n[Phase 172: ORGANOPHOSPHATE-ATROPINE-2PAM (Doubling Atropine & Succinylcholine Block)]');

    const cholinergicCrisis = await OrganophosphateAtropine2pamService.recordEvaluation({
      patientId: 1,
      bronchorrheaOrWetLungsPresent: true,
      priorAtropineBolusMg: 4, // doubles to 8 mg
      patientWeightKg: 70, // 30 * 70 = 2100 -> capped at 2000 mg
      fasciculationsOrRespiratoryWeakness: true,
      succinylcholineOrderedForRsi: true,
      decontaminationCompleted: false
    });
    assert(cholinergicCrisis.nextAtropineDoublingMg === 8, `Next atropine doubling bolus = 8 mg (actual: ${cholinergicCrisis.nextAtropineDoublingMg})`);
    assert(cholinergicCrisis.pralidoximeLoadMg === 2000, `Pralidoxime load capped at 2000 mg (actual: ${cholinergicCrisis.pralidoximeLoadMg})`);
    assert(cholinergicCrisis.succinylcholineBlockAlert === true, 'Succinylcholine prolonged paralysis block triggered');
    assert(cholinergicCrisis.id !== undefined && cholinergicCrisis.id > 0, `Organophosphate log persisted with ID ${cholinergicCrisis.id}`);

    // -------------------------------------------------------------------------
    // Phase 173: HEPATORENAL-SYNDROME-TERLIPRESSIN
    // -------------------------------------------------------------------------
    console.log('\n[Phase 173: HEPATORENAL-SYNDROME-TERLIPRESSIN (HRS-AKI & CONFIRM Respiratory Guard)]');

    const hypoxicHrs = await HepatorenalSyndromeTerlipressinService.recordEvaluation({
      patientId: 1,
      cirrhosisWithAscites: true,
      creatinineMgDl: 3.1,
      failed48HrAlbuminChallenge: true,
      shockOrNephrotoxinsExcluded: true,
      spo2Pct: 87, // < 90% => blocks Terlipressin
      aclfGrade3OrSeverePulmonaryEdema: true,
      inIcuWithCentralLine: true
    });
    assert(hypoxicHrs.hrsAkiCriteriaMet === true, 'HRS-AKI criteria confirmed');
    assert(hypoxicHrs.terlipressinRespiratoryBlocked === true, 'Terlipressin blocked per CONFIRM trial (SpO2 87% < 90% / ACLF-3)');
    assert(hypoxicHrs.recommendedVasoconstrictor.includes('Norepinephrine'), 'Switched to ICU Norepinephrine infusion');
    assert(hypoxicHrs.id !== undefined && hypoxicHrs.id > 0, `HRS log persisted with ID ${hypoxicHrs.id}`);

    // -------------------------------------------------------------------------
    // Phase 174: PEDIATRIC-DKA-CEREBRAL-EDEMA
    // -------------------------------------------------------------------------
    console.log('\n[Phase 174: PEDIATRIC-DKA-CEREBRAL-EDEMA (ISPAD No-Bolus & 3% Saline Rescue)]');

    const pedsEdema = await PediatricDkaCerebralEdemaService.recordEvaluation({
      patientId: 1,
      patientWeightKg: 24,
      arterialPh: 7.05,
      headacheVomitingOrCushingBradycardia: true,
      alteredMentalStatusOrCranialNervePalsy: true,
      insulinBolusOrdered: true,
      sodiumBicarbonateOrdered: true
    });
    assert(pedsEdema.cerebralEdemaSuspected === true, 'Pediatric DKA cerebral edema suspected');
    assert(pedsEdema.hypertonicSaline3PctMl === 120, `3% Hypertonic Saline 5 mL/kg * 24kg = 120 mL (actual: ${pedsEdema.hypertonicSaline3PctMl})`);
    assert(pedsEdema.insulinBolusViolation === true, 'ISPAD insulin bolus violation flagged');
    assert(pedsEdema.bicarbEdemaHazardAlert === true, 'Sodium bicarbonate cerebral edema hazard flagged');
    assert(pedsEdema.id !== undefined && pedsEdema.id > 0, `Peds DKA log persisted with ID ${pedsEdema.id}`);

    // -------------------------------------------------------------------------
    // Phase 175: LITHIUM-EXTRIP-NEUROTOXICITY
    // -------------------------------------------------------------------------
    console.log('\n[Phase 175: LITHIUM-EXTRIP-NEUROTOXICITY (Chronic Neurotox & EXTRIP HD)]');

    const chronicLithium = await LithiumExtripNeurotoxicityService.recordEvaluation({
      patientId: 1,
      lithiumLevelMeqL: 2.4, // modest level, but altered consciousness mandates HD!
      toxicityPattern: 'CHRONIC',
      egfrMlMin: 38,
      alteredConsciousnessOrSeizuresOrArrhythmia: true,
      loopOrThiazideDiureticActive: true,
      sustainedReleaseAcuteIngestion: false
    });
    assert(chronicLithium.extripHdMandated === true, 'EXTRIP HD mandated for severe neurotoxicity regardless of modest 2.4 mEq/L level');
    assert(chronicLithium.diureticReabsorptionAlert === true, 'Diuretic lithium-reabsorption hazard flagged');
    assert(chronicLithium.id !== undefined && chronicLithium.id > 0, `Lithium log persisted with ID ${chronicLithium.id}`);

    console.log(`\n================================================================`);
    console.log(`SUITE 20 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 20 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite20Tests();
