import { pool } from './db';
import { HyponatremiaOdsGuardService } from './services/hyponatremiaOdsGuard';
import { HydrofluoricAcidCalciumService } from './services/hydrofluoricAcidCalcium';
import { InfectiveEndocarditisSurgeryService } from './services/infectiveEndocarditisSurgery';
import { ColchicineToxicityGuardService } from './services/colchicineToxicityGuard';
import { EpiglottitisAirwayGuardService } from './services/epiglottitisAirwayGuard';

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

async function runSuite23Tests() {
  console.log('=== RUNNING SUITE 23: HYPONATREMIA ODS, HF BURN, ENDOCARDITIS, COLCHICINE & EPIGLOTTITIS (PHASES 186–190) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite23 Test Patient', '1982-09-20', 'M', '555-0123') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 186: HYPONATREMIA-ODS-GUARD
    // ------------------------------------------------------------------
    console.log('[Phase 186: HYPONATREMIA-ODS-GUARD (3% Saline Rescue, DDAVP Brake & Edelman K+)]');
    const hyponaRes = await HyponatremiaOdsGuardService.recordEvaluation({
      patientId,
      baselineNaMeqL: 108,
      currentNaMeqL: 117, // +9.0 mEq/L exceeds high-ODS-risk cap of 8
      severeNeuroSymptoms: true,
      highOdsRiskFactors: true,
      urineOutputMlHr: 280,
      urineOsmolalityMosmKg: 110,
      serumPotassiumMeqL: 2.8
    });
    assert(hyponaRes.naRise24hMeqL === 9.0, `24h Na+ rise = +9.0 mEq/L (actual: ${hyponaRes.naRise24hMeqL})`);
    assert(hyponaRes.safe24hCorrectionCapMeqL === 8, 'High-ODS-risk 24h cap is 8 mEq/L');
    assert(hyponaRes.hypertonicSalineBolusMandated === true, 'STAT 3% Hypertonic Saline bolus mandated for severe neuro symptoms');
    assert(hyponaRes.ddavpAndD5wBrakeMandated === true, 'DDAVP + D5W ODS overcorrection/aquaresis brake activated');
    assert(hyponaRes.potassiumNaMultiplierAlert === true, 'Edelman hypokalemia Na+ rise multiplier alert triggered');
    assert(typeof hyponaRes.id === 'number' && hyponaRes.id > 0, `Hyponatremia log persisted with ID ${hyponaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 187: HYDROFLUORIC-ACID-CALCIUM
    // ------------------------------------------------------------------
    console.log('\n[Phase 187: HYDROFLUORIC-ACID-CALCIUM (Systemic VF Risk & SubQ CaCl2 Block)]');
    const hfRes = await HydrofluoricAcidCalciumService.recordEvaluation({
      patientId,
      hfConcentrationPct: 70,
      tbsaBurnPct: 3,
      inhalationalOrIngestionExposure: false,
      ionizedCalciumMmolL: 0.78,
      qtcMs: 542,
      subqOrIaCalciumChlorideOrdered: true,
      refractoryDigitalPain: true
    });
    assert(hfRes.systemicVfRiskHigh === true, 'High systemic fluoride hypocalcemic VF risk detected');
    assert(hfRes.ivCalciumGluconateStatMandated === true, 'STAT IV Calcium Gluconate mandated');
    assert(hfRes.intraArterialCalciumIndicated === true, 'Intra-arterial Calcium Gluconate indicated for refractory digital pain');
    assert(hfRes.subqCacl2NecrosisBlock === true, 'SubQ/IA Calcium Chloride digital necrosis block triggered');
    assert(hfRes.magnesiumAndPotassiumGuard === true, 'IV Magnesium + Hyperkalemia co-guard triggered');
    assert(typeof hfRes.id === 'number' && hfRes.id > 0, `HF burn log persisted with ID ${hfRes.id}`);

    // ------------------------------------------------------------------
    // Phase 188: INFECTIVE-ENDOCARDITIS-SURGERY
    // ------------------------------------------------------------------
    console.log('\n[Phase 188: INFECTIVE-ENDOCARDITIS-SURGERY (Root Abscess AV Block & ICH Anticoag Block)]');
    const ieRes = await InfectiveEndocarditisSurgeryService.recordEvaluation({
      patientId,
      vegetationSizeMm: 14.5,
      acuteHeartFailureOrSevereRegurg: true,
      newAvBlockOrPrProlongationOrAbscess: true,
      priorEmbolicEvent: true,
      persistentBacteremiaGe5Days: false,
      nativeValveAnticoagulationOrderedForEmboli: true,
      bloodCultureSetsDrawnBeforeAbx: 1,
      septicShockPresent: false
    });
    assert(ieRes.urgentValveSurgeryMandated === true, 'ACC/AHA Class I urgent valve surgery mandated');
    assert(ieRes.surgeryTriggers.length === 3, `3 surgical triggers detected (actual: ${ieRes.surgeryTriggers.length})`);
    assert(ieRes.abscessAvBlockAlert === true, 'Aortic root abscess conduction block alert triggered');
    assert(ieRes.anticoagIchBlock === true, 'Native-valve IE anticoagulation ICH block triggered');
    assert(ieRes.bloodCultureStewardshipAlert === true, 'Blood culture stewardship (< 3 sets) alert triggered');
    assert(typeof ieRes.id === 'number' && ieRes.id > 0, `Endocarditis log persisted with ID ${ieRes.id}`);

    // ------------------------------------------------------------------
    // Phase 189: COLCHICINE-TOXICITY-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 189: COLCHICINE-TOXICITY-GUARD (0.8 mg/kg Lethal MODS, HD Block & CYP3A4)]');
    const colchRes = await ColchicineToxicityGuardService.recordEvaluation({
      patientId,
      patientWeightKg: 60,
      totalColchicineIngestedMg: 54, // 0.90 mg/kg => LETHAL_MODS (>=0.8)
      hoursSinceIngestion: 4,
      cyp3a4OrPgpInhibitorCoPrescribed: true,
      hemodialysisOrderedForClearance: true,
      renalOrHepaticImpairment: true
    });
    assert(colchRes.colchicineMgKg === 0.9, `Colchicine dose = 0.90 mg/kg (actual: ${colchRes.colchicineMgKg})`);
    assert(colchRes.mortalityRiskTier === 'LETHAL_MODS (>=0.8)', 'Mortality tier is LETHAL_MODS (>=0.8)');
    assert(colchRes.multiDoseCharcoalIndicated === true, 'Multi-dose activated charcoal (MDAC) mandated');
    assert(colchRes.gcsfFilgrastimPlanningMandated === true, 'Early G-CSF (Filgrastim) neutropenia planning mandated');
    assert(colchRes.hemodialysisIneffectiveBlock === true, 'Hemodialysis ineffective clearance block triggered');
    assert(colchRes.cyp3a4PgpInteractionBlock === true, 'Lethal CYP3A4/P-gp interaction block triggered');
    assert(typeof colchRes.id === 'number' && colchRes.id > 0, `Colchicine log persisted with ID ${colchRes.id}`);

    // ------------------------------------------------------------------
    // Phase 190: EPIGLOTTITIS-AIRWAY-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 190: EPIGLOTTITIS-AIRWAY-GUARD (OR Airway, Tongue Depressor & Agitation Block)]');
    const epiRes = await EpiglottitisAirwayGuardService.recordEvaluation({
      patientId,
      tripodingOrDroolingOrStridor: true,
      muffledVoiceOrThumbprintSign: true,
      isPediatricPatient: true,
      tongueDepressorOrSupineCtOrdered: true,
      routineIvOrPhlebotomyBeforeAirwayOrdered: true
    });
    assert(epiRes.orAirwaySetupMandated === true, 'OR-controlled ENT + Anesthesia airway setup mandated');
    assert(epiRes.tongueDepressorSupineBlock === true, 'Tongue depressor / supine CT laryngospasm block triggered');
    assert(epiRes.agitationIvDelayAlert === true, 'Pediatric agitation IV/phlebotomy delay alert triggered');
    assert(typeof epiRes.id === 'number' && epiRes.id > 0, `Epiglottitis log persisted with ID ${epiRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 23 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 23 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite23Tests();
