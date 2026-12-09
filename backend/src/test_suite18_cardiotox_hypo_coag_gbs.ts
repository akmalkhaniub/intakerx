import { BetaBlockerCcbHietService } from './services/betaBlockerCcbHiet';
import { ExtremeHypothermiaSwissService } from './services/extremeHypothermiaSwiss';
import { AnticoagulantReversalGuardService } from './services/anticoagulantReversalGuard';
import { GuillainBarreEgrisService } from './services/guillainBarreEgris';
import { SalicylateAlkalinizationService } from './services/salicylateAlkalinization';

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

async function runSuite18Tests() {
  console.log('=== RUNNING SUITE 18: CARDIOTOX HIET, HYPOTHERMIA, ANTICOAG, GBS & SALICYLATE (PHASES 161–165) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 161: BETA-BLOCKER-CCB-HIET-RESCUE
    // -------------------------------------------------------------------------
    console.log('[Phase 161: BETA-BLOCKER-CCB-HIET-RESCUE (1 U/kg HIET & VA-ECMO)]');

    const ccbShock = await BetaBlockerCcbHietService.recordEvaluation({
      patientId: 1,
      toxidromeClass: 'CALCIUM_CHANNEL_BLOCKER',
      patientWeightKg: 80,
      heartRateBpm: 38,
      systolicBpMmhg: 68,
      bloodGlucoseMgDl: 210,
      serumPotassiumMeqL: 3.4,
      refractoryToVasopressors: true,
      lipophilicAgentPresent: true
    });
    assert(ccbShock.hietBolusUnits === 80, `HIET bolus 1 U/kg * 80kg = 80 U (actual: ${ccbShock.hietBolusUnits})`);
    assert(ccbShock.hietInfusionUnitsPerHr === 80, `HIET infusion = 80 U/hr (actual: ${ccbShock.hietInfusionUnitsPerHr})`);
    assert(ccbShock.calciumIndicated === true, 'IV Calcium indicated for CCB');
    assert(ccbShock.potassiumRepletionNeeded === false, 'No K+ repletion needed at 3.4 >= 3.0 mEq/L');
    assert(ccbShock.vaEcmoIndicated === true, 'VA-ECMO indicated for refractory shock < 75 mmHg');
    assert(ccbShock.id !== undefined && ccbShock.id > 0, `HIET log persisted with ID ${ccbShock.id}`);

    // -------------------------------------------------------------------------
    // Phase 162: EXTREME-HYPOTHERMIA-SWISS-ECMO
    // -------------------------------------------------------------------------
    console.log('\n[Phase 162: EXTREME-HYPOTHERMIA-SWISS-ECMO (Swiss HT IV & Cold ACLS Guard)]');

    const ht4Arrest = await ExtremeHypothermiaSwissService.recordEvaluation({
      patientId: 1,
      coreTempC: 22.5,
      cardiacArrestPresent: true,
      serumPotassiumMeqL: 6.2, // < 12 => salvageable via VA-ECMO!
      avalancheAsphyxiaBurial: false,
      shocksAlreadyDeliveredBelow30C: 3
    });
    assert(ht4Arrest.swissStage === 'HT_IV (<24C)', 'Classified as Swiss Stage HT_IV (<24C)');
    assert(ht4Arrest.vaEcmoRewarmingIndicated === true, 'VA-ECMO active core rewarming mandated');
    assert(ht4Arrest.holdAclsDrugsBelow30C === true, 'Routine ACLS drugs withheld below 30C');
    assert(ht4Arrest.maxShocksReachedBelow30C === true, '3-shock ceiling reached below 30C');
    assert(ht4Arrest.id !== undefined && ht4Arrest.id > 0, `Hypothermia log persisted with ID ${ht4Arrest.id}`);

    // -------------------------------------------------------------------------
    // Phase 163: DOAC-WARFARIN-REVERSAL-BLEED
    // -------------------------------------------------------------------------
    console.log('\n[Phase 163: DOAC-WARFARIN-REVERSAL-BLEED (4F-PCC, Idarucizumab & Protamine)]');

    const warfarinIch = await AnticoagulantReversalGuardService.recordEvaluation({
      patientId: 1,
      anticoagulantClass: 'WARFARIN',
      patientWeightKg: 80,
      inr: 6.4, // >= 6 => 50 U/kg * 80 = 4000 U
      hoursSinceLastDose: 6,
      lifeThreateningBleedOrIch: true
    });
    assert(warfarinIch.reversalAgent.includes('4-Factor PCC'), '4F-PCC + Vitamin K selected for Warfarin ICH');
    assert(warfarinIch.calculatedDose.includes('4000 Units'), `Calculated 50 U/kg * 80kg = 4000 Units (${warfarinIch.calculatedDose})`);
    assert(warfarinIch.id !== undefined && warfarinIch.id > 0, `Reversal log persisted with ID ${warfarinIch.id}`);

    const dabigatranBleed = AnticoagulantReversalGuardService.evaluateReversal({
      patientId: 1,
      anticoagulantClass: 'DABIGATRAN',
      patientWeightKg: 75,
      hoursSinceLastDose: 4,
      lifeThreateningBleedOrIch: true
    });
    assert(dabigatranBleed.reversalAgent.includes('Idarucizumab'), 'Idarucizumab 5 g IV selected for Dabigatran');

    // -------------------------------------------------------------------------
    // Phase 164: GUILLAIN-BARRE-EGRIS-RESPIRATORY
    // -------------------------------------------------------------------------
    console.log('\n[Phase 164: GUILLAIN-BARRE-EGRIS-RESPIRATORY (EGRIS Score & Succinylcholine Block)]');

    const highEgrisGbs = await GuillainBarreEgrisService.recordEvaluation({
      patientId: 1,
      daysFromOnsetToAdmission: 2, // +2
      facialOrBulbarWeakness: true, // +1
      mrcSumScore: 18, // <=20 => +4 => total 7
      corticosteroidsOrdered: true,
      succinylcholineInRsiKit: true
    });
    assert(highEgrisGbs.egrisScore === 7, `Maximum EGRIS score is 7/7 (actual: ${highEgrisGbs.egrisScore})`);
    assert(highEgrisGbs.intubationRiskPct === 65, 'High risk intubation probability is 65%');
    assert(highEgrisGbs.icuAdmissionMandated === true, 'Neuro-ICU admission mandated');
    assert(highEgrisGbs.succinylcholineProhibitedAlert === true, 'Succinylcholine hyperkalemic arrest block triggered');
    assert(highEgrisGbs.steroidIneffectiveAlert === true, 'Ineffective corticosteroid alert triggered');
    assert(highEgrisGbs.id !== undefined && highEgrisGbs.id > 0, `GBS EGRIS log persisted with ID ${highEgrisGbs.id}`);

    // -------------------------------------------------------------------------
    // Phase 165: SALICYLATE-ASPIRIN-ALKALINIZATION
    // -------------------------------------------------------------------------
    console.log('\n[Phase 165: SALICYLATE-ASPIRIN-ALKALINIZATION (Intubation Apnea Trap & EXTRIP HD)]');

    const severeSalicylate = await SalicylateAlkalinizationService.recordEvaluation({
      patientId: 1,
      salicylateLevelMgDl: 108,
      arterialPh: 7.18,
      serumPotassiumMeqL: 3.3, // < 4.0 blocks urinary alkalinization
      alteredMentalStatusOrCerebralEdema: true,
      pulmonaryEdemaOrArds: false,
      acuteKidneyInjuryPresent: false,
      intubationPlannedOrAttempted: true
    });
    assert(severeSalicylate.intubationApneaHazardAlert === true, 'Lethal intubation apnea death guardrail triggered');
    assert(severeSalicylate.urinaryAlkalinizationIndicated === true, 'Urinary alkalinization indicated');
    assert(severeSalicylate.hypokalemiaBlockingAlkalinization === true, 'Hypokalemia (< 4.0) paradoxical aciduria alert triggered');
    assert(severeSalicylate.extripHdIndicated === true, 'EXTRIP emergent hemodialysis mandated');
    assert(severeSalicylate.id !== undefined && severeSalicylate.id > 0, `Salicylate log persisted with ID ${severeSalicylate.id}`);

    console.log(`\n================================================================`);
    console.log(`SUITE 18 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 18 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite18Tests();
