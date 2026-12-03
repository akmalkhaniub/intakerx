import { query } from '../db';

export interface HlhHscoreInput {
  patientId: number;
  knownUnderlyingImmunosuppression: boolean;
  temperatureC: number;
  organomegaly: 'NONE' | 'HEPATOMEGALY_OR_SPLENOMEGALY' | 'BOTH';
  cytopeniaLineages: 0 | 1 | 2 | 3; // Hb <= 9.2, WBC <= 5000, Plt <= 110k
  ferritinNgMl: number;
  triglyceridesMgDl: number;
  fibrinogenMgDl: number;
  astUL: number;
  hemophagocytosisOnMarrow: boolean;
  autoimmuneMasOrSepsisTrigger: boolean;
}

export interface HlhHscoreResult {
  id?: number;
  patientId: number;
  hscoreTotal: number; // 0-337
  hlhProbabilityPct: number;
  hlhRiskTier: 'LOW_PROBABILITY' | 'INDETERMINATE_WORKUP' | 'HIGH_PROBABILITY_HLH_CRISIS';
  recommendedRegimen: string;
  cytokineStormDirectives: string[];
}

export class HlhHscoreCytokineService {
  public static evaluateHlh(input: HlhHscoreInput): HlhHscoreResult {
    const directives: string[] = [];
    let score = 0;

    // Fardet HScore validated point weights
    if (input.knownUnderlyingImmunosuppression) score += 18;

    if (input.temperatureC > 39.4) score += 49;
    else if (input.temperatureC >= 38.4) score += 33;

    if (input.organomegaly === 'BOTH') score += 38;
    else if (input.organomegaly === 'HEPATOMEGALY_OR_SPLENOMEGALY') score += 23;

    if (input.cytopeniaLineages === 3) score += 34;
    else if (input.cytopeniaLineages === 2) score += 24;

    if (input.ferritinNgMl > 6000) score += 50;
    else if (input.ferritinNgMl >= 2000) score += 35;

    // Triglycerides (mg/dL: > 354 = 64 pts, 132-354 = 44 pts)
    if (input.triglyceridesMgDl > 354) score += 64;
    else if (input.triglyceridesMgDl >= 132) score += 44;

    // Fibrinogen (<= 250 mg/dL = 30 pts)
    if (input.fibrinogenMgDl <= 250) score += 30;

    // AST (>= 30 U/L = 19 pts)
    if (input.astUL >= 30) score += 19;

    // Bone marrow hemophagocytosis
    if (input.hemophagocytosisOnMarrow) score += 35;

    // Logistic probability model anchored at validated cutoff 169 (93% sensitivity / 86% specificity)
    const prob = 100 / (1 + Math.exp(-(score - 169) / 14.5));
    const hlhProbabilityPct = Number(prob.toFixed(1));

    let hlhRiskTier: HlhHscoreResult['hlhRiskTier'] = 'LOW_PROBABILITY';
    let recommendedRegimen = 'Supportive Surveillance & Serial Ferritin';

    if (score >= 169) {
      hlhRiskTier = 'HIGH_PROBABILITY_HLH_CRISIS';
      if (input.autoimmuneMasOrSepsisTrigger) {
        recommendedRegimen = 'Pulse Methylprednisolone + Anakinra (IL-1 Receptor Antagonist) + IVIG';
        directives.push(
          `HIGH-PROBABILITY sHLH / MAS (HScore ${score}, Prob ${hlhProbabilityPct}%): Initiate Pulse Methylprednisolone 1 g IV daily + Anakinra 100-200 mg SC/IV q6-12h (avoids etoposide myelosuppression in sepsis/MAS).`
        );
      } else {
        recommendedRegimen = 'HLH-94 Protocol: Dexamethasone 10 mg/m² + Etoposide (Dose-Adjusted for Bili/Cr)';
        directives.push(
          `HIGH-PROBABILITY HLH CRISIS (HScore ${score}, Prob ${hlhProbabilityPct}%): Urgent Hematology consult for HLH-94/2004 Dexamethasone 10 mg/m² + Etoposide; send soluble IL-2 receptor (sCD25), CXCL9, and quantitative EBV/CMV PCR STAT.`
        );
      }
      if (input.ferritinNgMl >= 10000) {
        directives.push(`EXTREME HYPERFERRITINEMIA (${input.ferritinNgMl} ng/mL): High specificity for macrophage activation / cytokine storm.`);
      }
    } else if (score >= 120) {
      hlhRiskTier = 'INDETERMINATE_WORKUP';
      recommendedRegimen = 'Urgent sCD25, EBV PCR & Bone Marrow Biopsy Workup';
      directives.push(`INDETERMINATE HLH RISK (HScore ${score}, Prob ${hlhProbabilityPct}%): Repeat ferritin/fibrinogen in 12-24h and obtain bone marrow aspirate & sCD25.`);
    } else {
      directives.push(`Low HLH probability (HScore ${score}, Prob ${hlhProbabilityPct}%): Continue investigating primary infectious or malignant etiology.`);
    }

    return {
      patientId: input.patientId,
      hscoreTotal: score,
      hlhProbabilityPct,
      hlhRiskTier,
      recommendedRegimen,
      cytokineStormDirectives: directives
    };
  }

  public static async recordEvaluation(input: HlhHscoreInput): Promise<HlhHscoreResult> {
    const result = this.evaluateHlh(input);

    const res = await query(
      `INSERT INTO hlh_hscore_evals (
        patient_id, hscore_total, hlh_probability_pct,
        hlh_risk_tier, recommended_regimen, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.hscoreTotal,
        result.hlhProbabilityPct,
        result.hlhRiskTier,
        result.recommendedRegimen,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
