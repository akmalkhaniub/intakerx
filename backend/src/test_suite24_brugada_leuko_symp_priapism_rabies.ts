import { pool } from './db';
import { BrugadaTorsadesGuardService } from './services/brugadaTorsadesGuard';
import { LeukostasisHyperviscosityService } from './services/leukostasisHyperviscosity';
import { SympathomimeticStormGuardService } from './services/sympathomimeticStormGuard';
import { IschemicPriapismGuardService } from './services/ischemicPriapismGuard';
import { RabiesPepRigGuardService } from './services/rabiesPepRigGuard';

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

async function runSuite24Tests() {
  console.log('=== RUNNING SUITE 24: BRUGADA/TdP, LEUKOSTASIS, SYMPATHOMIMETIC, PRIAPISM & RABIES (PHASES 191–195) TESTS ===\n');

  let patientId = 1;
  try {
    const patRes = await pool.query('SELECT id FROM patients LIMIT 1');
    if (patRes.rows.length > 0) {
      patientId = patRes.rows[0].id;
    } else {
      const ins = await pool.query(
        "INSERT INTO patients (name, dob, gender, phone) VALUES ('Suite24 Test Patient', '1990-02-14', 'M', '555-0124') RETURNING id"
      );
      patientId = ins.rows[0].id;
    }

    // ------------------------------------------------------------------
    // Phase 191: BRUGADA-TORSADES-GUARD
    // ------------------------------------------------------------------
    console.log('[Phase 191: BRUGADA-TORSADES-GUARD (Isoproterenol, IV Mg2+ & Class IC / QT Block)]');
    const brugRes = await BrugadaTorsadesGuardService.recordEvaluation({
      patientId,
      type1CovedStV1V2: true,
      syncopeOrVfStorm: true,
      qtcMs: 560,
      polymorphicVtPresent: true,
      coreTempC: 39.2,
      classIcOrSodiumBlockerOrdered: true,
      qtProlongingAntiarrhythmicOrdered: true
    });
    assert(brugRes.brugadaStormActive === true, 'Brugada electrical VF storm detected');
    assert(brugRes.torsadesActive === true, 'Acquired Long-QT Torsades de Pointes detected');
    assert(brugRes.ivMagnesiumStatMandated === true, 'STAT IV Magnesium Sulfate 2 g mandated');
    assert(brugRes.classIcBrugadaBlock === true, 'Class IC / Na+-channel blocker Brugada block triggered');
    assert(brugRes.qtProlongerTdpBlock === true, 'QT-prolonging antiarrhythmic TdP block triggered');
    assert(brugRes.brugadaFeverGuard === true, 'Brugada fever-triggered VF antipyretic guard activated');
    assert(typeof brugRes.id === 'number' && brugRes.id > 0, `Brugada/TdP log persisted with ID ${brugRes.id}`);

    // ------------------------------------------------------------------
    // Phase 192: LEUKOSTASIS-HYPERVISCOSITY-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 192: LEUKOSTASIS-HYPERVISCOSITY-GUARD (Hydroxyurea, PRBC Viscosity & APL Block)]');
    const leukoRes = await LeukostasisHyperviscosityService.recordEvaluation({
      patientId,
      wbcCountK: 165,
      hemoglobinGDl: 8.2,
      cnsOrPulmonaryOrRetinalSymptoms: true,
      suspectedAplM3: true,
      prbcTransfusionOrdered: true,
      leukapheresisOrdered: true
    });
    assert(leukoRes.leukostasisCrisisActive === true, 'Hematologic leukostasis crisis detected (WBC 165k)');
    assert(leukoRes.cytoreductionHydroxyureaMandated === true, 'STAT Hydroxyurea cytoreduction mandated');
    assert(leukoRes.prbcViscosityBlock === true, 'Packed RBC hyperviscosity stroke block triggered (Hgb 8.2 >= 7.0)');
    assert(leukoRes.aplLeukapheresisBlock === true, 'APL (M3) leukapheresis DIC/ICH contraindication block triggered');
    assert(leukoRes.leukocyteLarcenyAbgWarning === true, 'Leukocyte larceny spurious ABG hypoxemia warning triggered');
    assert(typeof leukoRes.id === 'number' && leukoRes.id > 0, `Leukostasis log persisted with ID ${leukoRes.id}`);

    // ------------------------------------------------------------------
    // Phase 193: SYMPATHOMIMETIC-STORM-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 193: SYMPATHOMIMETIC-STORM-GUARD (Benzos, Cooling, Beta-Blocker & Haloperidol Block)]');
    const sympRes = await SympathomimeticStormGuardService.recordEvaluation({
      patientId,
      coreTempC: 40.9,
      systolicBpMmHg: 214,
      heartRateBpm: 158,
      severeAgitationOrCocaineChestPain: true,
      betaBlockerOrdered: true,
      haloperidolOrAnticholinergicOrdered: true
    });
    assert(sympRes.highDoseBenzodiazepineMandated === true, 'High-dose IV benzodiazepines mandated first-line');
    assert(sympRes.rapidCoolingMandated === true, 'Rapid ice-bath / evaporative cooling mandated (40.9°C >= 40°C)');
    assert(sympRes.betaBlockerVasospasmBlock === true, 'Beta-blocker cocaine coronary vasospasm block triggered');
    assert(sympRes.haloperidolAnticholBlock === true, 'Haloperidol / anticholinergic hyperthermia block triggered');
    assert(typeof sympRes.id === 'number' && sympRes.id > 0, `Sympathomimetic log persisted with ID ${sympRes.id}`);

    // ------------------------------------------------------------------
    // Phase 194: ISCHEMIC-PRIAPISM-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 194: ISCHEMIC-PRIAPISM-GUARD (Aspiration/Phenylephrine, Oral Block & SCD Guard)]');
    const priapRes = await IschemicPriapismGuardService.recordEvaluation({
      patientId,
      durationHours: 10,
      corporalBloodGasPh: 7.08,
      corporalBloodGasPo2MmHg: 18,
      rigidPainfulCorpora: true,
      sickleCellDiseasePresent: true,
      oralPseudoephedrineOrIceOnlyOrdered: true,
      failedPhenylephrineOrDurationGe36h: true
    });
    assert(priapRes.ischemicPriapismConfirmed === true, 'Ischemic (low-flow) priapism confirmed (pH 7.08, pO2 18)');
    assert(priapRes.aspirationAndPhenylephrineMandated === true, 'STAT corporal aspiration + intracavernosal Phenylephrine mandated');
    assert(priapRes.oralOnlyDelayBlock === true, 'Oral-only / ice-pack necrosis delay block triggered');
    assert(priapRes.sickleCellLocalFirstGuard === true, 'Sickle cell local-first decompression guard triggered');
    assert(priapRes.emergentSurgicalShuntIndicated === true, 'Emergent Urology surgical shunt escalation triggered');
    assert(typeof priapRes.id === 'number' && priapRes.id > 0, `Priapism log persisted with ID ${priapRes.id}`);

    // ------------------------------------------------------------------
    // Phase 195: RABIES-PEP-RIG-GUARD
    // ------------------------------------------------------------------
    console.log('\n[Phase 195: RABIES-PEP-RIG-GUARD (HRIG 20 IU/kg, Same-Site & Gluteal Vaccine Block)]');
    const rabiesRes = await RabiesPepRigGuardService.recordEvaluation({
      patientId,
      patientWeightKg: 70,
      category3BiteOrBatExposure: true,
      previouslyFullyVaccinated: false,
      daysSinceFirstVaccineDose: 0,
      hrigOrderedAtSameSiteOrSyringeAsVaccine: true,
      vaccineOrderedInGlutealRegion: true
    });
    assert(rabiesRes.hrigIndicated === true, 'HRIG wound infiltration mandated for unvaccinated Cat III exposure');
    assert(rabiesRes.hrigDoseIu === 1400, `HRIG 20 IU/kg * 70kg = 1400 IU (actual: ${rabiesRes.hrigDoseIu})`);
    assert(rabiesRes.sameSiteNeutralizationBlock === true, 'Same-site / same-syringe vaccine neutralization block triggered');
    assert(rabiesRes.glutealVaccineBlock === true, 'Gluteal buttock vaccine failure block triggered');
    assert(typeof rabiesRes.id === 'number' && rabiesRes.id > 0, `Rabies PEP log persisted with ID ${rabiesRes.id}`);

    console.log('\n================================================================');
    console.log(`SUITE 24 TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Suite 24 Test Suite Execution Error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runSuite24Tests();
