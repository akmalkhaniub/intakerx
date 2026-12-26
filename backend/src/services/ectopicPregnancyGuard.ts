import { query } from '../db';

export interface EctopicPregnancyGuardInput {
  patientId: number;
  betaHcgMiuMl: number; // > 5000 relative/high-failure MTX contraindication
  adnexalMassCm: number; // > 4.0 cm MTX contraindication
  hemodynamicInstabilityOrFreeFluidFast: boolean;
  fetalCardiacActivityPresent: boolean;
  hepaticOrRenalFailureOrImmunodeficiency: boolean;
  maternalRhNegative: boolean;
  methotrexateOrdered: boolean;
  orDelayedForFormalUsOrQuantHcg: boolean;
}

export interface EctopicPregnancyGuardResult {
  id?: number;
  patientId: number;
  statOrSurgeryMandated: boolean;
  mtxContraindicationBlock: boolean;
  orImagingDelayBlock: boolean;
  rhogamMandated: boolean;
  ectopicDirectives: string[];
}

export class EctopicPregnancyGuardService {
  public static evaluateEctopic(input: EctopicPregnancyGuardInput): EctopicPregnancyGuardResult {
    const directives: string[] = [];

    const statOrSurgeryMandated = input.hemodynamicInstabilityOrFreeFluidFast;
    const mtxContraindicated =
      input.hemodynamicInstabilityOrFreeFluidFast ||
      input.fetalCardiacActivityPresent ||
      input.betaHcgMiuMl > 5000 ||
      input.adnexalMassCm > 4.0 ||
      input.hepaticOrRenalFailureOrImmunodeficiency;

    const mtxContraindicationBlock = mtxContraindicated && input.methotrexateOrdered;
    const orImagingDelayBlock = statOrSurgeryMandated && input.orDelayedForFormalUsOrQuantHcg;
    const rhogamMandated = input.maternalRhNegative;

    if (statOrSurgeryMandated) {
      directives.push(
        'RUPTURED ECTOPIC PREGNANCY HEMORRHAGE EMERGENCY: Activate OB/GYN STAT for immediate OR laparoscopy/laparotomy, establish 2 large-bore IVs, initiate Type & Cross / balanced blood transfusion (1:1:1), and prepare for massive hemoperitoneum.'
      );
    } else if (!mtxContraindicated) {
      directives.push(
        `Stable unruptured ectopic (beta-hCG ${input.betaHcgMiuMl} mIU/mL, mass ${input.adnexalMassCm} cm): Eligible for single-dose IM Methotrexate 50 mg/m² with Day 4 & Day 7 beta-hCG follow-up (must drop >= 15%).`
      );
    } else {
      directives.push(
        `High-risk unruptured ectopic (beta-hCG ${input.betaHcgMiuMl}, mass ${input.adnexalMassCm} cm): Consult OB/GYN for laparoscopic salpingectomy/salpingostomy rather than medical therapy.`
      );
    }

    if (mtxContraindicationBlock) {
      directives.push(
        'METHOTREXATE RUPTURE CONTRAINDICATION BLOCK: CANCEL IM METHOTREXATE! Unstable hemodynamics, free fluid, fetal cardiac activity, beta-hCG > 5000, mass > 4.0 cm, or organ failure carry unacceptable risk of catastrophic tubal rupture — proceed to surgical management.'
      );
    }

    if (orImagingDelayBlock) {
      directives.push(
        'OR DELAY CATASTROPHE BLOCK: DO NOT DELAY OPERATING ROOM TRANSFER FOR FORMAL RADIOLOGY ULTRASOUND OR QUANTITATIVE BETA-HCG! Positive urine pregnancy + FAST free fluid + instability = immediate surgical abdomen.'
      );
    }

    if (rhogamMandated) {
      directives.push(
        'RH-NEGATIVE ALLOIMMUNIZATION GUARD: Administer Rho(D) Immune Globulin (RhoGAM 50–300 mcg IM) to prevent maternal anti-D alloimmunization.'
      );
    }

    return {
      patientId: input.patientId,
      statOrSurgeryMandated,
      mtxContraindicationBlock,
      orImagingDelayBlock,
      rhogamMandated,
      ectopicDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: EctopicPregnancyGuardInput
  ): Promise<EctopicPregnancyGuardResult> {
    const result = this.evaluateEctopic(input);

    const res = await query(
      `INSERT INTO ectopic_pregnancy_logs (
        patient_id, beta_hcg_miu_ml, stat_or_surgery_mandated,
        mtx_contraindication_block, rhogam_mandated, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.betaHcgMiuMl,
        result.statOrSurgeryMandated,
        result.mtxContraindicationBlock,
        result.rhogamMandated,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
