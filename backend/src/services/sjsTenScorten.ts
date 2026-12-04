import { query } from '../db';

export interface SjsTenScortenInput {
  patientId: number;
  ageYears: number;
  activeMalignancy: boolean;
  heartRateBpm: number;
  detachedBsaPct: number; // <10 SJS, 10-30 Overlap, >30 TEN
  serumBunMgDl: number; // > 28
  serumGlucoseMgDl: number; // > 252
  serumBicarbonateMeqL: number; // < 20
  patientWeightKg: number;
  ocularInvolvementPresent: boolean;
  suspectedCulpritDrug: string;
}

export interface SjsTenScortenResult {
  id?: number;
  patientId: number;
  scortenScore: number; // 0-7
  predictedMortalityPct: number;
  epidermalClassification: 'SJS (<10% BSA)' | 'SJS/TEN OVERLAP (10-30% BSA)' | 'TEN (>30% BSA)';
  burnIcuTransferIndicated: boolean;
  fluidResuscitation24hMl: number; // 2 mL/kg/%BSA (modified lower than Parkland)
  dermatologyDirectives: string[];
}

export class SjsTenScortenService {
  public static evaluateScorten(input: SjsTenScortenInput): SjsTenScortenResult {
    const directives: string[] = [];

    // 1. SCORTEN (0-7)
    let scorten = 0;
    if (input.ageYears > 40) scorten++;
    if (input.activeMalignancy) scorten++;
    if (input.heartRateBpm > 120) scorten++;
    if (input.detachedBsaPct > 10) scorten++;
    if (input.serumBunMgDl > 28) scorten++;
    if (input.serumGlucoseMgDl > 252) scorten++;
    if (input.serumBicarbonateMeqL < 20) scorten++;

    // Validated SCORTEN Mortality Mapping
    const mortalityMap: Record<number, number> = {
      0: 3.2,
      1: 3.2,
      2: 12.1,
      3: 35.3,
      4: 58.3,
      5: 90.0,
      6: 90.0,
      7: 90.0
    };
    const predictedMortalityPct = mortalityMap[scorten] ?? 90.0;

    // 2. Epidermal Detachment Classification
    let epidermalClassification: SjsTenScortenResult['epidermalClassification'] = 'SJS (<10% BSA)';
    if (input.detachedBsaPct > 30) {
      epidermalClassification = 'TEN (>30% BSA)';
    } else if (input.detachedBsaPct >= 10) {
      epidermalClassification = 'SJS/TEN OVERLAP (10-30% BSA)';
    }

    // 3. Burn ICU Transfer Criteria
    const burnIcuTransferIndicated = input.detachedBsaPct >= 10 || scorten >= 2;
    if (burnIcuTransferIndicated) {
      directives.push(
        `BURN-ICU TRANSFER MANDATED (${epidermalClassification}, SCORTEN ${scorten}/7, Predicted Mortality ${predictedMortalityPct}%): Immediate transfer to specialized Burn Center ICU; maintain room temp 30-32°C and non-adherent silicone/petrolatum dressings (NO aggressive debridement of detached epidermis).`
      );
    }

    // 4. Culprit Drug Discontinuation
    directives.push(
      `IMMEDIATE CULPRIT CESSATION: Discontinue suspected offending agent (${input.suspectedCulpritDrug || 'All non-essential meds'}) immediately; early withdrawal of short-half-life culprits directly lowers mortality.`
    );

    // 5. Modified Fluid Resuscitation (2 mL/kg/%BSA, avoiding thermal Parkland overload)
    const fluidResuscitation24hMl = Math.round(2 * input.patientWeightKg * input.detachedBsaPct);
    directives.push(
      `MODIFIED FLUID RESUSCITATION: Target ${fluidResuscitation24hMl} mL/24h Balanced Crystalloid (2 mL/kg/%BSA, half of thermal burn Parkland formula) titrated to UO 0.5-1.0 mL/kg/h to avoid ARDS/pulmonary edema.`
    );

    // 6. Ophthalmology & Immunomodulation
    if (input.ocularInvolvementPresent || input.detachedBsaPct >= 10) {
      directives.push(
        'STAT OPHTHALMOLOGY CONSULT (< 24h): Daily sweeping of conjunctival fornices, preservative-free lubricants, topical corticosteroids, and amniotic membrane transplantation if corneal/lid margin sloughing to prevent permanent blindness.'
      );
    }

    if (scorten >= 2) {
      directives.push(
        'IMMUNOMODULATION CONSIDERATION: Evaluate Cyclosporine (3-5 mg/kg/day) or Etanercept (50 mg SC) within 72h of onset; avoid prophylactic systemic antibiotics unless documented sepsis.'
      );
    }

    return {
      patientId: input.patientId,
      scortenScore: scorten,
      predictedMortalityPct,
      epidermalClassification,
      burnIcuTransferIndicated,
      fluidResuscitation24hMl,
      dermatologyDirectives: directives
    };
  }

  public static async recordEvaluation(input: SjsTenScortenInput): Promise<SjsTenScortenResult> {
    const result = this.evaluateScorten(input);

    const res = await query(
      `INSERT INTO sjs_ten_scorten_logs (
        patient_id, scorten_score, predicted_mortality_pct,
        epidermal_classification, burn_icu_transfer_indicated,
        fluid_resuscitation_24h_ml, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        input.patientId,
        result.scortenScore,
        result.predictedMortalityPct,
        result.epidermalClassification,
        result.burnIcuTransferIndicated,
        result.fluidResuscitation24hMl,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
