import { pool } from './db';
import { CerebralVenousSinusThrombosisService } from './services/cerebralVenousSinusThrombosis';
import { LeadEncephalopathyChelationService } from './services/leadEncephalopathyChelation';
import { PeripartumCardiomyopathyService } from './services/peripartumCardiomyopathy';
import { SpontaneousBacterialPeritonitisService } from './services/spontaneousBacterialPeritonitis';
import { TraliTacoArbitratorService } from './services/traliTacoArbitrator';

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

async function runSuite28Tests() {
  console.log('=== RUNNING SUITE 28: CVST, LEAD, PPCM, SBP ALBUMIN & TRALI/TACO (PHASES 211–215) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite28 Test Patient', '1991-05-11', 'F', '555-0128') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 211: CEREBRAL-VENOUS-SINUS-THROMBOSIS
    // ------------------------------------------------------------------
    console.log('[Phase 211: CEREBRAL-VENOUS-SINUS-THROMBOSIS (Heparin Despite ICH & Hemicraniectomy)]');
    const cvstRes = await CerebralVenousSinusThrombosisService.recordEvaluation({
      patientId,
      ctvOrMrvConfirmedCvst: true,
      venousHemorrhagicInfarctOnCt: true,
      anticoagulationWithheldDueToHemorrhage: true,
      midlineShiftOrHerniationOrGcsLe8: true,
      routineSteroidsOrderedWithoutVasculitis: true
    });
    assert(cvstRes.therapeuticHeparinMandated === true, 'STAT therapeutic Heparin/LMWH mandated despite venous ICH');
    assert(cvstRes.hemorrhageWithholdBlock === true, 'Venous hemorrhage anticoagulation withhold block triggered');
    assert(cvstRes.hemicraniectomyAlert === true, 'Decompressive hemicraniectomy alert triggered for herniation');
    assert(cvstRes.routineSteroidHarmAlert === true, 'Routine corticosteroid harm alert triggered');
    assert(typeof cvstRes.id === 'number' && cvstRes.id > 0, `CVST log persisted with ID ${cvstRes.id}`);

    // ------------------------------------------------------------------
    // Phase 212: LEAD-ENCEPHALOPATHY-CHELATION
    // ------------------------------------------------------------------
    console.log('\n[Phase 212: LEAD-ENCEPHALOPATHY-CHELATION (BAL-Before-EDTA & LP Herniation Block)]');
    const leadRes = await LeadEncephalopathyChelationService.recordEvaluation({
      patientId,
      bloodLeadLevelMcgDl: 86,
      isPediatricPatient: true,
      encephalopathyOrPapilledemaPresent: true,
      edtaOrderedBeforeOrWithoutBal: true,
      peanutAllergyOrG6pdDeficiency: true,
      lumbarPunctureOrdered: true
    });
    assert(leadRes.dualBalEdtaMandated === true, 'Sequential dual BAL + CaNa2EDTA chelation mandated (BLL 86)');
    assert(leadRes.edtaBeforeBalBlock === true, 'CaNa2EDTA-before-BAL cerebral edema block triggered');
    assert(leadRes.balPeanutG6pdAlert === true, 'BAL peanut-oil / G6PD hemolysis alert triggered');
    assert(leadRes.lpHerniationBlock === true, 'Lumbar puncture cerebellar herniation block triggered');
    assert(typeof leadRes.id === 'number' && leadRes.id > 0, `Lead chelation log persisted with ID ${leadRes.id}`);

    // ------------------------------------------------------------------
    // Phase 213: PERIPARTUM-CARDIOMYOPATHY
    // ------------------------------------------------------------------
    console.log('\n[Phase 213: PERIPARTUM-CARDIOMYOPATHY (Antepartum Teratogen Block & Anticoagulation)]');
    const ppcmRes = await PeripartumCardiomyopathyService.recordEvaluation({
      patientId,
      lvefPct: 22,
      stillPregnantAntepartum: true,
      aceiArbArniOrMraOrdered: true,
      bromocriptineOrdered: true,
      cardiogenicShockPresent: true
    });
    assert(ppcmRes.ppcmConfirmed === true, 'PPCM confirmed (LVEF 22% < 45%)');
    assert(ppcmRes.teratogenicGdmtBlock === true, 'Antepartum ACEi/ARB/ARNI/MRA teratogenicity block triggered');
    assert(ppcmRes.anticoagulationMandated === true, 'Thromboembolic anticoagulation mandated (LVEF <= 35% + Bromocriptine)');
    assert(ppcmRes.mcsShockEscalation === true, 'Cardiogenic shock / MCS escalation triggered');
    assert(typeof ppcmRes.id === 'number' && ppcmRes.id > 0, `PPCM log persisted with ID ${ppcmRes.id}`);

    // ------------------------------------------------------------------
    // Phase 214: SPONTANEOUS-BACTERIAL-PERITONITIS
    // ------------------------------------------------------------------
    console.log('\n[Phase 214: SPONTANEOUS-BACTERIAL-PERITONITIS (Sort Albumin, NSBB Block & Runyon)]');
    const sbpRes = await SpontaneousBacterialPeritonitisService.recordEvaluation({
      patientId,
      patientWeightKg: 70,
      asciticPmnCount: 640,
      serumBilirubinMgDl: 5.4,
      serumCreatinineMgDl: 1.8,
      serumBunMgDl: 38,
      systolicBpMmHg: 86,
      serumSodiumMeqL: 126,
      nsbbContinuedActive: true,
      runyonCriteriaCount: 2
    });
    assert(sbpRes.sbpConfirmed === true, 'SBP confirmed (PMN 640 >= 250)');
    assert(sbpRes.albuminDay1Grams === 105, `Sort-trial Day 1 Albumin 1.5 g/kg * 70kg = 105 g (actual: ${sbpRes.albuminDay1Grams})`);
    assert(sbpRes.albuminDay3Grams === 70, `Sort-trial Day 3 Albumin 1.0 g/kg * 70kg = 70 g (actual: ${sbpRes.albuminDay3Grams})`);
    assert(sbpRes.nsbbHrsBlock === true, 'NSBB window-hypothesis HRS block triggered');
    assert(sbpRes.secondaryPeritonitisAlert === true, 'Secondary bacterial peritonitis (Runyon >= 2) surgical alert triggered');
    assert(typeof sbpRes.id === 'number' && sbpRes.id > 0, `SBP log persisted with ID ${sbpRes.id}`);

    // ------------------------------------------------------------------
    // Phase 215: TRALI-TACO-ARBITRATOR
    // ------------------------------------------------------------------
    console.log('\n[Phase 215: TRALI-TACO-ARBITRATOR (TRALI Non-Cardiogenic & Diuretic-Shock Block)]');
    const traliRes = await TraliTacoArbitratorService.recordEvaluation({
      patientId,
      hoursSinceTransfusion: 2,
      pao2Fio2Ratio: 165,
      bilateralInfiltratesPresent: true,
      hypertensionHighJvpOrHighBnp: false,
      hypotensionFeverOrTransientLeukopenia: true,
      aggressiveFurosemideDiureticOrdered: true
    });
    assert(traliRes.likelySyndrome === 'TRALI_NONCARDIOGENIC', `Arbitrated as TRALI_NONCARDIOGENIC (actual: ${traliRes.likelySyndrome})`);
    assert(traliRes.stopTransfusionAndBloodBankMandated === true, 'Immediate transfusion stop + Blood Bank quarantine mandated');
    assert(traliRes.traliDiureticShockBlock === true, 'TRALI aggressive Furosemide shock block triggered');
    assert(typeof traliRes.id === 'number' && traliRes.id > 0, `TRALI/TACO log persisted with ID ${traliRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 28 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 28 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite28Tests();
