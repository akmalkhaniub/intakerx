import { query } from '../db';

export interface AcuteIntermittentPorphyriaInput {
  patientId: number;
  patientWeightKg: number;
  elevatedUrinePbgOrKnownAip: boolean;
  severeNeurovisceralPainOrHyponatremiaOrNeuropathy: boolean;
  heminDelayedOrPending: boolean;
  porphyrinogenicDrugOrdered: boolean; // Sulfonamides, Phenytoin, Carbamazepine, Barbiturates, Metoclopramide, Rifampin
}

export interface AcuteIntermittentPorphyriaResult {
  id?: number;
  patientId: number;
  ivHeminMandated: boolean;
  heminDoseMg: number; // 4 mg/kg/day IV x 4 days reconstituted in 25% Albumin
  dextroseBridgeMandated: boolean;
  porphyrinogenicDrugBlock: boolean;
  porphyriaDirectives: string[];
}

export class AcuteIntermittentPorphyriaService {
  public static evaluatePorphyria(
    input: AcuteIntermittentPorphyriaInput
  ): AcuteIntermittentPorphyriaResult {
    const directives: string[] = [];

    const ivHeminMandated =
      input.elevatedUrinePbgOrKnownAip && input.severeNeurovisceralPainOrHyponatremiaOrNeuropathy;
    const heminDoseMg = ivHeminMandated ? Math.round(4 * input.patientWeightKg) : 0;
    const dextroseBridgeMandated = ivHeminMandated && input.heminDelayedOrPending;
    const porphyrinogenicDrugBlock = input.elevatedUrinePbgOrKnownAip && input.porphyrinogenicDrugOrdered;

    if (ivHeminMandated) {
      directives.push(
        `ACUTE NEUROVISCERAL PORPHYRIA ATTACK: Administer STAT IV Hemin (Panhematin) ${heminDoseMg} mg/day (4 mg/kg) × 4 days reconstituted in 25% Human Albumin via central/large vein (prevents chemical thrombophlebitis) to downregulate hepatic ALAS1.`
      );
      directives.push(
        'SAFE ANALGESIA & ANTIEMETIC DIRECTIVE: Use IV Morphine/Hydromorphone/Fentanyl for pain and Ondansetron for nausea; monitor Na+ closely for SIADH and FVC/NIF for ascending motor neuropathy.'
      );
    } else {
      directives.push(
        'Send STAT light-protected random urine Porphobilinogen (PBG) and ALA to rule in/out acute hepatic porphyria.'
      );
    }

    if (dextroseBridgeMandated) {
      directives.push(
        'CARBOHYDRATE BRIDGE MANDATED (Hemin Pending): Infuse IV D10W providing >= 300–400 g/day glucose immediately (fasting induces PGC-1alpha/ALAS1 and worsens neuropathy); watch serum Na+ closely for SIADH.'
      );
    }

    if (porphyrinogenicDrugBlock) {
      directives.push(
        'ALAS1-INDUCER PORPHYRINOGENIC DRUG BLOCK: STOP SULFONAMIDES (TMP-SMX), PHENYTOIN, CARBAMAZEPINE, BARBITURATES, METOCLOPRAMIDE & RIFAMPIN! These agents strongly induce hepatic ALAS1 and precipitate fulminant quadriplegia and respiratory arrest.'
      );
    }

    return {
      patientId: input.patientId,
      ivHeminMandated,
      heminDoseMg,
      dextroseBridgeMandated,
      porphyrinogenicDrugBlock,
      porphyriaDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: AcuteIntermittentPorphyriaInput
  ): Promise<AcuteIntermittentPorphyriaResult> {
    const result = this.evaluatePorphyria(input);

    const res = await query(
      `INSERT INTO acute_porphyria_logs (
        patient_id, hemin_dose_mg, iv_hemin_mandated,
        porphyrinogenic_drug_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.heminDoseMg,
        result.ivHeminMandated,
        result.porphyrinogenicDrugBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
