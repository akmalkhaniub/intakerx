import { pool } from './db';
import { EctopicPregnancyGuardService } from './services/ectopicPregnancyGuard';
import { TheophyllineExtripGuardService } from './services/theophyllineExtripGuard';
import { SvcSyndromeAirwayGuardService } from './services/svcSyndromeAirwayGuard';
import { LudwigsAnginaAirwayService } from './services/ludwigsAnginaAirway';
import { ParaquatOxygenGuardService } from './services/paraquatOxygenGuard';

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

async function runSuite27Tests() {
  console.log('=== RUNNING SUITE 27: ECTOPIC, THEOPHYLLINE, SVC, LUDWIG\'S & PARAQUAT (PHASES 206–210) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite27 Test Patient', '1993-08-19', 'F', '555-0127') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 206: ECTOPIC-PREGNANCY-GUARD
    // ------------------------------------------------------------------
    console.log('[Phase 206: ECTOPIC-PREGNANCY-GUARD (STAT OR, MTX Contraindication & RhoGAM)]');
    const ectRes = await EctopicPregnancyGuardService.recordEvaluation({
      patientId,
      betaHcgMiuMl: 7800,
      adnexalMassCm: 4.8,
      hemodynamicInstabilityOrFreeFluidFast: true,
      fetalCardiacActivityPresent: true,
      hepaticOrRenalFailureOrImmunodeficiency: false,
      maternalRhNegative: true,
      methotrexateOrdered: true,
      orDelayedForFormalUsOrQuantHcg: true
    });
    assert(ectRes.statOrSurgeryMandated === true, 'STAT OR laparoscopy/laparotomy mandated for ruptured ectopic');
    assert(ectRes.mtxContraindicationBlock === true, 'IM Methotrexate contraindication block triggered');
    assert(ectRes.orImagingDelayBlock === true, 'OR imaging/quant-hCG delay catastrophe block triggered');
    assert(ectRes.rhogamMandated === true, 'Rho(D) Immune Globulin (RhoGAM) mandated for Rh-negative mother');
    assert(typeof ectRes.id === 'number' && ectRes.id > 0, `Ectopic log persisted with ID ${ectRes.id}`);

    // ------------------------------------------------------------------
    // Phase 207: THEOPHYLLINE-EXTRIP-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 207: THEOPHYLLINE-EXTRIP-GUARD (Chronic EXTRIP HD, Adenosine & Phenytoin Block)]');
    const theoRes = await TheophyllineExtripGuardService.recordEvaluation({
      patientId,
      serumTheophyllineMgL: 68.5,
      isChronicToxicity: true,
      patientAgeYears: 67,
      seizuresOrLifeThreateningArrhythmiaOrShock: true,
      adenosineOrderedForSvt: true,
      phenytoinOrderedForSeizures: true
    });
    assert(theoRes.extripHdMandated === true, 'EXTRIP emergent hemodialysis mandated (Chronic 68.5 mg/L + seizures)');
    assert(theoRes.mdacGiDialysisMandated === true, 'Multi-dose activated charcoal (GI dialysis) mandated');
    assert(theoRes.adenosineAntagonismBlock === true, 'Adenosine receptor antagonism SVT block triggered');
    assert(theoRes.phenytoinSeizureBlock === true, 'Phenytoin seizure-exacerbation block triggered');
    assert(typeof theoRes.id === 'number' && theoRes.id > 0, `Theophylline log persisted with ID ${theoRes.id}`);

    // ------------------------------------------------------------------
    // Phase 208: SVC-SYNDROME-AIRWAY-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 208: SVC-SYNDROME-AIRWAY-GUARD (Pre-Biopsy Steroid & Upper-Extremity IV Block)]');
    const svcRes = await SvcSyndromeAirwayGuardService.recordEvaluation({
      patientId,
      stridorOrLaryngealEdema: false,
      cerebralEdemaOrConfusionOrSyncope: false,
      histologicTissueDiagnosisConfirmed: false,
      empiricSteroidsOrRadiationOrderedBeforeBiopsy: true,
      upperExtremityIvOrCentralLineOrdered: true
    });
    assert(svcRes.yuGrade4Emergency === false, 'Stable Yu Grade 1-3 SVC Syndrome classified');
    assert(svcRes.preBiopsySteroidBlock === true, 'Pre-biopsy steroid/RT histology-destruction block triggered');
    assert(svcRes.upperExtremityIvBlock === true, 'Upper-extremity IV/central-line extravasation block triggered');
    assert(typeof svcRes.id === 'number' && svcRes.id > 0, `SVC syndrome log persisted with ID ${svcRes.id}`);

    // ------------------------------------------------------------------
    // Phase 209: LUDWIGS-ANGINA-AIRWAY
    // ------------------------------------------------------------------
    console.log('\n[Phase 209: LUDWIGS-ANGINA-AIRWAY (Awake Fiberoptic, RSI Paralytic & Blind Nasal Block)]');
    const ludRes = await LudwigsAnginaAirwayService.recordEvaluation({
      patientId,
      bilateralSubmandibularWoodyInduration: true,
      elevatedTongueOrDroolingOrStridor: true,
      severeTrismusPresent: true,
      rsiParalyticIntubationOrdered: true,
      blindNasotrachealIntubationOrdered: true
    });
    assert(ludRes.awakeFiberopticMandated === true, 'Awake fiberoptic intubation + tracheostomy backup mandated');
    assert(ludRes.rsiParalyticCollapseBlock === true, 'RSI paralytic airway-collapse block triggered');
    assert(ludRes.blindNasalIntubationBlock === true, 'Blind nasotracheal hemorrhage/rupture block triggered');
    assert(typeof ludRes.id === 'number' && ludRes.id > 0, `Ludwig's angina log persisted with ID ${ludRes.id}`);

    // ------------------------------------------------------------------
    // Phase 210: PARAQUAT-OXYGEN-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 210: PARAQUAT-OXYGEN-GUARD (Permissive Hypoxia O2 Redox Block & Immunosuppression)]');
    const paraRes = await ParaquatOxygenGuardService.recordEvaluation({
      patientId,
      patientWeightKg: 60,
      paraquatIngestedMg: 2700, // 45.0 mg/kg => FULMINANT_MODS (>=40)
      hoursSinceIngestion: 2,
      spo2Pct: 95,
      supplementalOxygenOrdered: true
    });
    assert(paraRes.paraquatMgKg === 45.0, `Paraquat dose = 45.0 mg/kg (actual: ${paraRes.paraquatMgKg})`);
    assert(paraRes.severityTier === 'FULMINANT_MODS (>=40)', 'Severity tier is FULMINANT_MODS (>=40)');
    assert(paraRes.oxygenRedoxToxicityBlock === true, 'Supplemental O2 redox-cycling pulmonary fibrosis block triggered (SpO2 95% >= 88%)');
    assert(paraRes.immediateAdsorbentDecontamMandated === true, 'STAT charcoal/Fuller\'s Earth decontamination mandated (2h <= 4h)');
    assert(paraRes.immunosuppressionMandated === true, 'Methylprednisolone + Cyclophosphamide + NAC protocol mandated');
    assert(typeof paraRes.id === 'number' && paraRes.id > 0, `Paraquat log persisted with ID ${paraRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 27 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 27 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite27Tests();
