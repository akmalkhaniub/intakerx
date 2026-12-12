import { query } from '../db';

export interface CyanideHydroxocobalaminInput {
  patientId: number;
  serumLactateMmolL: number; // >= 8-10 highly predictive in smoke inhalation
  centralVenousO2SatPct: number; // > 90% = cellular O2 extraction block
  closedSpaceFireOrSmokeInhalation: boolean;
  comaOrHypotensionOrArrest: boolean;
  sodiumNitriteOrdered: boolean;
  patientWeightKg: number;
}

export interface CyanideHydroxocobalaminResult {
  id?: number;
  patientId: number;
  venousHyperoxiaPresent: boolean;
  hydroxocobalaminMandated: boolean;
  hydroxocobalaminDoseGrams: number; // 5g adult, 70 mg/kg peds max 5g
  nitriteCoContraindicationBlock: boolean;
  cyanideDirectives: string[];
}

export class CyanideHydroxocobalaminService {
  public static evaluateCyanide(input: CyanideHydroxocobalaminInput): CyanideHydroxocobalaminResult {
    const directives: string[] = [];

    const venousHyperoxiaPresent = input.centralVenousO2SatPct >= 90;
    const hydroxocobalaminMandated =
      input.serumLactateMmolL >= 8.0 ||
      venousHyperoxiaPresent ||
      (input.closedSpaceFireOrSmokeInhalation && input.comaOrHypotensionOrArrest);

    const hydroxocobalaminDoseGrams = hydroxocobalaminMandated
      ? Number(Math.min(5.0, (70 * input.patientWeightKg) / 1000).toFixed(1))
      : 0;

    const nitriteCoContraindicationBlock = input.closedSpaceFireOrSmokeInhalation && input.sodiumNitriteOrdered;

    if (hydroxocobalaminMandated) {
      directives.push(
        `STAT HYDROXOCOBALAMIN (CYANOKIT) MANDATED (Lactate ${input.serumLactateMmolL} mmol/L, ScvO2 ${input.centralVenousO2SatPct}%): Infuse ${hydroxocobalaminDoseGrams} g IV over 15 minutes (repeat 5 g if refractory shock/arrest). Binds cyanide directly to non-toxic cyanocobalamin (Vitamin B12).`
      );
      directives.push(
        'COLORIMETRIC INTERFERENCE ALERT: Hydroxocobalamin turns plasma/urine deep red — draw baseline co-oximetry & chemistries BEFORE infusion and note false blood-leak alarms on hemodialysis machines.'
      );
    } else {
      directives.push('Cyanide threshold not currently met; provide 100% O2 and trend serial arterial lactate.');
    }

    if (nitriteCoContraindicationBlock) {
      directives.push(
        'LETHAL SMOKE-INHALATION CONTRAINDICATION: STOP SODIUM NITRITE / AMYL NITRITE! Nitrites induce methemoglobinemia, which compounds Carbon Monoxide toxicity and causes fatal cellular hypoxia.'
      );
    }

    return {
      patientId: input.patientId,
      venousHyperoxiaPresent,
      hydroxocobalaminMandated,
      hydroxocobalaminDoseGrams,
      nitriteCoContraindicationBlock,
      cyanideDirectives: directives
    };
  }

  public static async recordEvaluation(input: CyanideHydroxocobalaminInput): Promise<CyanideHydroxocobalaminResult> {
    const result = this.evaluateCyanide(input);

    const res = await query(
      `INSERT INTO cyanide_hydroxocobalamin_logs (
        patient_id, serum_lactate_mmol_l, venous_hyperoxia_present,
        hydroxocobalamin_mandated, nitrite_co_contraindication_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.serumLactateMmolL,
        result.venousHyperoxiaPresent,
        result.hydroxocobalaminMandated,
        result.nitriteCoContraindicationBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
