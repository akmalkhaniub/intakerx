import { query } from '../db';

export type IronSaltType =
  | 'FERROUS_SULFATE_20PCT'
  | 'FERROUS_GLUCONATE_12PCT'
  | 'FERROUS_FUMARATE_33PCT'
  | 'ELEMENTAL_DIRECT';

export interface IronOverdoseDeferoxamineInput {
  patientId: number;
  patientWeightKg: number;
  totalSaltIngestedMg: number;
  saltType: IronSaltType;
  peakSerumIronMcgDl: number; // 4-6h post-ingestion; >= 500 = severe systemic toxicity
  metabolicAcidosisOrShock: boolean;
  lethargyOrComaOrPersistentGi: boolean;
  radiopaquePillsOnKub: boolean;
  deferoxamineInfusionHours: number; // > 24h risks ARDS & Yersinia sepsis
  activatedCharcoalOrdered: boolean;
}

export interface IronOverdoseDeferoxamineResult {
  id?: number;
  patientId: number;
  elementalIronTotalMg: number;
  elementalIronMgKg: number;
  toxicityTier: 'NONTOXIC (<20)' | 'MILD_GI (20-40)' | 'MODERATE_SYSTEMIC (40-60)' | 'SEVERE_LETHAL (>=60)';
  deferoxamineMandated: boolean;
  deferoxamineRateMgHr: number; // 15 mg/kg/hr continuous IV
  wholeBowelIrrigationIndicated: boolean;
  charcoalIneffectiveBlock: boolean;
  prolongedInfusionArdsAlert: boolean;
  ironDirectives: string[];
}

export class IronOverdoseDeferoxamineService {
  public static evaluateIronOverdose(input: IronOverdoseDeferoxamineInput): IronOverdoseDeferoxamineResult {
    const directives: string[] = [];

    const elementalFraction: Record<IronSaltType, number> = {
      FERROUS_SULFATE_20PCT: 0.2,
      FERROUS_GLUCONATE_12PCT: 0.12,
      FERROUS_FUMARATE_33PCT: 0.33,
      ELEMENTAL_DIRECT: 1.0
    };

    const elementalIronTotalMg = Math.round(input.totalSaltIngestedMg * elementalFraction[input.saltType]);
    const elementalIronMgKg = Number((elementalIronTotalMg / Math.max(1, input.patientWeightKg)).toFixed(1));

    let toxicityTier: IronOverdoseDeferoxamineResult['toxicityTier'] = 'NONTOXIC (<20)';
    if (elementalIronMgKg >= 60) {
      toxicityTier = 'SEVERE_LETHAL (>=60)';
    } else if (elementalIronMgKg >= 40) {
      toxicityTier = 'MODERATE_SYSTEMIC (40-60)';
    } else if (elementalIronMgKg >= 20) {
      toxicityTier = 'MILD_GI (20-40)';
    }

    const deferoxamineMandated =
      input.peakSerumIronMcgDl >= 500 ||
      input.metabolicAcidosisOrShock ||
      (elementalIronMgKg >= 60 && input.lethargyOrComaOrPersistentGi) ||
      (input.peakSerumIronMcgDl >= 350 && input.lethargyOrComaOrPersistentGi);

    const deferoxamineRateMgHr = deferoxamineMandated
      ? Math.round(15 * input.patientWeightKg)
      : 0;

    const wholeBowelIrrigationIndicated = input.radiopaquePillsOnKub;
    const charcoalIneffectiveBlock = input.activatedCharcoalOrdered;
    const prolongedInfusionArdsAlert = input.deferoxamineInfusionHours > 24;

    if (deferoxamineMandated) {
      directives.push(
        `STAT IV DEFEROXAMINE CHELATION MANDATED (Elemental Fe ${elementalIronMgKg} mg/kg, Peak Serum Fe ${input.peakSerumIronMcgDl} mcg/dL): Infuse ${deferoxamineRateMgHr} mg/hr (15 mg/kg/hr IV continuous; max 6 g/day standard). Monitor for hypotension and classic vin rosé urine (ferrioxamine complex).`
      );
    } else {
      directives.push(
        `Elemental iron ${elementalIronMgKg} mg/kg (${toxicityTier}): Deferoxamine threshold not yet met; obtain 4–6h peak serum iron, VBG/lactate, and monitor closely for latent Phase 2 → Phase 3 shock transition.`
      );
    }

    if (wholeBowelIrrigationIndicated) {
      directives.push(
        'WHOLE-BOWEL IRRIGATION (WBI) INDICATED: Radiopaque iron tablets visible on KUB — initiate polyethylene glycol electrolyte lavage solution (PEG-ELS) via NG tube (500 mL/hr peds; 1.5–2 L/hr adult) until clear rectal effluent and repeat KUB clears.'
      );
    }

    if (charcoalIneffectiveBlock) {
      directives.push(
        'INEFFECTIVE DECONTAMINATION BLOCK: CANCEL ACTIVATED CHARCOAL! Elemental iron does NOT adsorb to activated charcoal; administration wastes critical time and increases aspiration pneumonitis risk.'
      );
    }

    if (prolongedInfusionArdsAlert) {
      directives.push(
        `PROLONGED DEFEROXAMINE ARDS & SEPSIS ALERT (${input.deferoxamineInfusionHours}h > 24h): Infusions exceeding 24 hours sharply increase ARDS and Yersinia enterocolitica sepsis risk — reassess resolution of acidosis and discontinue as soon as clinically cleared.`
      );
    }

    return {
      patientId: input.patientId,
      elementalIronTotalMg,
      elementalIronMgKg,
      toxicityTier,
      deferoxamineMandated,
      deferoxamineRateMgHr,
      wholeBowelIrrigationIndicated,
      charcoalIneffectiveBlock,
      prolongedInfusionArdsAlert,
      ironDirectives: directives
    };
  }

  public static async recordEvaluation(input: IronOverdoseDeferoxamineInput): Promise<IronOverdoseDeferoxamineResult> {
    const result = this.evaluateIronOverdose(input);

    const res = await query(
      `INSERT INTO iron_deferoxamine_logs (
        patient_id, elemental_iron_mg_kg, toxicity_tier,
        deferoxamine_mandated, charcoal_ineffective_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        result.elementalIronMgKg,
        result.toxicityTier,
        result.deferoxamineMandated,
        result.charcoalIneffectiveBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
