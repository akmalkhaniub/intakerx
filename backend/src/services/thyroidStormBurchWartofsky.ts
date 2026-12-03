import { query } from '../db';

export interface ThyroidStormInput {
  patientId: number;
  temperatureC: number;
  cnsStatus: 'ABSENT' | 'MILD_AGITATION' | 'MODERATE_DELIRIUM_PSYCHOSIS' | 'SEVERE_SEIZURE_COMA';
  giHepaticStatus: 'ABSENT' | 'MODERATE_DIARRHEA_NAUSEA' | 'SEVERE_JAUNDICE';
  heartRateBpm: number;
  chfSeverity: 'ABSENT' | 'MILD_PEDAL_EDEMA' | 'MODERATE_BIBASILAR_RALES' | 'SEVERE_PULMONARY_EDEMA';
  atrialFibrillationPresent: boolean;
  precipitantHistoryPresent: boolean;
  thionamideAdministeredMinutesAgo: number; // < 60 blocks iodine
  aspirinOrderedOrActive: boolean;
  severeAsthmaOrBronchospasm: boolean;
}

export interface ThyroidStormResult {
  id?: number;
  patientId: number;
  bwpsTotalScore: number;
  stormClassification: 'UNLIKELY_STORM' | 'IMPENDING_THYROID_STORM' | 'HIGHLY_SUGGESTIVE_THYROID_STORM';
  iodineTimingSafe: boolean;
  aspirinContraindicationAlert: boolean;
  betaBlockerChoice: string;
  pharmacologicalSequence: string[];
  endocrineDirectives: string[];
}

