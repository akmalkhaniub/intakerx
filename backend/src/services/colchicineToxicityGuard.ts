import { query } from '../db';

export interface ColchicineToxicityGuardInput {
  patientId: number;
  patientWeightKg: number;
  totalColchicineIngestedMg: number;
  hoursSinceIngestion: number;
  cyp3a4OrPgpInhibitorCoPrescribed: boolean; // Clarithromycin, Cyclosporine, Ritonavir, Verapamil
  hemodialysisOrderedForClearance: boolean;
  renalOrHepaticImpairment: boolean;
}

export interface ColchicineToxicityGuardResult {
  id?: number;
  patientId: number;
  colchicineMgKg: number;
  mortalityRiskTier: 'LOW_GI (<0.5)' | 'SEVERE_APLASIA (0.5-0.8)' | 'LETHAL_MODS (>=0.8)';
  multiDoseCharcoalIndicated: boolean;
  gcsfFilgrastimPlanningMandated: boolean;
  hemodialysisIneffectiveBlock: boolean;
  cyp3a4PgpInteractionBlock: boolean;
  colchicineDirectives: string[];
}

export class ColchicineToxicityGuardService {
  public static evaluateColchicine(input: ColchicineToxicityGuardInput): ColchicineToxicityGuardResult {
    const directives: string[] = [];

    const colchicineMgKg = Number((input.totalColchicineIngestedMg / Math.max(1, input.patientWeightKg)).toFixed(2));

    let mortalityRiskTier: ColchicineToxicityGuardResult['mortalityRiskTier'] = 'LOW_GI (<0.5)';
    if (colchicineMgKg >= 0.8) {
      mortalityRiskTier = 'LETHAL_MODS (>=0.8)';
    } else if (colchicineMgKg >= 0.5) {
      mortalityRiskTier = 'SEVERE_APLASIA (0.5-0.8)';
    }

    const multiDoseCharcoalIndicated = input.totalColchicineIngestedMg > 0 && input.hoursSinceIngestion <= 24;
    const gcsfFilgrastimPlanningMandated =
      colchicineMgKg >= 0.5 || (input.cyp3a4OrPgpInhibitorCoPrescribed && input.renalOrHepaticImpairment);
    const hemodialysisIneffectiveBlock = input.hemodialysisOrderedForClearance;
    const cyp3a4PgpInteractionBlock = input.cyp3a4OrPgpInhibitorCoPrescribed;

    if (mortalityRiskTier === 'LETHAL_MODS (>=0.8)') {
      directives.push(
        `EXTREME LETHALITY ALERT (Colchicine ${colchicineMgKg} mg/kg >= 0.8 mg/kg): >80–100% mortality from refractory cardiogenic shock, ARDS, and bone marrow aplasia during Phase 2 (24–72h). Admit to ICU immediately with early VA-ECMO / mechanical circulatory support standby.`
      );
    } else if (mortalityRiskTier === 'SEVERE_APLASIA (0.5-0.8)') {
      directives.push(
        `HIGH-RISK COLCHICINE TOXICITY (${colchicineMgKg} mg/kg): High risk of Phase 2 (24–72h) pancytopenia, coagulopathy, and shock — admit to ICU for serial CBC, troponin, lactate, and echocardiographic monitoring.`
      );
    } else {
      directives.push(
        `Colchicine dose ${colchicineMgKg} mg/kg (< 0.5 mg/kg): Expect Phase 1 GI toxicity; monitor 24h for delayed myelosuppression (especially if CKD or interacting drugs present).`
      );
    }

    if (multiDoseCharcoalIndicated) {
      directives.push(
        'MULTI-DOSE ACTIVATED CHARCOAL (MDAC) MANDATED: Administer 50 g initial activated charcoal followed by 25 g q4h to interrupt colchicine enterohepatic recirculation (no FDA-approved Fab antidote exists).'
      );
    }

    if (gcsfFilgrastimPlanningMandated) {
      directives.push(
        'EARLY G-CSF (FILGRASTIM) RESCUE PLANNING: Consult Hematology early for Filgrastim 5 mcg/kg/day SC to shorten profound neutropenia and reduce fatal sepsis during Phase 2 aplasia.'
      );
    }

    if (hemodialysisIneffectiveBlock) {
      directives.push(
        'HEMODIALYSIS CLEARANCE INEFFECTIVE BLOCK: DO NOT initiate emergent hemodialysis for colchicine toxin removal! Colchicine has a massive volume of distribution (2–12 L/kg) and is NOT dialyzable (use CRRT only for AKI/acidosis).'
      );
    }

    if (cyp3a4PgpInteractionBlock) {
      directives.push(
        'LETHAL CYP3A4 / P-GP INTERACTION BLOCK: STOP CLARITHROMYCIN / CYCLOSPORINE / RITONAVIR / VERAPAMIL / KETOCONAZOLE IMMEDIATELY! Dual CYP3A4 + P-glycoprotein inhibition multiplies colchicine plasma levels 3–10x, causing fatal iatrogenic pancytopenia and multi-organ failure.'
      );
    }

    return {
      patientId: input.patientId,
      colchicineMgKg,
      mortalityRiskTier,
      multiDoseCharcoalIndicated,
      gcsfFilgrastimPlanningMandated,
      hemodialysisIneffectiveBlock,
      cyp3a4PgpInteractionBlock,
      colchicineDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: ColchicineToxicityGuardInput
  ): Promise<ColchicineToxicityGuardResult> {
    const result = this.evaluateColchicine(input);

    const res = await query(
      `INSERT INTO colchicine_toxicity_logs (
        patient_id, colchicine_mg_kg, mortality_risk_tier,
        hemodialysis_ineffective_block, cyp3a4_pgp_interaction_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.colchicineMgKg,
        result.mortalityRiskTier,
        result.hemodialysisIneffectiveBlock,
        result.cyp3a4PgpInteractionBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
