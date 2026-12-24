import { pool } from './db';
import { CaudaEquinaDecompressionService } from './services/caudaEquinaDecompression';
import { BoerhaaveEsophagealPerfService } from './services/boerhaaveEsophagealPerf';
import { MetforminMalaExtripService } from './services/metforminMalaExtrip';
import { GiantCellArteritisVisionService } from './services/giantCellArteritisVision';
import { IntrathecalBaclofenWithdrawalService } from './services/intrathecalBaclofenWithdrawal';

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

async function runSuite25Tests() {
  console.log('=== RUNNING SUITE 25 (BICENTENNIAL): CES, BOERHAAVE, MALA EXTRIP, GCA & ITB (PHASES 196–200) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite25 Test Patient', '1965-11-03', 'F', '555-0125') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 196: CAUDA-EQUINA-DECOMPRESSION
    // ------------------------------------------------------------------
    console.log('[Phase 196: CAUDA-EQUINA-DECOMPRESSION (PVR Retention, Outpatient MRI & Rectal Tone Trap)]');
    const cesRes = await CaudaEquinaDecompressionService.recordEvaluation({
      patientId,
      saddleAnesthesiaOrPerinealNumbness: true,
      bilateralSciaticaOrMotorWeakness: true,
      postVoidResidualMl: 620,
      urinaryOrBowelIncontinence: true,
      normalRectalToneDocumented: true,
      outpatientMriOrDischargeOrdered: true
    });
    assert(cesRes.cesClassification === 'CES_RETENTION (CES-R)', `Classified as CES_RETENTION (actual: ${cesRes.cesClassification})`);
    assert(cesRes.emergentMriAndSpineMandated === true, 'STAT whole-lumbar MRI + Neurosurgery activation mandated');
    assert(cesRes.outpatientMriDelayBlock === true, 'Outpatient MRI / ED discharge delay block triggered');
    assert(cesRes.normalRectalToneTrapWarning === true, 'Normal rectal tone false-reassurance trap flagged');
    assert(typeof cesRes.id === 'number' && cesRes.id > 0, `CES log persisted with ID ${cesRes.id}`);

    // ------------------------------------------------------------------
    // Phase 197: BOERHAAVE-ESOPHAGEAL-PERF
    // ------------------------------------------------------------------
    console.log('\n[Phase 197: BOERHAAVE-ESOPHAGEAL-PERF (Water-Soluble CT, Barium & Blind NG Block)]');
    const boerRes = await BoerhaaveEsophagealPerfService.recordEvaluation({
      patientId,
      forcefulVomitingWithRetrosternalPain: true,
      subcutaneousEmphysemaOrPneumomediastinum: true,
      leftPleuralEffusionOrHighPleuralAmylase: true,
      hoursSinceOnset: 8,
      bariumSwallowOrderedFirst: true,
      blindNgTubeInsertionOrdered: true
    });
    assert(boerRes.boerhaaveSuspected === true, 'Boerhaave esophageal perforation suspected');
    assert(boerRes.withinPrimaryRepair24hWindow === true, 'Within <24h primary surgical repair window');
    assert(boerRes.bariumMediastinitisBlock === true, 'Barium swallow chemical mediastinitis block triggered');
    assert(boerRes.blindNgTubeBlock === true, 'Blind NG tube mediastinal perforation block triggered');
    assert(typeof boerRes.id === 'number' && boerRes.id > 0, `Boerhaave log persisted with ID ${boerRes.id}`);

    // ------------------------------------------------------------------
    // Phase 198: METFORMIN-MALA-EXTRIP
    // ------------------------------------------------------------------
    console.log('\n[Phase 198: METFORMIN-MALA-EXTRIP (EXTRIP iHD Mandate & Continued Metformin Block)]');
    const malaRes = await MetforminMalaExtripService.recordEvaluation({
      patientId,
      serumLactateMmolL: 23.4,
      arterialPh: 6.92,
      akiOrEgfrUnder30: true,
      shockOrStandardTherapyFailure: false,
      metforminOrNephrotoxinStillActive: true,
      crrtOrderedInsteadOfIhdWhileStable: true
    });
    assert(malaRes.extripIhdMandated === true, 'EXTRIP emergent intermittent Hemodialysis mandated (Lactate 23.4, pH 6.92)');
    assert(malaRes.continuedMetforminBlock === true, 'Continued Metformin / nephrotoxin block triggered');
    assert(malaRes.crrtSuboptimalClearanceAlert === true, 'CRRT-over-iHD suboptimal clearance optimization alert triggered');
    assert(typeof malaRes.id === 'number' && malaRes.id > 0, `MALA log persisted with ID ${malaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 199: GIANT-CELL-ARTERITIS-VISION
    // ------------------------------------------------------------------
    console.log('\n[Phase 199: GIANT-CELL-ARTERITIS-VISION (IV Methylpred Pulse & Biopsy-Wait Block)]');
    const gcaRes = await GiantCellArteritisVisionService.recordEvaluation({
      patientId,
      patientAgeYears: 74,
      temporalHeadacheOrJawClaudication: true,
      elevatedEsrOrCrp: true,
      visualLossOrAmaurosisOrDiplopia: true,
      steroidsHeldWaitingForBiopsy: true,
      oralPrednisoneOnlyOrderedWithVisualThreat: true
    });
    assert(gcaRes.gcaSuspected === true, 'Giant Cell Arteritis suspected (age 74 + jaw claudication + ESR/CRP)');
    assert(gcaRes.ivMethylpredPulseMandated === true, 'STAT IV Methylprednisolone 1000 mg pulse mandated for visual threat');
    assert(gcaRes.biopsyWaitBlindnessBlock === true, 'Temporal artery biopsy wait blindness block triggered');
    assert(gcaRes.oralOnlyVisualThreatBlock === true, 'Oral-only steroid underdosing block triggered for visual loss');
    assert(typeof gcaRes.id === 'number' && gcaRes.id > 0, `GCA log persisted with ID ${gcaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 200: INTRATHECAL-BACLOFEN-WITHDRAWAL
    // ------------------------------------------------------------------
    console.log('\n[Phase 200 (BICENTENNIAL): INTRATHECAL-BACLOFEN-WITHDRAWAL (Pump Rescue & Oral-Only Block)]');
    const itbRes = await IntrathecalBaclofenWithdrawalService.recordEvaluation({
      patientId,
      implantedBaclofenPumpPresent: true,
      reboundSpasticityOrPruritus: true,
      coreTempC: 40.3,
      autonomicInstabilityOrRhabdo: true,
      oralBaclofenOnlyOrdered: true
    });
    assert(itbRes.itbWithdrawalActive === true, 'Acute Intrathecal Baclofen (ITB) withdrawal syndrome detected');
    assert(itbRes.statPumpInterrogationAndIcuBridgeMandated === true, 'STAT pump interrogation + IV benzo/propofol ICU bridge mandated');
    assert(itbRes.oralBaclofenOnlyBlock === true, 'Oral-baclofen-only failure block triggered (<1% CSF penetration)');
    assert(itbRes.sepsisNmsMimicWarning === true, 'Sepsis / NMS / Serotonin mimic diagnostic trap flagged');
    assert(typeof itbRes.id === 'number' && itbRes.id > 0, `ITB withdrawal log persisted with ID ${itbRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 25 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 25 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite25Tests();
