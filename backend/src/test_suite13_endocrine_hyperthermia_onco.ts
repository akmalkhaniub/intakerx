import { ThyroidStormBurchWartofskyService } from './services/thyroidStormBurchWartofsky';
import { HyperthermicSyndromeArbitratorService } from './services/hyperthermicSyndromeArbitrator';
import { TumorLysisCairoBishopService } from './services/tumorLysisCairoBishop';
import { HlhHscoreCytokineService } from './services/hlhHscoreCytokine';
import { MyasthenicCrisisGuardService } from './services/myasthenicCrisisGuard';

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

async function runSuite13Tests() {
  console.log('=== RUNNING SUITE 13: ENDOCRINE, HYPERTHERMIC TOXIDROMES, ONCO-LYSIS & AUTOIMMUNE CRISES (PHASES 136–140) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 136: THYROID-STORM-BURCH-WARTOFSKY
    // -------------------------------------------------------------------------
    console.log('[Phase 136: THYROID-STORM-BURCH-WARTOFSKY (BWPS & Iodine Timing Guardrail)]');

    const acuteStorm = await ThyroidStormBurchWartofskyService.recordEvaluation({
      patientId: 1,
      temperatureC: 39.6, // 25
      cnsStatus: 'MODERATE_DELIRIUM_PSYCHOSIS', // 20
      giHepaticStatus: 'MODERATE_DIARRHEA_NAUSEA', // 10
      heartRateBpm: 148, // 25
      chfSeverity: 'MODERATE_BIBASILAR_RALES', // 10
      atrialFibrillationPresent: true, // 10
      precipitantHistoryPresent: true, // 10
      thionamideAdministeredMinutesAgo: 20, // < 60 => block iodine
      aspirinOrderedOrActive: true,
      severeAsthmaOrBronchospasm: false
    });
    assert(acuteStorm.bwpsTotalScore === 110, `BWPS score calculated as 110 (actual: ${acuteStorm.bwpsTotalScore})`);
    assert(acuteStorm.stormClassification === 'HIGHLY_SUGGESTIVE_THYROID_STORM', 'Classified as HIGHLY_SUGGESTIVE_THYROID_STORM');
    assert(acuteStorm.iodineTimingSafe === false, 'Iodine blocked when < 60 min post-thionamide (Jod-Basedow guard)');
    assert(acuteStorm.aspirinContraindicationAlert === true, 'Salicylate/aspirin TBG-displacement contraindication flagged');
    assert(acuteStorm.betaBlockerChoice.includes('Propranolol'), 'Propranolol selected for non-asthmatic storm');
    assert(acuteStorm.id !== undefined && acuteStorm.id > 0, `Thyroid storm log persisted with ID ${acuteStorm.id}`);

    const safeIodineAsthma = ThyroidStormBurchWartofskyService.evaluateStorm({
      patientId: 1,
      temperatureC: 38.4, // 15
      cnsStatus: 'MILD_AGITATION', // 10
      giHepaticStatus: 'ABSENT', // 0
      heartRateBpm: 115, // 10
      chfSeverity: 'ABSENT', // 0
      atrialFibrillationPresent: false,
      precipitantHistoryPresent: false,
      thionamideAdministeredMinutesAgo: 75, // >= 60 => safe
      aspirinOrderedOrActive: false,
      severeAsthmaOrBronchospasm: true
    });
    assert(safeIodineAsthma.stormClassification === 'IMPENDING_THYROID_STORM', `BWPS ${safeIodineAsthma.bwpsTotalScore} classified as IMPENDING_THYROID_STORM`);
    assert(safeIodineAsthma.iodineTimingSafe === true, 'Iodine cleared >= 60 min post-thionamide');
    assert(safeIodineAsthma.betaBlockerChoice.includes('Esmolol'), 'Cardioselective Esmolol selected for severe asthma');

    // -------------------------------------------------------------------------
    // Phase 137: HYPERTHERMIC-SYNDROME-ARBITRATOR
    // -------------------------------------------------------------------------
    console.log('\n[Phase 137: HYPERTHERMIC-SYNDROME-ARBITRATOR (MH vs Serotonin Syndrome vs NMS)]');

    const mhCrisis = await HyperthermicSyndromeArbitratorService.recordEvaluation({
      patientId: 1,
      coreTemperatureC: 40.4,
      volatileAnestheticOrSuccinylcholineExposure: true,
      serotonergicAgentExposure: false,
      dopamineAntagonistExposure: false,
      endTidalCo2Mmhg: 72,
      masseterSpasmOrGeneralizedRigidity: true,
      leadPipeRigidity: false,
      spontaneousOrInducibleClonus: false,
      ocularClonusOrHyperreflexia: false,
      creatineKinaseUL: 28000,
      patientWeightKg: 80
    });
    assert(mhCrisis.primarySyndrome === 'MALIGNANT_HYPERTHERMIA', 'Arbitrated as MALIGNANT_HYPERTHERMIA');
    assert(mhCrisis.larachMhScore === 60, `Larach MH core score is 60 (actual: ${mhCrisis.larachMhScore})`);
    assert(mhCrisis.dantroleneIndicated === true, 'STAT Dantrolene indicated');
    assert(mhCrisis.dantroleneInitialDoseMg === 200, `Dantrolene dose 2.5 mg/kg * 80kg = 200 mg (actual: ${mhCrisis.dantroleneInitialDoseMg})`);
    assert(mhCrisis.id !== undefined && mhCrisis.id > 0, `Hyperthermia eval persisted with ID ${mhCrisis.id}`);

    const serotoninCrisis = HyperthermicSyndromeArbitratorService.evaluateSyndrome({
      patientId: 1,
      coreTemperatureC: 39.8,
      volatileAnestheticOrSuccinylcholineExposure: false,
      serotonergicAgentExposure: true,
      dopamineAntagonistExposure: false,
      endTidalCo2Mmhg: 38,
      masseterSpasmOrGeneralizedRigidity: false,
      leadPipeRigidity: false,
      spontaneousOrInducibleClonus: true,
      ocularClonusOrHyperreflexia: true,
      creatineKinaseUL: 1200,
      patientWeightKg: 70
    });
    assert(serotoninCrisis.primarySyndrome === 'SEROTONIN_SYNDROME', 'Arbitrated as SEROTONIN_SYNDROME');
    assert(serotoninCrisis.hunterSsPositive === true, 'Hunter Criteria positive');
    assert(serotoninCrisis.cyproheptadineIndicated === true, 'Cyproheptadine indicated');
    assert(serotoninCrisis.bromocriptineIndicated === false, 'Bromocriptine NOT indicated in Serotonin Syndrome');

    const nmsCrisis = HyperthermicSyndromeArbitratorService.evaluateSyndrome({
      patientId: 1,
      coreTemperatureC: 40.2,
      volatileAnestheticOrSuccinylcholineExposure: false,
      serotonergicAgentExposure: false,
      dopamineAntagonistExposure: true,
      endTidalCo2Mmhg: 40,
      masseterSpasmOrGeneralizedRigidity: false,
      leadPipeRigidity: true,
      spontaneousOrInducibleClonus: false,
      ocularClonusOrHyperreflexia: false,
      creatineKinaseUL: 14500,
      patientWeightKg: 75
    });
    assert(nmsCrisis.primarySyndrome === 'NEUROLEPTIC_MALIGNANT_SYNDROME', 'Arbitrated as NEUROLEPTIC_MALIGNANT_SYNDROME');
    assert(nmsCrisis.nmsLikelihood === 'HIGH', 'NMS likelihood is HIGH');
    assert(nmsCrisis.bromocriptineIndicated === true, 'Bromocriptine indicated for NMS');
    assert(nmsCrisis.dantroleneIndicated === true, 'Adjunctive Dantrolene indicated for extreme NMS');

    // -------------------------------------------------------------------------
    // Phase 138: TUMOR-LYSIS-CAIRO-BISHOP
    // -------------------------------------------------------------------------
    console.log('\n[Phase 138: TUMOR-LYSIS-CAIRO-BISHOP (Clinical TLS, Ca x PO4 & G6PD Guard)]');

    const clinicalTls = await TumorLysisCairoBishopService.recordEvaluation({
      patientId: 1,
      uricAcidMgDl: 12.4,
      potassiumMeqL: 6.4,
      phosphorusMgDl: 9.2,
      calciumMgDl: 6.8,
      creatinineMgDl: 2.6,
      baselineCreatinineMgDl: 0.9,
      cardiacArrhythmiaPresent: false,
      seizureOrTetanyPresent: false,
      g6pdDeficiencyKnownOrSuspected: false,
      patientWeightKg: 70
    });
    assert(clinicalTls.labTlsCriteriaMet === 4, `All 4 Cairo-Bishop lab criteria met (actual: ${clinicalTls.labTlsCriteriaMet})`);
    assert(clinicalTls.labTlsPresent === true && clinicalTls.clinicalTlsPresent === true, 'Confirmed Clinical TLS');
    assert(clinicalTls.calciumPhosphateProduct === 62.6, `Ca x PO4 product = 62.6 (actual: ${clinicalTls.calciumPhosphateProduct})`);
    assert(clinicalTls.calciumRepletionProhibited === true, 'Asymptomatic calcium repletion prohibited when Ca x PO4 > 60');
    assert(clinicalTls.rasburicaseIndicated === true, 'Rasburicase indicated');
    assert(clinicalTls.rasburicaseDoseMg === 14, `Rasburicase dose 0.2 mg/kg * 70kg = 14 mg (actual: ${clinicalTls.rasburicaseDoseMg})`);
    assert(clinicalTls.id !== undefined && clinicalTls.id > 0, `TLS log persisted with ID ${clinicalTls.id}`);

    const g6pdBlockedTls = TumorLysisCairoBishopService.evaluateTls({
      patientId: 1,
      uricAcidMgDl: 11.0,
      potassiumMeqL: 5.5,
      phosphorusMgDl: 5.8,
      calciumMgDl: 7.4,
      creatinineMgDl: 2.1,
      baselineCreatinineMgDl: 1.0,
      cardiacArrhythmiaPresent: false,
      seizureOrTetanyPresent: false,
      g6pdDeficiencyKnownOrSuspected: true,
      patientWeightKg: 70
    });
    assert(g6pdBlockedTls.rasburicaseIndicated === false, 'Rasburicase withheld in G6PD deficiency');
    assert(g6pdBlockedTls.g6pdContraindicationBlock === true, 'G6PD black-box contraindication block triggered');

    // -------------------------------------------------------------------------
    // Phase 139: HLH-HSCORE-CYTOKINE-STORM
    // -------------------------------------------------------------------------
    console.log('\n[Phase 139: HLH-HSCORE-CYTOKINE-STORM (Fardet HScore & Logistic Probability)]');

    const hlhCrisis = await HlhHscoreCytokineService.recordEvaluation({
      patientId: 1,
      knownUnderlyingImmunosuppression: true, // 18
      temperatureC: 39.8, // 49
      organomegaly: 'BOTH', // 38
      cytopeniaLineages: 3, // 34
      ferritinNgMl: 18500, // 50
      triglyceridesMgDl: 420, // 64
      fibrinogenMgDl: 140, // 30
      astUL: 210, // 19
      hemophagocytosisOnMarrow: true, // 35
      autoimmuneMasOrSepsisTrigger: false
    });
    assert(hlhCrisis.hscoreTotal === 337, `Maximum Fardet HScore is 337 (actual: ${hlhCrisis.hscoreTotal})`);
    assert(hlhCrisis.hlhProbabilityPct >= 99.0, `HLH probability >= 99% (actual: ${hlhCrisis.hlhProbabilityPct}%)`);
    assert(hlhCrisis.hlhRiskTier === 'HIGH_PROBABILITY_HLH_CRISIS', 'Tier is HIGH_PROBABILITY_HLH_CRISIS');
    assert(hlhCrisis.recommendedRegimen.includes('HLH-94'), 'HLH-94 Dexamethasone + Etoposide recommended');
    assert(hlhCrisis.id !== undefined && hlhCrisis.id > 0, `HLH eval persisted with ID ${hlhCrisis.id}`);

    const masAnakinra = HlhHscoreCytokineService.evaluateHlh({
      patientId: 1,
      knownUnderlyingImmunosuppression: false,
      temperatureC: 39.6, // 49
      organomegaly: 'HEPATOMEGALY_OR_SPLENOMEGALY', // 23
      cytopeniaLineages: 2, // 24
      ferritinNgMl: 8500, // 50
      triglyceridesMgDl: 380, // 64
      fibrinogenMgDl: 190, // 30
      astUL: 88, // 19
      hemophagocytosisOnMarrow: false,
      autoimmuneMasOrSepsisTrigger: true
    });
    assert(masAnakinra.hscoreTotal === 259, `MAS HScore is 259 (actual: ${masAnakinra.hscoreTotal})`);
    assert(masAnakinra.recommendedRegimen.includes('Anakinra'), 'Anakinra IL-1 blockade selected for MAS/sepsis trigger');

    // -------------------------------------------------------------------------
    // Phase 140: MYASTHENIC-CRISIS-CHOLINERGIC-GUARD
    // -------------------------------------------------------------------------
    console.log('\n[Phase 140: MYASTHENIC-CRISIS-CHOLINERGIC-GUARD (20/30/40 Rule & Drug Screen)]');

    const mgCrisis = await MyasthenicCrisisGuardService.recordEvaluation({
      patientId: 1,
      vitalCapacityMlKg: 14.5,
      nifCmH2O: -20,
      mepCmH2O: 28,
      bulbarWeaknessOrDysphagia: true,
      muscarinicToxicitySludge: false,
      activeMedications: ['Levofloxacin 750 mg IV', 'Magnesium Sulfate 2g IV', 'Metoprolol 25 mg PO'],
      renalFailureOrHypercoagulable: true
    });
    assert(mgCrisis.crisisType === 'MYASTHENIC_CRISIS', 'Classified as MYASTHENIC_CRISIS');
    assert(mgCrisis.intubation203040Triggered === true, '20/30/40 neuromuscular intubation rule triggered');
    assert(mgCrisis.triggeredParameters.length === 3, `All 3 respiratory parameters breached (actual: ${mgCrisis.triggeredParameters.length})`);
    assert(mgCrisis.offendingMedicationsDetected.length === 3, `Detected all 3 offending drugs (actual: ${mgCrisis.offendingMedicationsDetected.length})`);
    assert(mgCrisis.immunomodulationPlan.includes('PLEX'), 'PLEX preferred over IVIG due to renal/hypercoagulable risk');
    assert(mgCrisis.id !== undefined && mgCrisis.id > 0, `MG crisis eval persisted with ID ${mgCrisis.id}`);

    const cholinergicCrisis = MyasthenicCrisisGuardService.evaluateCrisis({
      patientId: 1,
      vitalCapacityMlKg: 16.0,
      nifCmH2O: -22,
      mepCmH2O: 35,
      bulbarWeaknessOrDysphagia: false,
      muscarinicToxicitySludge: true,
      activeMedications: ['Pyridostigmine 120 mg q3h'],
      renalFailureOrHypercoagulable: false
    });
    assert(cholinergicCrisis.crisisType === 'CHOLINERGIC_CRISIS', 'SLUDGE muscarinic toxicity arbitrated as CHOLINERGIC_CRISIS');

    console.log(`\n================================================================`);
    console.log(`SUITE 13 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 13 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite13Tests();
