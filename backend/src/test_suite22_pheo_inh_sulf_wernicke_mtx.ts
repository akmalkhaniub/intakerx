import { pool } from './db';
import { PheochromocytomaAlphaBlockService } from './services/pheochromocytomaAlphaBlock';
import { IsoniazidPyridoxineSeizureService } from './services/isoniazidPyridoxineSeizure';
import { SulfonylureaOctreotideService } from './services/sulfonylureaOctreotide';
import { WernickeThiamineEncephalopathyService } from './services/wernickeThiamineEncephalopathy';
import { MethotrexateGlucarpidaseService } from './services/methotrexateGlucarpidase';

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

async function runSuite22Tests() {
  console.log('=== RUNNING SUITE 22: PHEO, INH PYRIDOXINE, SULFONYLUREA, WERNICKE & MTX (PHASES 181–185) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite22 Test Patient', '1985-06-15', 'F', '555-0122') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 181: PHEOCHROMOCYTOMA-ALPHA-BLOCK
    // ------------------------------------------------------------------
    console.log('[Phase 181: PHEOCHROMOCYTOMA-ALPHA-BLOCK (Phentolamine & Unopposed Beta-Blocker Block)]');
    const pheoRes = await PheochromocytomaAlphaBlockService.recordEvaluation({
      patientId,
      systolicBpMmHg: 228,
      diastolicBpMmHg: 132,
      heartRateBpm: 134,
      classicTriadOrKnownPheo: true,
      adequateAlphaBlockadeEstablished: false,
      betaBlockerOrderedNow: true,
      metoclopramideOrSteroidOrHaloperidolOrdered: true
    });
    assert(pheoRes.alphaBlockadeMandated === true, 'STAT IV alpha-blockade (Phentolamine/Nicardipine) mandated');
    assert(pheoRes.unopposedBetaBlockerBlock === true, 'Unopposed beta-blocker catastrophe block triggered');
    assert(pheoRes.crisisTriggerDrugBlock === true, 'Metoclopramide/Steroid/Haloperidol crisis trigger block triggered');
    assert(typeof pheoRes.id === 'number' && pheoRes.id > 0, `Pheo crisis log persisted with ID ${pheoRes.id}`);

    // ------------------------------------------------------------------
    // Phase 182: ISONIAZID-PYRIDOXINE-SEIZURE
    // ------------------------------------------------------------------
    console.log('\n[Phase 182: ISONIAZID-PYRIDOXINE-SEIZURE (Gram-for-Gram B6 & Phenytoin Block)]');
    const inhRes = await IsoniazidPyridoxineSeizureService.recordEvaluation({
      patientId,
      patientWeightKg: 65,
      knownInhIngestedGrams: 6.0,
      activeSeizuresOrComa: true,
      serumLactateMmolL: 13.5,
      phenytoinOrFosphenytoinOrdered: true
    });
    assert(inhRes.pyridoxineStatMandated === true, 'STAT IV Pyridoxine (Vitamin B6) mandated');
    assert(inhRes.pyridoxineDoseGrams === 6.0, `Gram-for-gram IV Pyridoxine = 6.0 g (actual: ${inhRes.pyridoxineDoseGrams})`);
    assert(inhRes.benzodiazepineSynergyMandated === true, 'Synergistic IV benzodiazepine directive triggered');
    assert(inhRes.phenytoinIneffectiveBlock === true, 'Phenytoin ineffective + CYP2C19 block triggered');
    assert(typeof inhRes.id === 'number' && inhRes.id > 0, `INH log persisted with ID ${inhRes.id}`);

    // ------------------------------------------------------------------
    // Phase 183: SULFONYLUREA-OCTREOTIDE
    // ------------------------------------------------------------------
    console.log('\n[Phase 183: SULFONYLUREA-OCTREOTIDE (Octreotide, D50 Rebound Trap & 24h Discharge Block)]');
    const sulfRes = await SulfonylureaOctreotideService.recordEvaluation({
      patientId,
      patientWeightKg: 75,
      nadirGlucoseMgDl: 34,
      d50BolusesGivenCount: 3,
      octreotideAlreadyStarted: false,
      renalImpairmentOrElderlyOrToddler: true,
      hoursObservedOffDextroseAndOctreotide: 6,
      edDischargeRequestedNow: true
    });
    assert(sulfRes.octreotideMandated === true, 'STAT Octreotide mandated for sulfonylurea hypoglycemia');
    assert(sulfRes.octreotideDoseMcg === 50, `Octreotide capped at 50 mcg q6h (actual: ${sulfRes.octreotideDoseMcg})`);
    assert(sulfRes.d50ReboundTrapAlert === true, 'Repeated D50W rebound insulin-surge trap alert triggered');
    assert(sulfRes.prematureDischargeBlock === true, 'Premature ED discharge block triggered (< 24h observation)');
    assert(typeof sulfRes.id === 'number' && sulfRes.id > 0, `Sulfonylurea log persisted with ID ${sulfRes.id}`);

    // ------------------------------------------------------------------
    // Phase 184: WERNICKE-THIAMINE-ENCEPHALOPATHY
    // ------------------------------------------------------------------
    console.log('\n[Phase 184: WERNICKE-THIAMINE-ENCEPHALOPATHY (Caine Criteria, 500mg IV & Dextrose Guard)]');
    const wernickeRes = await WernickeThiamineEncephalopathyService.recordEvaluation({
      patientId,
      dietaryDeficiencyOrAlcoholOrBariatric: true,
      oculomotorAbnormalities: true,
      cerebellarDysfunctionAtaxia: true,
      alteredMentalStatusOrMemoryImpairment: true,
      serumMagnesiumMgDl: 1.3,
      lowDose100MgOrOralThiamineOrdered: true,
      ivDextroseOrderedBeforeThiamine: true,
      severeHypoglycemiaUnder60: false
    });
    assert(wernickeRes.caineCriteriaScore === 4, `Caine criteria score = 4/4 (actual: ${wernickeRes.caineCriteriaScore})`);
    assert(wernickeRes.highDoseIvThiamineMandated === true, 'High-dose 500 mg IV Thiamine TID mandated');
    assert(wernickeRes.underdosingOrOralBlock === true, '100 mg / oral thiamine underdosing block triggered');
    assert(wernickeRes.dextroseBeforeThiamineBlock === true, 'Dextrose-before-thiamine Korsakoff precipitation block triggered');
    assert(wernickeRes.magnesiumCofactorRepletionRequired === true, 'Hypomagnesemia cofactor repletion guard triggered');
    assert(typeof wernickeRes.id === 'number' && wernickeRes.id > 0, `Wernicke log persisted with ID ${wernickeRes.id}`);

    // ------------------------------------------------------------------
    // Phase 185: METHOTREXATE-GLUCARPIDASE-RESCUE
    // ------------------------------------------------------------------
    console.log('\n[Phase 185: METHOTREXATE-GLUCARPIDASE-RESCUE (Glucarpidase 50 U/kg & Folic Acid Block)]');
    const mtxRes = await MethotrexateGlucarpidaseService.recordEvaluation({
      patientId,
      patientWeightKg: 72,
      hoursPostInfusion: 48,
      serumMtxUmolL: 4.2,
      creatinineRiseGe50PctOrAki: true,
      urinePh: 6.0,
      folicAcidOrderedInsteadOfLeucovorin: true,
      nsaidOrPpiOrTmpSmxOrdered: true
    });
    assert(mtxRes.delayedClearancePresent === true, 'Delayed 48h MTX clearance (>= 1.0 umol/L) detected');
    assert(mtxRes.glucarpidaseMandated === true, 'STAT Glucarpidase (Voraxaze) mandated for delayed clearance + AKI');
    assert(mtxRes.glucarpidaseDoseUnits === 3600, `Glucarpidase 50 U/kg * 72kg = 3600 units (actual: ${mtxRes.glucarpidaseDoseUnits})`);
    assert(mtxRes.urinaryAlkalinizationNeeded === true, 'Urinary alkalinization (target pH >= 7.0) mandated');
    assert(mtxRes.folicAcidSubstitutionBlock === true, 'Plain Folic Acid substitution block triggered (must use Leucovorin)');
    assert(mtxRes.nephrotoxicClearanceBlock === true, 'NSAID/PPI/TMP-SMX clearance interaction block triggered');
    assert(typeof mtxRes.id === 'number' && mtxRes.id > 0, `Methotrexate log persisted with ID ${mtxRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 22 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 22 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite22Tests();
