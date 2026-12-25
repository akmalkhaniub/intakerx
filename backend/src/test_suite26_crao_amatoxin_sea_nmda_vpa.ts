import { pool } from './db';
import { CentralRetinalArteryOcclusionService } from './services/centralRetinalArteryOcclusion';
import { AmatoxinMushroomLiverService } from './services/amatoxinMushroomLiver';
import { SpinalEpiduralAbscessService } from './services/spinalEpiduralAbscess';
import { AutoimmuneEncephalitisNmdaService } from './services/autoimmuneEncephalitisNmda';
import { ValproicAcidCarnitineExtripService } from './services/valproicAcidCarnitineExtrip';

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

async function runSuite26Tests() {
  console.log('=== RUNNING SUITE 26: CRAO, AMATOXIN, SEA, ANTI-NMDA & VALPROIC ACID (PHASES 201–205) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite26 Test Patient', '1968-07-22', 'F', '555-0126') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 201: CENTRAL-RETINAL-ARTERY-OCCLUSION
    // ------------------------------------------------------------------
    console.log('[Phase 201: CENTRAL-RETINAL-ARTERY-OCCLUSION (Eye Stroke tPA, GCA & Discharge Block)]');
    const craoRes = await CentralRetinalArteryOcclusionService.recordEvaluation({
      patientId,
      patientAgeYears: 68,
      hoursSinceVisionLoss: 2.5,
      painlessMonocularLossWithRapdOrCherryRedSpot: true,
      gcaRedFlagsPresent: true,
      outpatientOphthoDischargeOrdered: true,
      aggressiveBpLoweringOrdered: true
    });
    assert(craoRes.craoEyeStrokeConfirmed === true, 'CRAO acute eye stroke confirmed');
    assert(craoRes.tpaWindowEligible === true, 'Within <= 4.5h IV thrombolysis window');
    assert(craoRes.arteriticGcaScreenMandated === true, 'Arteritic CRAO (GCA) STAT ESR/CRP screen mandated');
    assert(craoRes.outpatientDischargeBlock === true, 'Outpatient ophthalmology discharge block triggered');
    assert(craoRes.bpLoweringBlock === true, 'Aggressive acute BP lowering perfusion-collapse block triggered');
    assert(typeof craoRes.id === 'number' && craoRes.id > 0, `CRAO log persisted with ID ${craoRes.id}`);

    // ------------------------------------------------------------------
    // Phase 202: AMATOXIN-MUSHROOM-LIVER
    // ------------------------------------------------------------------
    console.log('\n[Phase 202: AMATOXIN-MUSHROOM-LIVER (Delayed GI, Silibinin & Phase 2 Honeymoon Block)]');
    const amaRes = await AmatoxinMushroomLiverService.recordEvaluation({
      patientId,
      patientWeightKg: 70,
      giOnsetLatencyHours: 11.5,
      inrValue: 2.6,
      astOrAltUL: 2850,
      hepaticEncephalopathyPresent: false,
      giSymptomsImprovedWithin48hDischargeOrdered: true
    });
    assert(amaRes.amatoxinHighSuspicion === true, 'High amatoxin suspicion (>= 6h GI latency)');
    assert(amaRes.silibininLoadMg === 350, `IV Silibinin load 5 mg/kg * 70kg = 350 mg (actual: ${amaRes.silibininLoadMg})`);
    assert(amaRes.honeymoonDischargeBlock === true, 'Phase 2 false-recovery honeymoon discharge block triggered');
    assert(amaRes.transplantTransferMandated === true, 'STAT liver transplant center transfer mandated (INR 2.6, AST/ALT 2850)');
    assert(typeof amaRes.id === 'number' && amaRes.id > 0, `Amatoxin log persisted with ID ${amaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 203: SPINAL-EPIDURAL-ABSCESS
    // ------------------------------------------------------------------
    console.log('\n[Phase 203: SPINAL-EPIDURAL-ABSCESS (STAT MRI, LP Seeding & Biopsy-Abx Delay Block)]');
    const seaRes = await SpinalEpiduralAbscessService.recordEvaluation({
      patientId,
      severeLocalizedBackPain: true,
      ivduOrBacteremiaOrEpiduralProcedure: true,
      feverOrElevatedEsrCrp: true,
      neurologicDeficitOrSepsisPresent: true,
      lumbarPunctureOrdered: true,
      antibioticsHeldWaitingForBiopsy: true
    });
    assert(seaRes.statMriAndNeurosurgMandated === true, 'STAT whole-spine gadolinium MRI + Neurosurgery mandated');
    assert(seaRes.lumbarPunctureSeedingBlock === true, 'Lumbar puncture purulent meningitis seeding block triggered');
    assert(seaRes.abxDelayForBiopsyBlock === true, 'Neurologic/sepsis antibiotic biopsy-delay block triggered');
    assert(typeof seaRes.id === 'number' && seaRes.id > 0, `SEA log persisted with ID ${seaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 204: AUTOIMMUNE-ENCEPHALITIS-NMDA
    // ------------------------------------------------------------------
    console.log('\n[Phase 204: AUTOIMMUNE-ENCEPHALITIS-NMDA (Empiric Immuno, Haloperidol & Teratoma)]');
    const nmdaRes = await AutoimmuneEncephalitisNmdaService.recordEvaluation({
      patientId,
      subacutePsychosisOrCatatoniaUnder3Mo: true,
      orofacialDyskinesiasOrSeizuresOrAutonomicInstability: true,
      csfPleocytosisOrExtremeDeltaBrushEeg: true,
      haloperidolOrHighPotencyAntipsychoticOrdered: true,
      immunotherapyHeldWaitingForCsfAntibodies: true,
      hsvPcrRuledOutOrAcyclovirStarted: false
    });
    assert(nmdaRes.empiricImmunotherapyMandated === true, 'Empiric IV Methylprednisolone + IVIG/PLEX mandated');
    assert(nmdaRes.haloperidolNmsBlock === true, 'Haloperidol severe NMS-sensitivity block triggered');
    assert(nmdaRes.antibodyWaitDelayBlock === true, 'CSF antibody-panel wait delay block triggered');
    assert(nmdaRes.teratomaScreeningMandated === true, 'Occult ovarian teratoma screening mandated');
    assert(typeof nmdaRes.id === 'number' && nmdaRes.id > 0, `Anti-NMDA log persisted with ID ${nmdaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 205: VALPROIC-ACID-CARNITINE-EXTRIP
    // ------------------------------------------------------------------
    console.log('\n[Phase 205: VALPROIC-ACID-CARNITINE-EXTRIP (IV L-Carnitine, EXTRIP HD & Normal LFT Trap)]');
    const vpaRes = await ValproicAcidCarnitineExtripService.recordEvaluation({
      patientId,
      patientWeightKg: 80,
      serumVpaMgL: 1120,
      serumAmmoniaUmolL: 195,
      encephalopathyOrCerebralEdemaOrShock: true,
      normalLftsAstAlt: true,
      carbapenemCoPrescribedForEpilepsy: true
    });
    assert(vpaRes.ivCarnitineMandated === true, 'STAT IV L-Carnitine mandated');
    assert(vpaRes.ivCarnitineLoadMg === 6000, `IV L-Carnitine load capped at 6000 mg (actual: ${vpaRes.ivCarnitineLoadMg})`);
    assert(vpaRes.extripHdMandated === true, 'EXTRIP emergent hemodialysis mandated (VPA 1120 + coma/NH3 195)');
    assert(vpaRes.normalLftsAmmoniaTrapAlert === true, 'Normal-LFTs VHE diagnostic trap flagged');
    assert(vpaRes.carbapenemInteractionAlert === true, 'Carbapenem-VPA 70-90% level-drop interaction flagged');
    assert(typeof vpaRes.id === 'number' && vpaRes.id > 0, `VPA log persisted with ID ${vpaRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 26 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 26 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite26Tests();