export class ThyroidStormBurchWartofskyService {
  public static evaluateStorm(input: ThyroidStormInput): ThyroidStormResult {
    const directives: string[] = [];
    const sequence: string[] = [];
    let score = 0;

    // 1. Thermoregulatory Dysfunction (°C converted to BWPS brackets)
    if (input.temperatureC >= 40.0) score += 30;
    else if (input.temperatureC >= 39.4) score += 25;
    else if (input.temperatureC >= 38.9) score += 20;
    else if (input.temperatureC >= 38.3) score += 15;
    else if (input.temperatureC >= 37.8) score += 10;
    else if (input.temperatureC >= 37.2) score += 5;

    // 2. Central Nervous System Effects
    if (input.cnsStatus === 'SEVERE_SEIZURE_COMA') score += 30;
    else if (input.cnsStatus === 'MODERATE_DELIRIUM_PSYCHOSIS') score += 20;
    else if (input.cnsStatus === 'MILD_AGITATION') score += 10;

    // 3. GI-Hepatic Dysfunction
    if (input.giHepaticStatus === 'SEVERE_JAUNDICE') score += 20;
    else if (input.giHepaticStatus === 'MODERATE_DIARRHEA_NAUSEA') score += 10;

    // 4. Cardiovascular Tachycardia
    if (input.heartRateBpm >= 140) score += 25;
    else if (input.heartRateBpm >= 130) score += 20;
    else if (input.heartRateBpm >= 120) score += 15;
    else if (input.heartRateBpm >= 110) score += 10;
    else if (input.heartRateBpm >= 99) score += 5;

    // 5. Congestive Heart Failure
    if (input.chfSeverity === 'SEVERE_PULMONARY_EDEMA') score += 15;
    else if (input.chfSeverity === 'MODERATE_BIBASILAR_RALES') score += 10;
    else if (input.chfSeverity === 'MILD_PEDAL_EDEMA') score += 5;

    // 6. Atrial Fibrillation & Precipitant
    if (input.atrialFibrillationPresent) score += 10;
    if (input.precipitantHistoryPresent) score += 10;

    let stormClassification: ThyroidStormResult['stormClassification'] = 'UNLIKELY_STORM';
    if (score >= 45) {
      stormClassification = 'HIGHLY_SUGGESTIVE_THYROID_STORM';
      directives.push(`HIGHLY SUGGESTIVE THYROID STORM (BWPS ${score}/140 >= 45): Immediate ICU admission and multi-targeted endocrine blockade required.`);
    } else if (score >= 25) {
      stormClassification = 'IMPENDING_THYROID_STORM';
      directives.push(`IMPENDING THYROID STORM (BWPS ${score}/140): High clinical suspicion; initiate beta-blockade and thionamide therapy without awaiting free T4/TSH lab confirmation.`);
    } else {
      directives.push(`Unlikely Thyroid Storm (BWPS ${score}/140 < 25): Evaluate for uncomplicated thyrotoxicosis or alternate sepsis/sympathomimetic etiology.`);
    }

    // Beta-blocker selection
    const betaBlockerChoice = input.severeAsthmaOrBronchospasm
      ? 'Esmolol IV infusion (50-100 mcg/kg/min, cardioselective beta-1)'
      : 'Propranolol 60-80 mg PO/NG q4h (or 0.5-1 mg IV slow push; blocks peripheral T4 -> T3 conversion)';

    sequence.push(`STEP 1 (Adrenergic Blockade): ${betaBlockerChoice}.`);
    sequence.push('STEP 2 (New Hormone Synthesis Blockade): Propylthiouracil (PTU) 500-1000 mg PO/NG loading dose, then 250 mg q4h (preferred over Methimazole in storm because PTU also inhibits peripheral T4 -> T3 deiodination).');

    // Iodine timing safety guardrail (Wolff-Chaikoff vs Jod-Basedow)
    const iodineTimingSafe = input.thionamideAdministeredMinutesAgo >= 60;
    if (iodineTimingSafe) {
      sequence.push('STEP 3 (Preformed Hormone Release Blockade - SAFE): Administer Saturated Solution of Potassium Iodide (SSKI) 5 drops (250 mg) PO/NG q6h or Lugol iodine 8-10 drops q6-8h.');
    } else {
      const waitMin = Math.max(1, 60 - input.thionamideAdministeredMinutesAgo);
      sequence.push(`STEP 3 (HOLD IODINE - WAIT ${waitMin} MIN): Do NOT administer SSKI/Lugol iodine until >= 60 minutes after PTU/Methimazole load to prevent Jod-Basedow thyroid hormone surge!`);
      directives.push(`CRITICAL TIMING GUARDRAIL: Iodine administration BLOCKED (${input.thionamideAdministeredMinutesAgo} min since thionamide; requires >= 60 min).`);
    }

    sequence.push('STEP 4 (Peripheral Conversion & Adrenal Support): Hydrocortisone 300 mg IV load, then 100 mg IV q8h.');
    sequence.push('STEP 5 (Enterohepatic Recycling): Cholestyramine 4 g PO/NG q6h to bind conjugated thyroid hormone in gut.');

    // Aspirin contraindication
    const aspirinContraindicationAlert = input.aspirinOrderedOrActive;
    if (aspirinContraindicationAlert) {
      directives.push('STRICT CONTRAINDICATION: STOP SALICYLATES / ASPIRIN IMMEDIATELY! Aspirin displaces T4 from thyroid-binding globulin (TBG), dramatically elevating free T4 and worsening storm. Use Acetaminophen + cooling blankets for fever.');
    }

    return {
      patientId: input.patientId,
      bwpsTotalScore: score,
      stormClassification,
      iodineTimingSafe,
      aspirinContraindicationAlert,
      betaBlockerChoice,
      pharmacologicalSequence: sequence,
      endocrineDirectives: directives
    };
  }

  public static async recordEvaluation(input: ThyroidStormInput): Promise<ThyroidStormResult> {
    const result = this.evaluateStorm(input);

    const res = await query(
      `INSERT INTO thyroid_storm_bwps_logs (
        patient_id, bwps_total_score, storm_classification,
        iodine_timing_safe, aspirin_contraindication_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.bwpsTotalScore,
        result.stormClassification,
        result.iodineTimingSafe,
        result.aspirinContraindicationAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
