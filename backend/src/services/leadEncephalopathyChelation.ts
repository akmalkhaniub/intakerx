import { query } from '../db';

export interface LeadEncephalopathyChelationInput {
  patientId: number;
  bloodLeadLevelMcgDl: number; // >= 70 peds or >= 100 adult = severe
  isPediatricPatient: boolean;
  encephalopathyOrPapilledemaPresent: boolean;
  edtaOrderedBeforeOrWithoutBal: boolean; // Mobilizes bone lead into CNS => fatal edema!
  peanutAllergyOrG6pdDeficiency: boolean; // BAL is in peanut oil & causes G6PD hemolysis
  lumbarPunctureOrdered: boolean; // Herniation risk in lead encephalopathy
}

export interface LeadEncephalopathyChelationResult {
  id?: number;
  patientId: number;
  dualBalEdtaMandated: boolean;
  edtaBeforeBalBlock: boolean;
  balPeanutG6pdAlert: boolean;
  lpHerniationBlock: boolean;
  leadDirectives: string[];
}

export class LeadEncephalopathyChelationService {
  public static evaluateLeadToxicity(
    input: LeadEncephalopathyChelationInput
  ): LeadEncephalopathyChelationResult {
    const directives: string[] = [];

    const severeThreshold = input.isPediatricPatient
      ? input.bloodLeadLevelMcgDl >= 70
      : input.bloodLeadLevelMcgDl >= 100;

    const dualBalEdtaMandated = input.encephalopathyOrPapilledemaPresent || severeThreshold;
    const edtaBeforeBalBlock = dualBalEdtaMandated && input.edtaOrderedBeforeOrWithoutBal;
    const balPeanutG6pdAlert = dualBalEdtaMandated && input.peanutAllergyOrG6pdDeficiency;
    const lpHerniationBlock = input.encephalopathyOrPapilledemaPresent && input.lumbarPunctureOrdered;

    if (dualBalEdtaMandated) {
      directives.push(
        `SEVERE LEAD TOXICITY / ENCEPHALOPATHY (BLL ${input.bloodLeadLevelMcgDl} mcg/dL): Mandate SEQUENTIAL DUAL CHELATION — administer IM Dimercaprol (BAL, 75 mg/m² q4h) FIRST, wait 4 HOURS, then initiate continuous IV CaNa2EDTA (1500 mg/m²/day) ONLY after confirming adequate urine output.`
      );
    } else if (input.bloodLeadLevelMcgDl >= 45) {
      directives.push(
        `Moderate Lead Toxicity (BLL ${input.bloodLeadLevelMcgDl} mcg/dL, non-encephalopathic): Initiate oral Succimer (DMSA 10 mg/kg q8h × 5d then q12h × 14d) and remove environmental lead source.`
      );
    } else {
      directives.push(
        `BLL ${input.bloodLeadLevelMcgDl} mcg/dL (< 45): Chelation not indicated — environmental abatement, iron/calcium nutritional support, and repeat BLL surveillance.`
      );
    }

    if (edtaBeforeBalBlock) {
      directives.push(
        'CEREBRAL EDEMA CHELATION SEQUENCE BLOCK: NEVER GIVE CaNa2EDTA BEFORE OR WITHOUT DIMERCAPROL (BAL)! Solo EDTA mobilizes bone lead into the bloodstream and drives it across the blood-brain barrier, causing fatal cerebral edema — give BAL 4 hours BEFORE EDTA.'
      );
    }

    if (balPeanutG6pdAlert) {
      directives.push(
        'BAL PEANUT-OIL / G6PD HEMOLYSIS ALERT: Dimercaprol (BAL) is suspended in PEANUT OIL (anaphylaxis hazard) and triggers severe hemolysis in G6PD deficiency — consult Medical Toxicology STAT for alternative chelation / antihistamine-epinephrine readiness.'
      );
    }

    if (lpHerniationBlock) {
      directives.push(
        'CEREBELLAR HERNIATION BLOCK: CANCEL LUMBAR PUNCTURE (LP) IN LEAD ENCEPHALOPATHY! Severe elevated ICP/cerebral edema makes LP acutely lethal.'
      );
    }

    return {
      patientId: input.patientId,
      dualBalEdtaMandated,
      edtaBeforeBalBlock,
      balPeanutG6pdAlert,
      lpHerniationBlock,
      leadDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: LeadEncephalopathyChelationInput
  ): Promise<LeadEncephalopathyChelationResult> {
    const result = this.evaluateLeadToxicity(input);

    const res = await query(
      `INSERT INTO lead_encephalopathy_logs (
        patient_id, blood_lead_mcg_dl, dual_bal_edta_mandated,
        edta_before_bal_block, lp_herniation_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.bloodLeadLevelMcgDl,
        result.dualBalEdtaMandated,
        result.edtaBeforeBalBlock,
        result.lpHerniationBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
