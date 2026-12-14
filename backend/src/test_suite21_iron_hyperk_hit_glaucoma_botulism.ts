import { pool } from './db';
import { IronOverdoseDeferoxamineService } from './services/ironOverdoseDeferoxamine';
import { HyperkalemiaCardioprotectionService } from './services/hyperkalemiaCardioprotection';
import { HitFourTsAnticoagService } from './services/hitFourTsAnticoag';
import { AngleClosureGlaucomaIopService } from './services/angleClosureGlaucomaIop';
import { BotulismAntitoxinGuardService } from './services/botulismAntitoxinGuard';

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

async function runSuite21Tests() {
  console.log('=== RUNNING SUITE 21: IRON, HYPERKALEMIA, HIT 4Ts, GLAUCOMA & BOTULISM (PHASES 176–180) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite21 Test Patient', '1988-04-12', 'M', '555-0121') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 176: IRON-OVERDOSE-DEFEROXAMINE
    // ------------------------------------------------------------------
    console.log('[Phase 176: IRON-OVERDOSE-DEFEROXAMINE (Elemental Iron, Deferoxamine & Charcoal Block)]');
    const ironRes = await IronOverdoseDeferoxamineService.recordEvaluation({
      patientId,
      patientWeightKg: 20,
      totalSaltIngestedMg: 6500, // Ferrous sulfate 20% => 1300 mg elemental => 65.0 mg/kg
      saltType: 'FERROUS_SULFATE_20PCT',
      peakSerumIronMcgDl: 560,
      metabolicAcidosisOrShock: true,
      lethargyOrComaOrPersistentGi: true,
      radiopaquePillsOnKub: true,
      deferoxamineInfusionHours: 26,
      activatedCharcoalOrdered: true
    });
    assert(ironRes.elementalIronMgKg === 65.0, `Elemental iron = 65.0 mg/kg (actual: ${ironRes.elementalIronMgKg})`);
    assert(ironRes.toxicityTier === 'SEVERE_LETHAL (>=60)', `Tier is SEVERE_LETHAL (>=60)`);
    assert(ironRes.deferoxamineMandated === true, 'STAT IV Deferoxamine mandated');
    assert(ironRes.deferoxamineRateMgHr === 300, `Deferoxamine rate 15 mg/kg/hr * 20kg = 300 mg/hr (actual: ${ironRes.deferoxamineRateMgHr})`);
    assert(ironRes.charcoalIneffectiveBlock === true, 'Activated charcoal ineffective block triggered');
    assert(ironRes.prolongedInfusionArdsAlert === true, 'Prolonged >24h Deferoxamine ARDS/Yersinia alert triggered');
    assert(typeof ironRes.id === 'number' && ironRes.id > 0, `Iron log persisted with ID ${ironRes.id}`);

    // ------------------------------------------------------------------
    // Phase 177: HYPERKALEMIA-CARDIOPROTECTION
    // ------------------------------------------------------------------
    console.log('\n[Phase 177: HYPERKALEMIA-CARDIOPROTECTION (Calcium, Renal Insulin Guard & Kayexalate Block)]');
    const hyperKRes = await HyperkalemiaCardioprotectionService.recordEvaluation({
      patientId,
      serumPotassiumMeqL: 7.4,
      ecgStage: 'WIDENED_QRS',
      centralLineAvailable: false,
      calciumChlorideOrdered: true,
      baselineGlucoseMgDl: 112,
      egfrMlMin: 14,
      kayexalateOrdered: true,
      anuricOrEsrd: true
    });
    assert(hyperKRes.ivCalciumMandated === true, 'IV Calcium membrane stabilization mandated for widened QRS');
    assert(hyperKRes.peripheralCacl2ExtravasationBlock === true, 'Peripheral CaCl2 extravasation block triggered');
    assert(hyperKRes.recommendedInsulinUnits === 5, `Reduced 5-unit renal/low-glucose insulin protocol (actual: ${hyperKRes.recommendedInsulinUnits})`);
    assert(hyperKRes.recommendedDextroseGrams === 50, `50g IV Dextrose mandated for glucose 112 mg/dL (actual: ${hyperKRes.recommendedDextroseGrams})`);
    assert(hyperKRes.kayexalateNecrosisBlock === true, 'Kayexalate colonic necrosis block triggered');
    assert(hyperKRes.emergentDialysisIndicated === true, 'Emergent hemodialysis mandated for anuric ESRD hyperkalemia');
    assert(typeof hyperKRes.id === 'number' && hyperKRes.id > 0, `Hyperkalemia log persisted with ID ${hyperKRes.id}`);

    // ------------------------------------------------------------------
    // Phase 178: HIT-FOUR-TS-ANTICOAG
    // ------------------------------------------------------------------
    console.log('\n[Phase 178: HIT-FOUR-TS-ANTICOAG (4Ts Score, Argatroban & Warfarin Gangrene Block)]');
    const hitRes = await HitFourTsAnticoagService.recordEvaluation({
      patientId,
      thrombocytopeniaPts: 2,
      timingPts: 2,
      thrombosisPts: 2,
      otherCausesPts: 1,
      currentPlateletsK: 48,
      creatinineClearanceMlMin: 22,
      severeHepaticFailure: false,
      warfarinOrderedOrActive: true,
      plateletTransfusionOrdered: true,
      activeLifeThreateningBleed: false
    });
    assert(hitRes.fourTsScore === 7, `4Ts score = 7/8 (actual: ${hitRes.fourTsScore})`);
    assert(hitRes.hitProbabilityTier === 'HIGH (6-8)', 'HIT probability tier is HIGH (6-8)');
    assert(hitRes.recommendedAnticoagulant.includes('Argatroban'), 'Argatroban selected for CrCl < 30 mL/min');
    assert(hitRes.warfarinGangreneBlock === true, 'Premature Warfarin venous limb gangrene block triggered (Plt 48k < 150k)');
    assert(hitRes.plateletTransfusionBlock === true, 'Prophylactic platelet transfusion block triggered');
    assert(typeof hitRes.id === 'number' && hitRes.id > 0, `HIT log persisted with ID ${hitRes.id}`);

    // ------------------------------------------------------------------
    // Phase 179: ANGLE-CLOSURE-GLAUCOMA-IOP
    // ------------------------------------------------------------------
    console.log('\n[Phase 179: ANGLE-CLOSURE-GLAUCOMA-IOP (IOP Crisis, Mannitol & Mydriatic Block)]');
    const glaucomaRes = await AngleClosureGlaucomaIopService.recordEvaluation({
      patientId,
      iopMmHg: 62,
      patientWeightKg: 70,
      midDilatedFixedPupilAndCornealEdema: true,
      severeOcularPainWithNauseaVomiting: true,
      sulfaAnaphylaxisOrSickleCell: true,
      mydriaticDropsOrdered: true,
      pilocarpineOrderedNow: true
    });
    assert(glaucomaRes.emergentLpiMandated === true, 'Emergent Laser Peripheral Iridotomy (LPI) mandated');
    assert(glaucomaRes.mannitolOsmoticIndicated === true, 'IV Mannitol osmotic dehydration indicated for IOP 62 mmHg');
    assert(glaucomaRes.mannitolDoseGrams === 105, `IV Mannitol 1.5 g/kg * 70kg = 105 g (actual: ${glaucomaRes.mannitolDoseGrams})`);
    assert(glaucomaRes.acetazolamideContraindicated === true, 'Acetazolamide contraindication flagged (sulfa/sickle cell)');
    assert(glaucomaRes.mydriaticContraindicationBlock === true, 'Mydriatic drop catastrophe block triggered');
    assert(glaucomaRes.pilocarpineIschemicDelayAlert === true, 'Pilocarpine ischemic iris sphincter delay alert triggered');
    assert(typeof glaucomaRes.id === 'number' && glaucomaRes.id > 0, `Glaucoma log persisted with ID ${glaucomaRes.id}`);

    // ------------------------------------------------------------------
    // Phase 180: BOTULISM-ANTITOXIN-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 180: BOTULISM-ANTITOXIN-GUARD (BabyBIG/BAT, FVC/NIF & Aminoglycoside Block)]');
    const botulismRes = await BotulismAntitoxinGuardService.recordEvaluation({
      patientId,
      patientAgeMonths: 5,
      symmetricDescendingBulbarPalsy: true,
      afebrileWithIntactSensorium: true,
      forcedVitalCapacityMlKg: 14,
      negativeInspiratoryForceCmH2o: -22,
      aminoglycosideOrMagnesiumOrdered: true,
      systemicAntibioticsOrderedInInfant: true
    });
    assert(botulismRes.isInfantCase === true, 'Infant botulism (< 12 months) identified');
    assert(botulismRes.antitoxinStatMandated === true, 'STAT empiric antitoxin mandated without waiting for bioassay');
    assert(botulismRes.antitoxinRegimen.includes('BabyBIG'), 'BabyBIG selected for infant < 12 months');
    assert(botulismRes.airwayIntubationAlert === true, 'Impending diaphragmatic respiratory failure alert triggered (FVC 14, NIF -22)');
    assert(botulismRes.aminoglycosideNmbBlock === true, 'Aminoglycoside / Magnesium neuromuscular blockade block triggered');
    assert(botulismRes.infantAntibioticLysisWarning === true, 'Infant systemic antibiotic gut-lysis toxin bolus warning triggered');
    assert(typeof botulismRes.id === 'number' && botulismRes.id > 0, `Botulism log persisted with ID ${botulismRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 21 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 21 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite21Tests();
