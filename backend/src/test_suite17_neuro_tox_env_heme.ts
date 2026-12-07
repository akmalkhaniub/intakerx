import { BacterialMeningitisGuardService } from './services/bacterialMeningitisGuard';
import { AcetaminophenRumackMatthewService } from './services/acetaminophenRumackMatthew';
import { CarbonMonoxideHbotService } from './services/carbonMonoxideHbot';
import { TesticularTorsionTwistService } from './services/testicularTorsionTwist';
import { SickleCellAcuteChestService } from './services/sickleCellAcuteChest';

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

async function runSuite17Tests() {
  console.log('=== RUNNING SUITE 17: NEURO-INFECTIOUS, TOX, ENV, UROLOGIC & HEME CRISES (PHASES 156–160) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 156: BACTERIAL-MENINGITIS-EMPIRIC-DEX
    // -------------------------------------------------------------------------
    console.log('[Phase 156: BACTERIAL-MENINGITIS-EMPIRIC-DEX (IDSA Timing & Listeria Guard)]');

    const olderMeningitis = await BacterialMeningitisGuardService.recordEvaluation({
      patientId: 1,
      ageYears: 64,
      immunocompromisedOrPregnant: false,
      postNeurosurgeryOrCsfShunt: false,
      focalNeuroDeficitOrPapilledemaOrSeizure: true,
      gcsScore: 9,
      antibioticsHeldPendingLpOrCt: true,
      dexamethasoneGivenBeforeOrWithAbx: false
    });
    assert(olderMeningitis.ctBeforeLpRequired === true, 'CT before LP required (focal deficit + GCS 9)');
    assert(olderMeningitis.noLpDelayGuardTriggered === true, 'Blocked dangerous delay of antibiotics pending CT/LP');
    assert(olderMeningitis.dexamethasoneSequenceAlert === true, 'Dexamethasone before/with antibiotic alert triggered');
    assert(olderMeningitis.listeriaCoverageAdded === true, 'Ampicillin added for Listeria (age 64 > 50)');
    assert(olderMeningitis.id !== undefined && olderMeningitis.id > 0, `Meningitis log persisted with ID ${olderMeningitis.id}`);

    // -------------------------------------------------------------------------
    // Phase 157: ACETAMINOPHEN-RUMACK-MATTHEW
    // -------------------------------------------------------------------------
    console.log('\n[Phase 157: ACETAMINOPHEN-RUMACK-MATTHEW (Exponential Nomogram & King\'s College)]');

    const massiveApap = await AcetaminophenRumackMatthewService.recordEvaluation({
      patientId: 1,
      hoursPostIngestion: 8, // threshold = 150 * 2^-1 = 75 ug/mL
      measuredApapUgMl: 210, // > 2x 75 => massive escalation
      patientWeightKg: 115, // capped at 100 kg => 150 * 100 = 15000 mg
      arterialPh: 7.22,
      inr: 4.5,
      creatinineMgDl: 2.1,
      encephalopathyGrade: 2,
      suspectedIngestionGrams: 35
    });
    assert(massiveApap.nomogramThresholdUgMl === 75.0, `8h Rumack-Matthew threshold is 75.0 ug/mL (actual: ${massiveApap.nomogramThresholdUgMl})`);
    assert(massiveApap.nacIndicated === true, 'IV NAC indicated above nomogram line');
    assert(massiveApap.nacLoadDoseMg === 15000, `NAC load capped at 100 kg = 15000 mg (actual: ${massiveApap.nacLoadDoseMg})`);
    assert(massiveApap.massiveIngestionEscalation === true, 'Massive ingestion escalation triggered (Fomepizole + double NAC)');
    assert(massiveApap.kingsCollegeTransplantMet === true, 'King\'s College transplant criteria met (pH 7.22 < 7.30)');
    assert(massiveApap.id !== undefined && massiveApap.id > 0, `APAP nomogram log persisted with ID ${massiveApap.id}`);

    // -------------------------------------------------------------------------
    // Phase 158: CARBON-MONOXIDE-HBOT-TRIAGE
    // -------------------------------------------------------------------------
    console.log('\n[Phase 158: CARBON-MONOXIDE-HBOT-TRIAGE (COHb Half-Life & Pregnancy HBOT)]');

    const pregnantCo = await CarbonMonoxideHbotService.recordEvaluation({
      patientId: 1,
      cohbPercentage: 18.0, // >= 15% in pregnancy mandates HBOT
      isPregnant: true,
      lossOfConsciousnessOrSyncope: false,
      neurologicDeficitOrConfusion: false,
      myocardialIschemiaOrElevatedTroponin: false,
      arterialPh: 7.36
    });
    assert(pregnantCo.hbotMandated === true, 'HBOT mandated in pregnancy at COHb 18% (>= 15%)');
    assert(pregnantCo.estimatedHalfLifeMinutes.hyperbaricO2_3ATA === 23, 'HBOT 3 ATA half-life is 23 min');
    assert(pregnantCo.id !== undefined && pregnantCo.id > 0, `CO HBOT log persisted with ID ${pregnantCo.id}`);

    // -------------------------------------------------------------------------
    // Phase 159: TESTICULAR-TORSION-TWIST-SALVAGE
    // -------------------------------------------------------------------------
    console.log('\n[Phase 159: TESTICULAR-TORSION-TWIST-SALVAGE (TWIST Score & No-US-Delay)]');

    const highTwist = await TesticularTorsionTwistService.recordEvaluation({
      patientId: 1,
      testicularSwelling: true, // +2
      hardTesticle: true, // +2
      absentCremastericReflex: true, // +1
      nauseaOrVomiting: true, // +1
      highRidingTestis: true, // +1
      onsetHoursElapsed: 3.5,
      ultrasoundOrderedBeforeUrology: true
    });
    assert(highTwist.twistScore === 7, `Maximum TWIST score is 7/7 (actual: ${highTwist.twistScore})`);
    assert(highTwist.twistRiskTier === 'HIGH_RISK (>=5)', 'Tier is HIGH_RISK (>=5)');
    assert(highTwist.noUltrasoundDelayOrMandated === true, 'Direct to OR without ultrasound delay mandated');
    assert(highTwist.estimatedSalvagePct === 95, `Salvage rate at 3.5h is 95% (actual: ${highTwist.estimatedSalvagePct}%)`);
    assert(highTwist.id !== undefined && highTwist.id > 0, `Torsion TWIST log persisted with ID ${highTwist.id}`);

    // -------------------------------------------------------------------------
    // Phase 160: SICKLE-CELL-ACUTE-CHEST-EXCHANGE
    // -------------------------------------------------------------------------
    console.log('\n[Phase 160: SICKLE-CELL-ACUTE-CHEST-EXCHANGE (Exchange vs Hyperviscosity Guard)]');

    const severeAcs = await SickleCellAcuteChestService.recordEvaluation({
      patientId: 1,
      hemoglobinGDl: 9.2, // >= 9 => exchange rather than simple
      targetHbOrderedGDl: 12.0, // > 10.5 => hyperviscosity hazard!
      spo2Pct: 86,
      multilobarInfiltrates: true,
      priorSimpleTransfusionFailed: false,
      rapidHemoglobinDrop: false,
      severeHypoxemiaOrIntubated: true
    });
    assert(severeAcs.exchangeTransfusionIndicated === true, 'Emergent red cell exchange (HbS < 30%) mandated');
    assert(severeAcs.hyperviscosityHazardAlert === true, 'Hyperviscosity stroke hazard flagged (target 12.0 > 10.5 g/dL)');
    assert(severeAcs.targetHbsPct === 30, 'Target post-exchange HbS is 30%');
    assert(severeAcs.id !== undefined && severeAcs.id > 0, `Sickle ACS log persisted with ID ${severeAcs.id}`);

    console.log(`\n================================================================`);
    console.log(`SUITE 17 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 17 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite17Tests();
