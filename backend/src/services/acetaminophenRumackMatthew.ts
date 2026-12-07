import { query } from '../db';

export interface AcetaminophenNomogramInput {
  patientId: number;
  hoursPostIngestion: number; // valid nomogram 4-24h
  measuredApapUgMl: number;
  patientWeightKg: number;
  arterialPh: number;
  inr: number;
  creatinineMgDl: number;
  encephalopathyGrade: 0 | 1 | 2 | 3 | 4;
  suspectedIngestionGrams: number;
}

export interface AcetaminophenNomogramResult {
  id?: number;
  patientId: number;
  hoursPostIngestion: number;
  measuredApapUgMl: number;
  nomogramThresholdUgMl: number;
  nacIndicated: boolean;
  nacLoadDoseMg: number; // 150 mg/kg capped at 100 kg = 15,000 mg
  massiveIngestionEscalation: boolean;
  extripHdIndicated: boolean;
  kingsCollegeTransplantMet: boolean;
  hepatotoxDirectives: string[];
}

export class AcetaminophenRumackMatthewService {
  public static evaluateApap(input: AcetaminophenNomogramInput): AcetaminophenNomogramResult {
    const directives: string[] = [];

    // 1. Rumack-Matthew Treatment Line: 150 * 2^(-(t - 4) / 4) for t in [4, 24]
    const clampedHours = Math.max(4, Math.min(24, input.hoursPostIngestion));
    const nomogramThresholdUgMl = Number((150 * Math.pow(2, -(clampedHours - 4) / 4)).toFixed(1));

    const dosingWeightKg = Math.min(100, input.patientWeightKg);
    const nacIndicated = input.hoursPostIngestion >= 4 && input.measuredApapUgMl >= nomogramThresholdUgMl;
    const nacLoadDoseMg = nacIndicated ? Math.round(150 * dosingWeightKg) : 0;

    // 2. Massive Ingestion (> 30g or >= 2x Rumack-Matthew line)
    const massiveIngestionEscalation =
      input.suspectedIngestionGrams >= 30 ||
      (input.hoursPostIngestion >= 4 && input.measuredApapUgMl >= nomogramThresholdUgMl * 2);

    // 3. EXTRIP Hemodialysis (APAP > 900 ug/mL with acidosis/altered mental status)
    const extripHdIndicated = input.measuredApapUgMl >= 900 && (input.arterialPh < 7.30 || input.encephalopathyGrade >= 2);

    // 4. King's College Liver Transplant Criteria
    const kingsCollegeTransplantMet =
      input.arterialPh < 7.30 ||
      (input.inr > 6.5 && input.creatinineMgDl > 3.4 && input.encephalopathyGrade >= 3);

    if (input.hoursPostIngestion < 4) {
      directives.push(
        `PRE-4-HOUR SAMPLE (${input.hoursPostIngestion}h): Rumack-Matthew nomogram is NOT interpretable before 4h! Repeat APAP level at exactly 4 hours post-ingestion; administer Activated Charcoal 1 g/kg PO if within 4h and airway protected.`
      );
    } else if (nacIndicated) {
      directives.push(
        `ABOVE RUMACK-MATTHEW TREATMENT LINE (${input.measuredApapUgMl} >= ${nomogramThresholdUgMl} ug/mL at ${input.hoursPostIngestion}h): Start STAT IV N-Acetylcysteine (NAC) Load ${nacLoadDoseMg} mg (150 mg/kg, max 15g) over 1h, then 50 mg/kg over 4h, then 100 mg/kg over 16h.`
      );
    } else {
      directives.push(
        `Below Rumack-Matthew treatment line (${input.measuredApapUgMl} < ${nomogramThresholdUgMl} ug/mL at ${input.hoursPostIngestion}h): Low hepatotoxicity risk for single acute ingestion.`
      );
    }

    if (massiveIngestionEscalation) {
      directives.push(
        'MASSIVE APAP INGESTION ESCALATION (>= 2x Nomogram Line or >= 30g): Double final NAC infusion rate (200 mg/kg over 16h) + consider adjunct Fomepizole 15 mg/kg IV to inhibit CYP2E1 NAPQI generation!'
      );
    }

    if (extripHdIndicated) {
      directives.push('EXTRIP EMERGENT HEMODIALYSIS MANDATED (APAP >= 900 ug/mL + mitochondrial toxicity): Dialyze STAT and double NAC infusion rate during dialysis.');
    }

    if (kingsCollegeTransplantMet) {
      directives.push(
        'KING\'S COLLEGE TRANSPLANT CRITERIA MET: Urgent Liver Transplant Center transfer & Hepatology activation (arterial pH < 7.30 or INR > 6.5 + Cr > 3.4 + Grade 3-4 Encephalopathy).'
      );
    }

    return {
      patientId: input.patientId,
      hoursPostIngestion: input.hoursPostIngestion,
      measuredApapUgMl: input.measuredApapUgMl,
      nomogramThresholdUgMl,
      nacIndicated,
      nacLoadDoseMg,
      massiveIngestionEscalation,
      extripHdIndicated,
      kingsCollegeTransplantMet,
      hepatotoxDirectives: directives
    };
  }

  public static async recordEvaluation(input: AcetaminophenNomogramInput): Promise<AcetaminophenNomogramResult> {
    const result = this.evaluateApap(input);

    const res = await query(
      `INSERT INTO acetaminophen_nomogram_logs (
        patient_id, hours_post_ingestion, measured_apap_ug_ml,
        nomogram_threshold_ug_ml, nac_indicated, massive_ingestion_escalation,
        kings_college_transplant_met, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`,
      [
        input.patientId,
        input.hoursPostIngestion,
        input.measuredApapUgMl,
        result.nomogramThresholdUgMl,
        result.nacIndicated,
        result.massiveIngestionEscalation,
        result.kingsCollegeTransplantMet,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
