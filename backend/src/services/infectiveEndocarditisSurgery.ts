import { query } from '../db';

export interface InfectiveEndocarditisSurgeryInput {
  patientId: number;
  vegetationSizeMm: number; // > 10 mm with emboli or > 15 mm isolated
  acuteHeartFailureOrSevereRegurg: boolean;
  newAvBlockOrPrProlongationOrAbscess: boolean; // perivalvular root abscess invasion
  priorEmbolicEvent: boolean;
  persistentBacteremiaGe5Days: boolean;
  nativeValveAnticoagulationOrderedForEmboli: boolean;
  bloodCultureSetsDrawnBeforeAbx: number; // should be >= 3 if not in septic shock
  septicShockPresent: boolean;
}

export interface InfectiveEndocarditisSurgeryResult {
  id?: number;
  patientId: number;
  urgentValveSurgeryMandated: boolean;
  surgeryTriggers: string[];
  abscessAvBlockAlert: boolean;
  anticoagIchBlock: boolean;
  bloodCultureStewardshipAlert: boolean;
  endocarditisDirectives: string[];
}

export class InfectiveEndocarditisSurgeryService {
  public static evaluateEndocarditis(
    input: InfectiveEndocarditisSurgeryInput
  ): InfectiveEndocarditisSurgeryResult {
    const directives: string[] = [];
    const surgeryTriggers: string[] = [];

    if (input.acuteHeartFailureOrSevereRegurg) {
      surgeryTriggers.push('Acute Heart Failure / Severe Valvular Regurgitation');
    }
    if (input.newAvBlockOrPrProlongationOrAbscess) {
      surgeryTriggers.push('Perivalvular Aortic Root Abscess / New AV Conduction Block');
    }
    if (input.persistentBacteremiaGe5Days) {
      surgeryTriggers.push('Uncontrolled Infection (Persistent Bacteremia >= 5–7 Days)');
    }
    if (input.vegetationSizeMm > 15 || (input.vegetationSizeMm > 10 && input.priorEmbolicEvent)) {
      surgeryTriggers.push(`High-Embolic-Risk Mobile Vegetation (${input.vegetationSizeMm} mm)`);
    }

    const urgentValveSurgeryMandated = surgeryTriggers.length > 0;
    const abscessAvBlockAlert = input.newAvBlockOrPrProlongationOrAbscess;
    const anticoagIchBlock = input.nativeValveAnticoagulationOrderedForEmboli;
    const bloodCultureStewardshipAlert = !input.septicShockPresent && input.bloodCultureSetsDrawnBeforeAbx < 3;

    if (urgentValveSurgeryMandated) {
      directives.push(
        `URGENT CARDIOTHORACIC VALVE SURGERY CONSULT MANDATED (ACC/AHA Class I): Triggers — ${surgeryTriggers.join('; ')}. Obtain urgent TEE and activate Endocarditis Team.`
      );
    } else {
      directives.push(
        `Vegetation ${input.vegetationSizeMm} mm without Class I surgical triggers: Continue targeted IV bactericidal therapy and daily ECG/clinical surveillance.`
      );
    }

    if (abscessAvBlockAlert) {
      directives.push(
        'AORTIC ROOT ABSCESS CONDUCTION ALERT: New PR prolongation (> 200 ms) or AV block in infective endocarditis signals perivalvular abscess invading the His-Purkinje system — emergent surgical debridement + temporary pacing readiness required.'
      );
    }

    if (anticoagIchBlock) {
      directives.push(
        'MYCOTIC ANEURYSM / ICH HEMORRHAGE BLOCK: DO NOT START ANTICOAGULATION TO PREVENT SEPTIC EMBOLI IN NATIVE-VALVE IE! Therapeutic heparin/warfarin/DOACs fail to prevent septic emboli and sharply increase fatal intracranial hemorrhage.'
      );
    }

    if (bloodCultureStewardshipAlert) {
      directives.push(
        `BLOOD CULTURE STEWARDSHIP GUARD (${input.bloodCultureSetsDrawnBeforeAbx} < 3 sets): In hemodynamically stable patients, draw 3 sets of blood cultures from separate venipuncture sites BEFORE starting empiric antibiotics to avoid culture-negative endocarditis.`
      );
    }

    return {
      patientId: input.patientId,
      urgentValveSurgeryMandated,
      surgeryTriggers,
      abscessAvBlockAlert,
      anticoagIchBlock,
      bloodCultureStewardshipAlert,
      endocarditisDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: InfectiveEndocarditisSurgeryInput
  ): Promise<InfectiveEndocarditisSurgeryResult> {
    const result = this.evaluateEndocarditis(input);

    const res = await query(
      `INSERT INTO infective_endocarditis_logs (
        patient_id, vegetation_size_mm, urgent_valve_surgery_mandated,
        anticoag_ich_block, abscess_av_block_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.vegetationSizeMm,
        result.urgentValveSurgeryMandated,
        result.anticoagIchBlock,
        result.abscessAvBlockAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
