import { MethemoglobinemiaCooximetryService } from './services/methemoglobinemiaCooximetry';
import { AdrenalCrisisRescueService } from './services/adrenalCrisisRescue';
import { AcuteMesentericIschemiaService } from './services/acuteMesentericIschemia';
import { HypercalcemicCrisisRescueService } from './services/hypercalcemicCrisisRescue';
import { PediatricUpperAirwayWestleyService } from './services/pediatricUpperAirwayWestley';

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

async function runSuite16Tests() {
  console.log('=== RUNNING SUITE 16: RARE CRITICAL EMERGENCIES (PHASES 151–155) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 151: METHEMOGLOBINEMIA-CO-OXIMETRY
    // -------------------------------------------------------------------------
    console.log('[Phase 151: METHEMOGLOBINEMIA-CO-OXIMETRY (Saturation Gap, G6PD & MAO-A Guard)]');

    const benzocaineMetHb = await MethemoglobinemiaCooximetryService.recordEvaluation({
      patientId: 1,
      methbPercentage: 34.0,
      pulseOxSpo2Pct: 85,
      arterialPao2Mmhg: 240,
      symptomaticHypoxiaOrIschemia: true,
      g6pdDeficiencyKnownOrSuspected: false,
      activeSerotonergicMedications: true,
      patientWeightKg: 80,
      offendingAgent: 'Benzocaine topical spray'
    });
    assert(benzocaineMetHb.saturationGapDetected === true, 'Saturation gap detected (SpO2 85% vs PaO2 240)');
    assert(benzocaineMetHb.methyleneBlueIndicated === true, 'Methylene Blue indicated for MetHb 34%');
    assert(benzocaineMetHb.methyleneBlueDoseMg === 120, `Methylene Blue dose 1.5 mg/kg * 80kg = 120 mg (actual: ${benzocaineMetHb.methyleneBlueDoseMg})`);
    assert(benzocaineMetHb.serotoninInteractionWarning === true, 'MAO-A Serotonin Syndrome interaction warning triggered');
    assert(benzocaineMetHb.id !== undefined && benzocaineMetHb.id > 0, `MetHb log persisted with ID ${benzocaineMetHb.id}`);

    const g6pdMetHb = MethemoglobinemiaCooximetryService.evaluateMetHb({
      patientId: 1,
      methbPercentage: 28.0,
      pulseOxSpo2Pct: 85,
      arterialPao2Mmhg: 210,
      symptomaticHypoxiaOrIschemia: true,
      g6pdDeficiencyKnownOrSuspected: true,
      activeSerotonergicMedications: false,
      patientWeightKg: 70,
      offendingAgent: 'Dapsone'
    });
    assert(g6pdMetHb.methyleneBlueIndicated === false, 'Methylene Blue blocked in G6PD deficiency');
    assert(g6pdMetHb.g6pdBlockActive === true, 'G6PD block active; routed to IV Ascorbic Acid');

    // -------------------------------------------------------------------------
    // Phase 152: ADRENAL-CRISIS-CORTISOL-RESCUE
    // -------------------------------------------------------------------------
    console.log('\n[Phase 152: ADRENAL-CRISIS-CORTISOL-RESCUE (No-Stim-Delay & ODS Guard)]');

    const adrenalShock = await AdrenalCrisisRescueService.recordEvaluation({
      patientId: 1,
      systolicBpMmhg: 72,
      vasopressorRefractoryShock: true,
      serumSodiumMeqL: 117,
      serumPotassiumMeqL: 6.1,
      bloodGlucoseMgDl: 54,
      chronicSteroidUseOrAddisons: true,
      waitingForCosyntropinStimTest: true
    });
    assert(adrenalShock.adrenalCrisisLikelihood === 'HIGH_ACUTE_ADRENAL_CRISIS', 'High likelihood acute adrenal crisis');
    assert(adrenalShock.statHydrocortisoneMandated === true, 'STAT Hydrocortisone 100 mg IV mandated');
    assert(adrenalShock.stimTestDelayBlocked === true, 'Blocked dangerous delay for cosyntropin stim test');
    assert(adrenalShock.osmoticDemyelinationRisk === true, 'ODS sodium overcorrection guardrail triggered (Na 117 < 120)');
    assert(adrenalShock.id !== undefined && adrenalShock.id > 0, `Adrenal crisis log persisted with ID ${adrenalShock.id}`);

    // -------------------------------------------------------------------------
    // Phase 153: ACUTE-MESENTERIC-ISCHEMIA-CTA
    // -------------------------------------------------------------------------
    console.log('\n[Phase 153: ACUTE-MESENTERIC-ISCHEMIA-CTA (Normal-Lactate Trap & Revascularization)]');

    const earlyAmi = await AcuteMesentericIschemiaService.recordEvaluation({
      patientId: 1,
      suspectedEtiology: 'ARTERIAL_EMBOLISM_SMA',
      painOutOfProportionToExam: true,
      peritonitisOrPneumatosisOrPortalGas: false,
      serumLactateMmolL: 1.4,
      atrialFibrillationPresent: true,
      onHighDoseAlphaVasopressors: false
    });
    assert(earlyAmi.normalLactateTrapWarning === true, 'Normal-lactate trap warning triggered (lactate 1.4 with pain out of proportion)');
    assert(earlyAmi.ctaMandatedStat === true, 'STAT Biphasic CTA mandated');
    assert(earlyAmi.emergentLaparotomyIndicated === false, 'Endovascular-first when no peritonitis/pneumatosis');
    assert(earlyAmi.id !== undefined && earlyAmi.id > 0, `AMI log persisted with ID ${earlyAmi.id}`);

    const necroticAmi = AcuteMesentericIschemiaService.evaluateAmi({
      patientId: 1,
      suspectedEtiology: 'ARTERIAL_THROMBOSIS',
      painOutOfProportionToExam: true,
      peritonitisOrPneumatosisOrPortalGas: true,
      serumLactateMmolL: 7.8,
      atrialFibrillationPresent: false,
      onHighDoseAlphaVasopressors: false
    });
    assert(necroticAmi.emergentLaparotomyIndicated === true, 'Emergent laparotomy mandated for peritonitis/pneumatosis');

    // -------------------------------------------------------------------------
    // Phase 154: HYPERCALCEMIC-CRISIS-CALCITONIN
    // -------------------------------------------------------------------------
    console.log('\n[Phase 154: HYPERCALCEMIC-CRISIS-CALCITONIN (Corrected Ca, Denosumab & Loop Guard)]');

    const severeHyperCa = await HypercalcemicCrisisRescueService.recordEvaluation({
      patientId: 1,
      measuredCalciumMgDl: 14.8,
      serumAlbuminGDl: 2.5, // +0.8 * 1.5 = +1.2 => 16.0 mg/dL
      creatinineClearanceMlMin: 22, // < 30 => blocks Zoledronic -> Denosumab
      encephalopathyOrShortQtc: true,
      volumeOverloadOrHeartFailure: false,
      loopDiureticOrderedWithoutOverload: true,
      granulomatousOrLymphomaEtiology: true
    });
    assert(severeHyperCa.correctedCalciumMgDl === 16.0, `Albumin-corrected Ca = 16.0 mg/dL (actual: ${severeHyperCa.correctedCalciumMgDl})`);
    assert(severeHyperCa.crisisSeverityTier === 'SEVERE_HYPERCALCEMIC_CRISIS', 'Tier is SEVERE_HYPERCALCEMIC_CRISIS');
    assert(severeHyperCa.calcitoninIndicated === true, 'Tier 1 Calcitonin indicated');
    assert(severeHyperCa.bisphosphonateRenalBlocked === true && severeHyperCa.denosumabPreferred === true, 'Zoledronic blocked (CrCl 22 < 30); Denosumab selected');
    assert(severeHyperCa.loopDiureticHazardAlert === true, 'Loop diuretic hazard flagged without volume overload');
    assert(severeHyperCa.id !== undefined && severeHyperCa.id > 0, `Hypercalcemia log persisted with ID ${severeHyperCa.id}`);

    // -------------------------------------------------------------------------
    // Phase 155: PEDIATRIC-UPPER-AIRWAY-WESTLEY
    // -------------------------------------------------------------------------
    console.log('\n[Phase 155: PEDIATRIC-UPPER-AIRWAY-WESTLEY (Westley Score & Epiglottitis Guard)]');

    const severeCroup = await PediatricUpperAirwayWestleyService.recordEvaluation({
      patientId: 1,
      patientWeightKg: 15,
      stridorScore: 2,
      retractionsScore: 3,
      airEntryScore: 2,
      cyanosisScore: 4,
      consciousnessScore: 0,
      droolingTripodToxicAppearance: false,
      muffledHotPotatoVoice: false
    });
    assert(severeCroup.westleyCroupScore === 11, `Westley score is 11/17 (actual: ${severeCroup.westleyCroupScore})`);
    assert(severeCroup.croupSeverityTier === 'SEVERE (8-11)', 'Tier is SEVERE (8-11)');
    assert(severeCroup.dexamethasoneDoseMg === 9.0, `Dexamethasone 0.6 mg/kg * 15kg = 9.0 mg (actual: ${severeCroup.dexamethasoneDoseMg})`);
    assert(severeCroup.racemicEpinephrineIndicated === true, 'Nebulized racemic epinephrine indicated');
    assert(severeCroup.id !== undefined && severeCroup.id > 0, `Pediatric airway log persisted with ID ${severeCroup.id}`);

    const epiglottitis = PediatricUpperAirwayWestleyService.evaluateAirway({
      patientId: 1,
      patientWeightKg: 18,
      stridorScore: 2,
      retractionsScore: 2,
      airEntryScore: 1,
      cyanosisScore: 0,
      consciousnessScore: 0,
      droolingTripodToxicAppearance: true,
      muffledHotPotatoVoice: true
    });
    assert(epiglottitis.epiglottitisSuspected === true, 'Acute epiglottitis suspected');
    assert(epiglottitis.handsOffAirwayGuardActive === true, 'Hands-off airway guardrail activated (OR controlled intubation)');

    console.log(`\n================================================================`);
    console.log(`SUITE 16 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 16 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite16Tests();
