import { pool } from './db';
import { ToxicMegacolonGuardService } from './services/toxicMegacolonGuard';
import { AcuteIntermittentPorphyriaService } from './services/acuteIntermittentPorphyria';
import { TetanusHtigSpasmGuardService } from './services/tetanusHtigSpasmGuard';
import { HighAltitudeHaceHapeService } from './services/highAltitudeHaceHape';
import { PediatricIntussusceptionService } from './services/pediatricIntussusception';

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

async function runSuite29Tests() {
  console.log('=== RUNNING SUITE 29: MEGACOLON, PORPHYRIA, TETANUS, HACE/HAPE & INTUSSUSCEPTION (PHASES 216–220) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite29 Test Patient', '1987-03-25', 'M', '555-0129') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 216: TOXIC-MEGACOLON-GUARD
    // ------------------------------------------------------------------
    console.log('[Phase 216: TOXIC-MEGACOLON-GUARD (Colon >=6cm, Antimotility & Colonoscopy Block)]');
    const megaRes = await ToxicMegacolonGuardService.recordEvaluation({
      patientId,
      transverseColonDiameterCm: 7.4,
      systemicToxicityPresent: true,
      suspectedFulminantCdiff: true,
      ileusPresent: true,
      freeAirOrPeritonitisPresent: true,
      antimotilityOrOpioidOrdered: true,
      fullColonoscopyOrBariumEnemaOrdered: true
    });
    assert(megaRes.toxicMegacolonConfirmed === true, 'Toxic megacolon confirmed (7.4 cm >= 6.0 cm)');
    assert(megaRes.statSubtotalColectomyMandated === true, 'STAT subtotal colectomy mandated for free air/peritonitis');
    assert(megaRes.antimotilityOpioidBlock === true, 'Antimotility/opioid perforation block triggered');
    assert(megaRes.colonoscopyBariumBlock === true, 'Full colonoscopy / barium enema rupture block triggered');
    assert(typeof megaRes.id === 'number' && megaRes.id > 0, `Toxic megacolon log persisted with ID ${megaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 217: ACUTE-INTERMITTENT-PORPHYRIA
    // ------------------------------------------------------------------
    console.log('\n[Phase 217: ACUTE-INTERMITTENT-PORPHYRIA (IV Hemin 4 mg/kg & Porphyrinogenic Block)]');
    const aipRes = await AcuteIntermittentPorphyriaService.recordEvaluation({
      patientId,
      patientWeightKg: 65,
      elevatedUrinePbgOrKnownAip: true,
      severeNeurovisceralPainOrHyponatremiaOrNeuropathy: true,
      heminDelayedOrPending: true,
      porphyrinogenicDrugOrdered: true
    });
    assert(aipRes.ivHeminMandated === true, 'STAT IV Hemin mandated');
    assert(aipRes.heminDoseMg === 260, `IV Hemin 4 mg/kg * 65kg = 260 mg/day (actual: ${aipRes.heminDoseMg})`);
    assert(aipRes.dextroseBridgeMandated === true, 'IV D10W carbohydrate ALAS1-suppression bridge mandated');
    assert(aipRes.porphyrinogenicDrugBlock === true, 'Porphyrinogenic ALAS1-inducer drug block triggered');
    assert(typeof aipRes.id === 'number' && aipRes.id > 0, `Porphyria log persisted with ID ${aipRes.id}`);

    // ------------------------------------------------------------------
    // Phase 218: TETANUS-HTIG-SPASM-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 218: TETANUS-HTIG-SPASM-GUARD (HTIG 500 IU, Penicillin GABA Caution & Trach)]');
    const tetRes = await TetanusHtigSpasmGuardService.recordEvaluation({
      patientId,
      trismusOrOpisthotonusOrReflexSpasms: true,
      autonomicStormOrLaryngospasmPresent: true,
      penicillinGOrdered: true,
      htigAndVaccineSameSiteOrdered: true
    });
    assert(tetRes.htig500IuMandated === true, 'STAT HTIG 500 IU IM mandated');
    assert(tetRes.penicillinGabaCaution === true, 'Penicillin G GABA-A antagonism caution triggered (use Metronidazole)');
    assert(tetRes.earlyTracheostomyAlert === true, 'Early elective tracheostomy alert triggered');
    assert(tetRes.sameSiteInactivationBlock === true, 'HTIG + Tdap same-site separation block triggered');
    assert(typeof tetRes.id === 'number' && tetRes.id > 0, `Tetanus log persisted with ID ${tetRes.id}`);

    // ------------------------------------------------------------------
    // Phase 219: HIGH-ALTITUDE-HACE-HAPE
    // ------------------------------------------------------------------
    console.log('\n[Phase 219: HIGH-ALTITUDE-HACE-HAPE (STAT Descent, Furosemide & Ascent Block)]');
    const altRes = await HighAltitudeHaceHapeService.recordEvaluation({
      patientId,
      altitudeMeters: 4200,
      truncalAtaxiaOrEncephalopathy: true,
      dyspneaAtRestOrPinkFrothySputumOrCrackles: true,
      furosemideDiureticOrderedForHape: true,
      continuedAscentOrStayingAtAltitudePlanned: true
    });
    assert(altRes.haceConfirmed === true && altRes.hapeConfirmed === true, 'Both HACE and HAPE confirmed at 4200 m');
    assert(altRes.immediateDescentMandated === true, 'Immediate descent + O2 mandated');
    assert(altRes.hapeFurosemideBlock === true, 'HAPE Furosemide hypovolemic-shock block triggered');
    assert(altRes.continuedAscentBlock === true, 'Continued ascent / sleeping higher fatal block triggered');
    assert(typeof altRes.id === 'number' && altRes.id > 0, `High altitude log persisted with ID ${altRes.id}`);

    // ------------------------------------------------------------------
    // Phase 220: PEDIATRIC-INTUSSUSCEPTION
    // ------------------------------------------------------------------
    console.log('\n[Phase 220: PEDIATRIC-INTUSSUSCEPTION (Perforation Enema Block & Lead-Point Age)]');
    const intRes = await PediatricIntussusceptionService.recordEvaluation({
      patientId,
      patientAgeMonths: 78, // 6.5 yrs => lead point alert!
      targetSignOnUltrasoundOrCurrantJelly: true,
      peritonitisOrFreeAirOrRefractoryShock: true,
      pneumaticOrHydrostaticEnemaOrdered: true
    });
    assert(intRes.statPedsSurgeryMandated === true, 'STAT Pediatric Surgery OR laparotomy mandated');
    assert(intRes.enemaPerforationBlock === true, 'Pneumatic/hydrostatic enema perforation block triggered');
    assert(intRes.leadPointAgeAlert === true, 'Pathologic lead-point age > 5 years alert triggered');
    assert(typeof intRes.id === 'number' && intRes.id > 0, `Intussusception log persisted with ID ${intRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 29 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 29 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite29Tests();
