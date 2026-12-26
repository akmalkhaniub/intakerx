import { query } from '../db';

export interface ParaquatOxygenGuardInput {
  patientId: number;
  patientWeightKg: number;
  paraquatIngestedMg: number; // >= 20 mg/kg severe fibrosis; >= 40 mg/kg fulminant MODS
  hoursSinceIngestion: number; // <= 4h decontamination / hemoperfusion window
  spo2Pct: number; // Permissive hypoxia 85-88% mandatory!
  supplementalOxygenOrdered: boolean; // Fuels lethal superoxide pulmonary fibrosis if SpO2 >= 88%!
}

export interface ParaquatOxygenGuardResult {
  id?: number;
  patientId: number;
  paraquatMgKg: number;
  severityTier: 'MILD (<20)' | 'SEVERE_FIBROSIS (20-40)' | 'FULMINANT_MODS (>=40)';
  oxygenRedoxToxicityBlock: boolean;
  immediateAdsorbentDecontamMandated: boolean;
  immunosuppressionMandated: boolean;
  paraquatDirectives: string[];
}

export class ParaquatOxygenGuardService {
  public static evaluateParaquat(input: ParaquatOxygenGuardInput): ParaquatOxygenGuardResult {
    const directives: string[] = [];

    const paraquatMgKg = Number((input.paraquatIngestedMg / Math.max(1, input.patientWeightKg)).toFixed(1));

    let severityTier: ParaquatOxygenGuardResult['severityTier'] = 'MILD (<20)';
    if (paraquatMgKg >= 40) {
      severityTier = 'FULMINANT_MODS (>=40)';
    } else if (paraquatMgKg >= 20) {
      severityTier = 'SEVERE_FIBROSIS (20-40)';
    }

    const oxygenRedoxToxicityBlock = input.supplementalOxygenOrdered && input.spo2Pct >= 88;
    const immediateAdsorbentDecontamMandated = input.hoursSinceIngestion <= 4;
    const immunosuppressionMandated = paraquatMgKg >= 20;

    directives.push(
      `PARAQUAT TOXICITY PROFILE (${paraquatMgKg} mg/kg — ${severityTier}): Obtain urine dithionite qualitative screen (blue/black = lethal exposure) and serial Cr/LFTs/CXR.`
    );

    if (oxygenRedoxToxicityBlock) {
      directives.push(
        `LETHAL OXYGEN REDOX-CYCLING BLOCK (SpO2 ${input.spo2Pct}% >= 88%): IMMEDIATELY TURN OFF SUPPLEMENTAL OXYGEN! Supplemental FiO2 directly fuels paraquat superoxide free-radical generation and accelerates irreversible fatal pulmonary fibrosis — maintain PERMISSIVE HYPOXIA (SpO2 85–88%) unless severe symptomatic hypoxemia (< 85%).`
      );
    }

    if (immediateAdsorbentDecontamMandated) {
      directives.push(
        `STAT ADSORBENT DECONTAMINATION (${input.hoursSinceIngestion}h <= 4h): Administer Activated Charcoal (1 g/kg) or Fuller's Earth / Bentonite immediately to bind unabsorbed paraquat, and evaluate early charcoal hemoperfusion within 2–4 hours.`
      );
    }

    if (immunosuppressionMandated) {
      directives.push(
        'PULMONARY FIBROSIS IMMUNOSUPPRESSION & ANTIOXIDANT PROTOCOL: Initiate IV Methylprednisolone (1 g/day × 3d) + IV Cyclophosphamide (15 mg/kg/day × 2d) + high-dose IV N-Acetylcysteine (NAC) & Vitamin C/E to blunt alveolar inflammatory fibrosis.'
      );
    }

    return {
      patientId: input.patientId,
      paraquatMgKg,
      severityTier,
      oxygenRedoxToxicityBlock,
      immediateAdsorbentDecontamMandated,
      immunosuppressionMandated,
      paraquatDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: ParaquatOxygenGuardInput
  ): Promise<ParaquatOxygenGuardResult> {
    const result = this.evaluateParaquat(input);

    const res = await query(
      `INSERT INTO paraquat_oxygen_logs (
        patient_id, paraquat_mg_kg, spo2_pct,
        oxygen_redox_toxicity_block, immunosuppression_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.paraquatMgKg,
        input.spo2Pct,
        result.oxygenRedoxToxicityBlock,
        result.immunosuppressionMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
