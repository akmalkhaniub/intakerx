import { TcaSodiumChannelBicarbService } from './services/tcaSodiumChannelBicarb';
import { MyxedemaComaPopoveniuService } from './services/myxedemaComaPopoveniu';
import { DigoxinImmuneFabService } from './services/digoxinImmuneFab';
import { CompartmentSyndromeDeltaPService } from './services/compartmentSyndromeDeltaP';
import { RefeedingSyndromeNiceService } from './services/refeedingSyndromeNice';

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

async function runSuite19Tests() {
  console.log('=== RUNNING SUITE 19: TCA BICARB, MYXEDEMA, DIGOXIN FAB, COMPARTMENT & REFEEDING (PHASES 166–170) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 166: TCA-SODIUM-CHANNEL-BICARB
    // -------------------------------------------------------------------------
    console.log('[Phase 166: TCA-SODIUM-CHANNEL-BICARB (QRS >100 ms & Class IA/III Block)]');

    const tcaCrisis = await TcaSodiumChannelBicarbService.recordEvaluation({
      patientId: 1,
      qrsDurationMs: 168,
      terminalRWaveAvrMm: 4.5,
      patientWeightKg: 80,
      ventricularArrhythmiaOrSeizure: true,
      amiodaroneOrProcainamideOrPhysostigmineOrdered: true
    });
    assert(tcaCrisis.sodiumBicarbIndicated === true, 'IV Sodium Bicarbonate indicated for QRS 168 ms');
    assert(tcaCrisis.bicarbBolusMeq === 120, `Bicarb bolus 1.5 mEq/kg * 80kg = 120 mEq (actual: ${tcaCrisis.bicarbBolusMeq})`);
    assert(tcaCrisis.prohibitedAntiarrhythmicAlert === true, 'Prohibited Class IA/III/Physostigmine alert triggered');
    assert(tcaCrisis.lidocaineAndLipidRescue === true, 'Lidocaine + 20% Lipid rescue activated for QRS >= 160 ms');
    assert(tcaCrisis.id !== undefined && tcaCrisis.id > 0, `TCA log persisted with ID ${tcaCrisis.id}`);

    // -------------------------------------------------------------------------
    // Phase 167: MYXEDEMA-COMA-POPOVENIU
    // -------------------------------------------------------------------------
    console.log('\n[Phase 167: MYXEDEMA-COMA-POPOVENIU (Score >=60 & Steroid-Before-T4 Guard)]');

    const myxedema = await MyxedemaComaPopoveniuService.recordEvaluation({
      patientId: 1,
      coreTempC: 31.4, // +20
      cnsStatus: 'COMA_SEIZURES', // +30
      heartRateBpm: 38, // +30
      hypotensionPresent: true, // +20
      hyponatremiaOrHypoglycemiaOrHypercapniaCount: 3, // +30
      precipitatingEventPresent: true, // +10
      t4OrderedWithoutPriorHydrocortisone: true,
      aggressiveActiveExternalRewarmingOrdered: true
    });
    assert(myxedema.popoveniucScore === 140, `Popoveniuc score = 140 (actual: ${myxedema.popoveniucScore})`);
    assert(myxedema.myxedemaRiskTier === 'HIGHLY_SUGGESTIVE_MYXEDEMA_COMA (>=60)', 'Tier is HIGHLY_SUGGESTIVE_MYXEDEMA_COMA');
    assert(myxedema.steroidBeforeT4Violation === true, 'Steroid-before-T4 adrenal crisis guardrail triggered');
    assert(myxedema.activeRewarmingShockAlert === true, 'Aggressive active rewarming shock alert triggered');
    assert(myxedema.id !== undefined && myxedema.id > 0, `Myxedema log persisted with ID ${myxedema.id}`);

    // -------------------------------------------------------------------------
    // Phase 168: DIGOXIN-IMMUNE-FAB-TOXICITY
    // -------------------------------------------------------------------------
    console.log('\n[Phase 168: DIGOXIN-IMMUNE-FAB-TOXICITY (DigiFab Vial Formula & K+ >5.0)]');

    const digTox = await DigoxinImmuneFabService.recordEvaluation({
      patientId: 1,
      digoxinLevelNgMl: 6.5, // ceil(6.5 * 80 / 100) = ceil(5.2) = 6 vials
      patientWeightKg: 80,
      serumPotassiumMeqL: 5.8,
      lifeThreateningArrhythmiaOrAvBlock: true,
      acuteUnknownIngestionArrest: false,
      ivCalciumOrderedForHyperkalemia: true
    });
    assert(digTox.digifabMandated === true, 'STAT DigiFab mandated');
    assert(digTox.digifabVialsRequired === 6, `DigiFab vials = ceil(6.5 * 80 / 100) = 6 (actual: ${digTox.digifabVialsRequired})`);
    assert(digTox.stoneHeartCalciumCaution === true, 'IV Calcium "Stone Heart" caution flagged');
    assert(digTox.id !== undefined && digTox.id > 0, `DigiFab log persisted with ID ${digTox.id}`);

    // -------------------------------------------------------------------------
    // Phase 169: ACUTE-COMPARTMENT-SYNDROME-DELTA-P
    // -------------------------------------------------------------------------
    console.log('\n[Phase 169: ACUTE-COMPARTMENT-SYNDROME-DELTA-P (Whitesides Delta-P <=30)]');

    const compartment = await CompartmentSyndromeDeltaPService.recordEvaluation({
      patientId: 1,
      diastolicBpMmhg: 70,
      compartmentPressureMmhg: 46, // Delta-P = 24 <= 30
      painWithPassiveStretch: true,
      distalPulsePalpable: true,
      limbElevatedAboveHeart: true,
      constrictiveCastOrDressingInPlace: true
    });
    assert(compartment.deltaPMmhg === 24, `Delta-P = 70 - 46 = 24 mmHg (actual: ${compartment.deltaPMmhg})`);
    assert(compartment.emergentFasciotomyMandated === true, 'Emergent 4-compartment fasciotomy mandated');
    assert(compartment.limbElevationHazardAlert === true, 'Limb elevation above heart hazard flagged');
    assert(compartment.palpablePulseTrapWarning === true, 'Palpable pulse diagnostic trap warning triggered');
    assert(compartment.id !== undefined && compartment.id > 0, `Compartment log persisted with ID ${compartment.id}`);

    // -------------------------------------------------------------------------
    // Phase 170: REFEEDING-SYNDROME-NICE-ELECTROLYTE
    // -------------------------------------------------------------------------
    console.log('\n[Phase 170: REFEEDING-SYNDROME-NICE-ELECTROLYTE (NICE Cap & Hypophosphatemia)]');

    const extremeRefeed = await RefeedingSyndromeNiceService.recordEvaluation({
      patientId: 1,
      bmiKgM2: 13.5,
      weightLossPctLast6Mo: 22,
      daysMinimalNutritionalIntake: 16,
      serumPhosphateMgDl: 1.4,
      serumPotassiumMeqL: 3.1,
      serumMagnesiumMgDl: 1.3,
      patientWeightKg: 40,
      thiamineAdministeredBeforeFeed: false
    });
    assert(extremeRefeed.niceRiskTier === 'EXTREME_RISK_REFEEDING', 'Tier is EXTREME_RISK_REFEEDING');
    assert(extremeRefeed.safeInitialKcalPerDay === 200, `Safe initial caloric cap 5 kcal/kg * 40kg = 200 kcal/day (actual: ${extremeRefeed.safeInitialKcalPerDay})`);
    assert(extremeRefeed.activeRefeedingHypophosphatemia === true, 'Critical refeeding hypophosphatemia flagged (< 2.0 mg/dL)');
    assert(extremeRefeed.thiamineBeforeFeedAlert === true, 'Thiamine-before-feeding guardrail triggered');
    assert(extremeRefeed.id !== undefined && extremeRefeed.id > 0, `Refeeding log persisted with ID ${extremeRefeed.id}`);

    console.log(`\n================================================================`);
    console.log(`SUITE 19 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 19 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite19Tests();
