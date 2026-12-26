import { query } from '../db';

export interface TheophyllineExtripGuardInput {
  patientId: number;
  serumTheophyllineMgL: number; // Acute >100 or Chronic >60 (or >50 if >60y) => EXTRIP HD
  isChronicToxicity: boolean;
  patientAgeYears: number;
  seizuresOrLifeThreateningArrhythmiaOrShock: boolean;
  adenosineOrderedForSvt: boolean; // Fails: theophylline blocks adenosine A1 receptors!
  phenytoinOrderedForSeizures: boolean; // Ineffective & may worsen theophylline seizures
}

export interface TheophyllineExtripGuardResult {
  id?: number;
  patientId: number;
  extripHdMandated: boolean;
  mdacGiDialysisMandated: boolean;
  adenosineAntagonismBlock: boolean;
  phenytoinSeizureBlock: boolean;
  theophyllineDirectives: string[];
}

export class TheophyllineExtripGuardService {
  public static evaluateTheophylline(
    input: TheophyllineExtripGuardInput
  ): TheophyllineExtripGuardResult {
    const directives: string[] = [];

    const extripHdMandated =
      input.seizuresOrLifeThreateningArrhythmiaOrShock ||
      (!input.isChronicToxicity && input.serumTheophyllineMgL > 100) ||
      (input.isChronicToxicity &&
        (input.serumTheophyllineMgL > 60 || (input.serumTheophyllineMgL > 50 && input.patientAgeYears > 60)));

    const mdacGiDialysisMandated = input.serumTheophyllineMgL >= 30 || input.seizuresOrLifeThreateningArrhythmiaOrShock;
    const adenosineAntagonismBlock = input.adenosineOrderedForSvt;
    const phenytoinSeizureBlock = input.phenytoinOrderedForSeizures;

    if (extripHdMandated) {
      directives.push(
        `EXTRIP THEOPHYLLINE HEMODIALYSIS MANDATED (${input.isChronicToxicity ? 'Chronic' : 'Acute'} level ${input.serumTheophyllineMgL} mg/L): Activate Nephrology STAT for high-flux intermittent Hemodialysis (preferred over hemoperfusion/CRRT). Replete aggressive hypokalemia (beta-2 shift) and control SVT with cautious Esmolol or Diltiazem.`
      );
    } else {
      directives.push(
        `Theophylline ${input.serumTheophyllineMgL} mg/L: Below EXTRIP HD threshold — monitor continuous ECG, trend serial levels q2–4h (delayed peak with SR tablets), and replete K+/Mg2+.`
      );
    }

    if (mdacGiDialysisMandated) {
      directives.push(
        'MULTI-DOSE ACTIVATED CHARCOAL (MDAC) MANDATED: Administer 50 g initial activated charcoal then 25 g q2–4h ("gastrointestinal dialysis" doubles systemic theophylline clearance); pair with IV Ondansetron for intractable emesis.'
      );
    }

    if (adenosineAntagonismBlock) {
      directives.push(
        'ADENOSINE RECEPTOR ANTAGONISM BLOCK: CANCEL ADENOSINE FOR THEOPHYLLINE SVT! Theophylline is a direct competitive adenosine-receptor antagonist — Adenosine will FAIL completely; use Diltiazem or ultra-short-acting Esmolol (monitor bronchospasm).'
      );
    }

    if (phenytoinSeizureBlock) {
      directives.push(
        'INEFFECTIVE AED BLOCK: CANCEL PHENYTOIN / FOSPHENYTOIN! Phenytoin fails to terminate theophylline-induced status epilepticus and may exacerbate seizures — treat with high-dose IV Benzodiazepines + Phenobarbital or Propofol.'
      );
    }

    return {
      patientId: input.patientId,
      extripHdMandated,
      mdacGiDialysisMandated,
      adenosineAntagonismBlock,
      phenytoinSeizureBlock,
      theophyllineDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: TheophyllineExtripGuardInput
  ): Promise<TheophyllineExtripGuardResult> {
    const result = this.evaluateTheophylline(input);

    const res = await query(
      `INSERT INTO theophylline_extrip_logs (
        patient_id, serum_theophylline_mg_l, extrip_hd_mandated,
        adenosine_antagonism_block, phenytoin_seizure_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.serumTheophyllineMgL,
        result.extripHdMandated,
        result.adenosineAntagonismBlock,
        result.phenytoinSeizureBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
