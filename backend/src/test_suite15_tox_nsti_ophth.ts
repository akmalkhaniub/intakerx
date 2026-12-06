import { NecrotizingFasciitisLrinecService } from './services/necrotizingFasciitisLrinec';
import { AlcoholWithdrawalPhenobarbService } from './services/alcoholWithdrawalPhenobarb';
import { ToxicAlcoholOsmolalGapService } from './services/toxicAlcoholOsmolalGap';
import { LocalAnestheticToxicityLastService } from './services/localAnestheticToxicityLast';
import { OrbitalCompartmentCanthotomyService } from './services/orbitalCompartmentCanthotomy';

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

async function runSuite15Tests() {
  console.log('=== RUNNING SUITE 15: TOXICOLOGY, NSTI, WITHDRAWAL, LAST & ORBITAL CANTHOTOMY (PHASES 146–150) TESTS ===\n');

  try {
    // -------------------------------------------------------------------------
    // Phase 146: NECROTIZING-FASCIITIS-LRINEC
    // -------------------------------------------------------------------------
    console.log('[Phase 146: NECROTIZING-FASCIITIS-LRINEC (LRINEC & Hard-Signs Override)]');

    const highRiskNsti = await NecrotizingFasciitisLrinecService.recordEvaluation({
      patientId: 1,
      crpMgL: 240, // +4
      wbcK: 28, // +2
      hemoglobinGDl: 10.2, // +2
      sodiumMeqL: 131, // +2
      creatinineMgDl: 2.3, // +2
      glucoseMgDl: 210, // +1
      crepitusOrSubcutaneousGas: true,
      hemorrhagicBullaeOrSkinNecrosis: true,
      painOutOfProportion: true,
      septicShockOrHypotension: true,
      suspectedGroupAStrepToxicShock: true
    });
    assert(highRiskNsti.lrinecScore === 13, `Maximum LRINEC score is 13/13 (actual: ${highRiskNsti.lrinecScore})`);
    assert(highRiskNsti.lrinecRiskTier === 'HIGH_RISK (>=8)', 'Tier is HIGH_RISK (>=8)');
    assert(highRiskNsti.hardSignsOverride === true, 'Hard signs clinical override triggered');
    assert(highRiskNsti.emergentDebridementMandated === true, 'Emergent surgical debridement mandated');
    assert(highRiskNsti.empiricAntibioticRegimen.includes('Clindamycin'), 'Clindamycin ribosomal antitoxin included');
    assert(highRiskNsti.id !== undefined && highRiskNsti.id > 0, `NSTI log persisted with ID ${highRiskNsti.id}`);

    const lowLrinecHardSigns = NecrotizingFasciitisLrinecService.evaluateNsti({
      patientId: 1,
      crpMgL: 80,
      wbcK: 11,
      hemoglobinGDl: 14.2,
      sodiumMeqL: 138,
      creatinineMgDl: 0.9,
      glucoseMgDl: 110,
      crepitusOrSubcutaneousGas: true,
      hemorrhagicBullaeOrSkinNecrosis: false,
      painOutOfProportion: true,
      septicShockOrHypotension: false,
      suspectedGroupAStrepToxicShock: false
    });
    assert(lowLrinecHardSigns.lrinecScore === 0, 'LRINEC is 0');
    assert(lowLrinecHardSigns.emergentDebridementMandated === true, 'Hard signs override low LRINEC to mandate surgery');

    // -------------------------------------------------------------------------
    // Phase 147: ALCOHOL-WITHDRAWAL-CIWA-PHENOBARB
    // -------------------------------------------------------------------------
    console.log('\n[Phase 147: ALCOHOL-WITHDRAWAL-CIWA-PHENOBARB (Refractory DTs & Wernicke Guard)]');

    const refractoryDt = await AlcoholWithdrawalPhenobarbService.recordEvaluation({
      patientId: 1,
      ciwaArScore: 28,
      diazepamEquivalentsLast1HrMg: 50,
      diazepamEquivalentsLast4HrMg: 220,
      deliriumOrHallucinationsPresent: true,
      idealBodyWeightKg: 70,
      ivDextroseOrderedOrInfusing: true,
      highDoseIvThiamineGiven: false,
      cumulativePhenobarbitalGivenMg: 0
    });
    assert(refractoryDt.benzoRefractoryDt === true, 'Identified benzodiazepine-refractory Delirium Tremens');
    assert(refractoryDt.phenobarbitalLoadMg === 700, `Phenobarbital load 10 mg/kg * 70kg = 700 mg (actual: ${refractoryDt.phenobarbitalLoadMg})`);
    assert(refractoryDt.thiamineBeforeDextroseAlert === true, 'Wernicke thiamine-before-dextrose guardrail triggered');
    assert(refractoryDt.id !== undefined && refractoryDt.id > 0, `Alcohol withdrawal log persisted with ID ${refractoryDt.id}`);

    // -------------------------------------------------------------------------
    // Phase 148: TOXIC-ALCOHOL-OSMOLAL-GAP
    // -------------------------------------------------------------------------
    console.log('\n[Phase 148: TOXIC-ALCOHOL-OSMOLAL-GAP (Osmolal Gap, Fomepizole & EXTRIP HD)]');

    const methanolPoison = await ToxicAlcoholOsmolalGapService.recordEvaluation({
      patientId: 1,
      measuredOsmolalityMosmKg: 342,
      sodiumMeqL: 140,
      chlorideMeqL: 100,
      bicarbonateMeqL: 10,
      glucoseMgDl: 90, // /18 = 5
      bunMgDl: 14, // /2.8 = 5
      ethanolMgDl: 0, // calc = 280 + 5 + 5 = 290 => OG = 52
      arterialPh: 7.08,
      suspectedAgent: 'METHANOL',
      visualDisturbanceOrPapilledema: true,
      akiOrCalciumOxalateCrystals: false,
      patientWeightKg: 80
    });
    assert(methanolPoison.calculatedOsmolality === 290, `Calculated osmolality = 290 (actual: ${methanolPoison.calculatedOsmolality})`);
    assert(methanolPoison.osmolalGap === 52, `Osmolal gap = 52 (actual: ${methanolPoison.osmolalGap})`);
    assert(methanolPoison.anionGap === 30, `Anion gap = 30 (actual: ${methanolPoison.anionGap})`);
    assert(methanolPoison.fomepizoleLoadMg === 1200, `Fomepizole 15 mg/kg * 80kg = 1200 mg (actual: ${methanolPoison.fomepizoleLoadMg})`);
    assert(methanolPoison.extripHemodialysisIndicated === true, 'EXTRIP emergent hemodialysis mandated');
    assert(methanolPoison.cofactorTherapy.includes('Leucovorin'), 'Leucovorin/Folic acid cofactor routed for methanol');
    assert(methanolPoison.id !== undefined && methanolPoison.id > 0, `Toxic alcohol eval persisted with ID ${methanolPoison.id}`);

    // -------------------------------------------------------------------------
    // Phase 149: LOCAL-ANESTHETIC-TOXICITY-LAST
    // -------------------------------------------------------------------------
    console.log('\n[Phase 149: LOCAL-ANESTHETIC-TOXICITY-LAST (ASRA 20% Lipid & Modified ACLS)]');

    const bupivacaineLast = await LocalAnestheticToxicityLastService.recordEvaluation({
      patientId: 1,
      patientWeightKg: 80,
      cnsProdromeOrSeizures: true,
      cardiovascularCollapseOrArrhythmia: true,
      offendingAnesthetic: 'Bupivacaine 0.5%',
      standardEpinephrine1MgOrdered: true,
      vasopressinOrLidocaineOrCcbOrdered: true,
      propofolUsedForSeizure: true
    });
    assert(bupivacaineLast.lastSeverityStage === 'CARDIOVASCULAR_COLLAPSE_LAST', 'Classified as CARDIOVASCULAR_COLLAPSE_LAST');
    assert(bupivacaineLast.lipidBolusMl === 100, `20% Lipid bolus for >=70kg adult is 100 mL (actual: ${bupivacaineLast.lipidBolusMl})`);
    assert(bupivacaineLast.maxEpinephrineBolusMcg === 80, `Max epinephrine bolus <= 1 mcg/kg = 80 mcg (actual: ${bupivacaineLast.maxEpinephrineBolusMcg})`);
    assert(bupivacaineLast.prohibitedDrugAlert === true, 'Prohibited LAST drug/ACLS alert triggered');
    assert(bupivacaineLast.id !== undefined && bupivacaineLast.id > 0, `LAST log persisted with ID ${bupivacaineLast.id}`);

    const pediatricLast = LocalAnestheticToxicityLastService.evaluateLast({
      patientId: 1,
      patientWeightKg: 40,
      cnsProdromeOrSeizures: true,
      cardiovascularCollapseOrArrhythmia: false,
      offendingAnesthetic: 'Ropivacaine',
      standardEpinephrine1MgOrdered: false,
      vasopressinOrLidocaineOrCcbOrdered: false,
      propofolUsedForSeizure: false
    });
    assert(pediatricLast.lipidBolusMl === 60, `20% Lipid bolus 1.5 mL/kg * 40kg = 60 mL (actual: ${pediatricLast.lipidBolusMl})`);

    // -------------------------------------------------------------------------
    // Phase 150: ACUTE-ORBITAL-COMPARTMENT-CANTHOTOMY
    // -------------------------------------------------------------------------
    console.log('\n[Phase 150: ACUTE-ORBITAL-COMPARTMENT-CANTHOTOMY (90-Min Window & No-CT-Delay)]');

    const acuteOcs = await OrbitalCompartmentCanthotomyService.recordEvaluation({
      patientId: 1,
      intraocularPressureMmhg: 54,
      relativeAfferentPupillaryDefect: true,
      tenseProptosisOrRockHardGlobe: true,
      decreasedVisualAcuity: true,
      globeRuptureSuspected: false,
      ischemiaMinutesElapsed: 35,
      ctScanOrderedBeforeProcedure: true
    });
    assert(acuteOcs.immediateCanthotomyMandated === true, 'Immediate bedside lateral canthotomy mandated');
    assert(acuteOcs.ctDelayProhibited === true, 'CT-delay guardrail triggered (no CT before decompression)');
    assert(acuteOcs.remainingRetinalWindowMin === 55, `55 minutes left in 90-min retinal window (actual: ${acuteOcs.remainingRetinalWindowMin})`);
    assert(acuteOcs.id !== undefined && acuteOcs.id > 0, `OCS log persisted with ID ${acuteOcs.id}`);

    const openGlobeContra = OrbitalCompartmentCanthotomyService.evaluateOcs({
      patientId: 1,
      intraocularPressureMmhg: 20,
      relativeAfferentPupillaryDefect: false,
      tenseProptosisOrRockHardGlobe: false,
      decreasedVisualAcuity: true,
      globeRuptureSuspected: true,
      ischemiaMinutesElapsed: 20,
      ctScanOrderedBeforeProcedure: false
    });
    assert(openGlobeContra.immediateCanthotomyMandated === false, 'Open globe rupture blocks ocular pressure/canthotomy');

    console.log(`\n================================================================`);
    console.log(`SUITE 15 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`================================================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Fatal error during Suite 15 testing:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runSuite15Tests();
