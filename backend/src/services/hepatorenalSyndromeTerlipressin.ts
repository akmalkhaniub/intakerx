import { query } from '../db';

export interface HepatorenalTerlipressinInput {
  patientId: number;
  cirrhosisWithAscites: boolean;
  creatinineMgDl: number;
  failed48HrAlbuminChallenge: boolean;
  shockOrNephrotoxinsExcluded: boolean;
  spo2Pct: number; // < 90% blocks Terlipressin (CONFIRM trial)
  aclfGrade3OrSeverePulmonaryEdema: boolean;
  inIcuWithCentralLine: boolean;
}

export interface HepatorenalTerlipressinResult {
  id?: number;
  patientId: number;
  hrsAkiCriteriaMet: boolean;
  terlipressinRespiratoryBlocked: boolean;
  recommendedVasoconstrictor: string;
  hepatorenalDirectives: string[];
}

export class HepatorenalSyndromeTerlipressinService {
  public static evaluateHrs(input: HepatorenalTerlipressinInput): HepatorenalTerlipressinResult {
    const directives: string[] = [];

    const hrsAkiCriteriaMet =
      input.cirrhosisWithAscites &&
      input.creatinineMgDl >= 1.5 &&
      input.failed48HrAlbuminChallenge &&
      input.shockOrNephrotoxinsExcluded;

    const terlipressinRespiratoryBlocked =
      input.spo2Pct < 90 || input.aclfGrade3OrSeverePulmonaryEdema || input.creatinineMgDl >= 5.0;

    let recommendedVasoconstrictor = 'Complete 48-hour Albumin 1 g/kg/day (max 100 g/day) diagnostic challenge & hold diuretics/NSAIDs first';

    if (hrsAkiCriteriaMet) {
      if (terlipressinRespiratoryBlocked) {
        recommendedVasoconstrictor = input.inIcuWithCentralLine
          ? 'Norepinephrine IV Infusion (0.5-3 mg/h targeting MAP rise +10 mmHg) + Cautious Albumin'
          : 'Transfer to ICU for Norepinephrine IV Infusion (Terlipressin BLOCKED due to respiratory/ACLF-3 hazard)';
        directives.push(
          `CONFIRM TRIAL RESPIRATORY GUARDRAIL (SpO2 ${input.spo2Pct}%, Cr ${input.creatinineMgDl} mg/dL, ACLF-3: ${input.aclfGrade3OrSeverePulmonaryEdema}): TERLIPRESSIN STRICTLY BLOCKED due to fatal pulmonary edema/respiratory failure risk! Use Norepinephrine infusion in ICU instead.`
        );
      } else {
        recommendedVasoconstrictor = 'Terlipressin 0.85-1 mg IV q6h (or 2 mg/24h continuous) + Albumin 20-40 g/day IV';
        directives.push(
          `HRS-AKI CONFIRMED: Initiate ${recommendedVasoconstrictor}. Monitor SpO2 continuously and discontinue Terlipressin if SpO2 drops < 90% or serum Cr fails to drop >= 25% by Day 4.`
        );
      }
      directives.push('DEFINITIVE CURE: Expedite Liver Transplant evaluation (MELD-Na prioritization) and avoid unnecessary nephrotoxins.');
    } else {
      directives.push('HRS-AKI criteria not fully met: Rule out prerenal dehydration with 48h Albumin 1 g/kg/day challenge, exclude ATN/obstruction, and stop diuretics.');
    }

    return {
      patientId: input.patientId,
      hrsAkiCriteriaMet,
      terlipressinRespiratoryBlocked,
      recommendedVasoconstrictor,
      hepatorenalDirectives: directives
    };
  }

  public static async recordEvaluation(input: HepatorenalTerlipressinInput): Promise<HepatorenalTerlipressinResult> {
    const result = this.evaluateHrs(input);

    const res = await query(
      `INSERT INTO hepatorenal_terlipressin_logs (
        patient_id, hrs_aki_criteria_met, terlipressin_respiratory_blocked,
        recommended_vasoconstrictor, eval_output
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        input.patientId,
        result.hrsAkiCriteriaMet,
        result.terlipressinRespiratoryBlocked,
        result.recommendedVasoconstrictor,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
