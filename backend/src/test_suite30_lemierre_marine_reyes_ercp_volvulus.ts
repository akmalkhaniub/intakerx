import { pool } from './db';
import { LemierresSyndromeGuardService } from './services/lemierresSyndromeGuard';
import { MarineNeurotoxinArbitratorService } from './services/marineNeurotoxinArbitrator';
import { ReyesSyndromeAspirinGuardService } from './services/reyesSyndromeAspirinGuard';
import { PostErcpPancreatitisGuardService } from './services/postErcpPancreatitisGuard';
import { SigmoidVolvulusGuardService } from './services/sigmoidVolvulusGuard';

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

async function runSuite30Tests() {
  console.log('=== RUNNING SUITE 30: LEMIERRE\'S, MARINE TOXINS, REYE\'S, POST-ERCP & VOLVULUS (PHASES 221–225) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite30 Test Patient', '1995-01-10', 'M', '555-0130') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 221: LEMIERRES-SYNDROME-GUARD
    // ------------------------------------------------------------------
    console.log('[Phase 221: LEMIERRES-SYNDROME-GUARD (Anaerobic Coverage Block & Cavernous Anticoag)]');
    const lemRes = await LemierresSyndromeGuardService.recordEvaluation({
      patientId,
      recentPharyngitisWithLateralNeckPainFever: true,
      ijvThrombosisOrCavitaryLungEmboli: true,
      cavernousSinusExtensionOrRefractoryBacteremia: true,
      macrolideOrSoloCephalosporinOrdered: true
    });
    assert(lemRes.lemierresSuspected === true, 'Lemierre\'s syndrome confirmed');
    assert(lemRes.anaerobicCoverageFailureBlock === true, 'Macrolide/solo-cephalosporin anaerobic failure block triggered');
    assert(lemRes.anticoagEscalationIndicated === true, 'Cavernous sinus / refractory sepsis anticoagulation escalation triggered');
    assert(typeof lemRes.id === 'number' && lemRes.id > 0, `Lemierre's log persisted with ID ${lemRes.id}`);

    // ------------------------------------------------------------------
    // Phase 222: MARINE-NEUROTOXIN-ARBITRATOR
    // ------------------------------------------------------------------
    console.log('\n[Phase 222: MARINE-NEUROTOXIN-ARBITRATOR (Ciguatera Mannitol Dehydration Block)]');
    const marRes = await MarineNeurotoxinArbitratorService.recordEvaluation({
      patientId,
      pufferfishOrBlueRingOctopusParalysis: false,
      reefFishColdAllodyniaOrBradycardia: true,
      darkMeatFishFlushingPepperyTaste: false,
      dehydratedOrHypotensivePresent: true,
      ivMannitolOrderedBeforeRehydration: true,
      trueIgeFishAllergyMislabeled: false
    });
    assert(marRes.likelyToxinSyndrome === 'CIGUATERA_NEUROTOXIN', `Arbitrated as CIGUATERA_NEUROTOXIN (actual: ${marRes.likelyToxinSyndrome})`);
    assert(marRes.mannitolDehydrationBlock === true, 'IV Mannitol-before-rehydration hypovolemic shock block triggered');
    assert(typeof marRes.id === 'number' && marRes.id > 0, `Marine toxin log persisted with ID ${marRes.id}`);

    // ------------------------------------------------------------------
    // Phase 223: REYES-SYNDROME-ASPIRIN-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 223: REYES-SYNDROME-ASPIRIN-GUARD (Pediatric Salicylate Block & ICP Protocol)]');
    const reyRes = await ReyesSyndromeAspirinGuardService.recordEvaluation({
      patientId,
      patientAgeYears: 9,
      viralIllnessInfluenzaOrVaricella: true,
      kawasakiDiseaseConfirmed: false,
      salicylateOrPeptoBismolOrdered: true,
      acuteEncephalopathyWithHighAmmoniaNormalBili: true
    });
    assert(reyRes.reyesSuspected === true, 'Reye\'s syndrome suspected in 9-year-old');
    assert(reyRes.pediatricSalicylateBlock === true, 'Pediatric Aspirin / Pepto-Bismol salicylate block triggered');
    assert(reyRes.icpAndHypoglycemiaProtocolMandated === true, 'PICU D10W + ICP cerebral edema + IEM protocol mandated');
    assert(typeof reyRes.id === 'number' && reyRes.id > 0, `Reye's log persisted with ID ${reyRes.id}`);

    // ------------------------------------------------------------------
    // Phase 224: POST-ERCP-PANCREATITIS-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 224: POST-ERCP-PANCREATITIS-GUARD (Rectal Indomethacin, PD Stent & Oral Block)]');
    const ercpRes = await PostErcpPancreatitisGuardService.recordEvaluation({
      patientId,
      highRiskPatientOrProcedure: true,
      nsaidAllergyOrActiveGiBleedOrSevereAki: false,
      inadvertentPancreaticDuctCannulation: true,
      oralNsaidOrderedInsteadOfRectal: true,
      normalSalineOrderedInsteadOfLr: true
    });
    assert(ercpRes.rectalIndomethacinMandated === true, 'STAT 100 mg Rectal Indomethacin mandated');
    assert(ercpRes.prophylacticPdStentMandated === true, 'Prophylactic 5-Fr pancreatic duct stent mandated');
    assert(ercpRes.oralNsaidSubstitutionBlock === true, 'Oral NSAID ineffective-route substitution block triggered');
    assert(ercpRes.lrFluidUpgradeAlert === true, 'Lactated Ringer\'s fluid upgrade alert triggered');
    assert(typeof ercpRes.id === 'number' && ercpRes.id > 0, `Post-ERCP log persisted with ID ${ercpRes.id}`);

    // ------------------------------------------------------------------
    // Phase 225: SIGMOID-VOLVULUS-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 225: SIGMOID-VOLVULUS-GUARD (Hartmann\'s Resection, Scope & Blind Tube Block)]');
    const volRes = await SigmoidVolvulusGuardService.recordEvaluation({
      patientId,
      coffeeBeanSignOrCtWhirlSign: true,
      peritonitisOrFreeAirOrPneumatosisOrShock: true,
      flexibleSigmoidoscopyDetorsionOrdered: true,
      blindRigidRectalTubeOrdered: true
    });
    assert(volRes.statHartmannResectionMandated === true, 'STAT Hartmann\'s sigmoid resection mandated for strangulated volvulus');
    assert(volRes.endoscopicPerforationBlock === true, 'Flexible sigmoidoscopy necrotic-bowel perforation block triggered');
    assert(volRes.blindRectalTubeBlock === true, 'Blind rigid rectal tube perforation block triggered');
    assert(typeof volRes.id === 'number' && volRes.id > 0, `Sigmoid volvulus log persisted with ID ${volRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 30 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 30 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite30Tests();
