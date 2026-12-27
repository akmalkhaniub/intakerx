import { query } from '../db';

export interface SpontaneousBacterialPeritonitisInput {
  patientId: number;
  patientWeightKg: number;
  asciticPmnCount: number; // >= 250 cells/mm3 confirms SBP
  serumBilirubinMgDl: number; // >= 4.0 triggers Sort-trial Albumin
  serumCreatinineMgDl: number; // >= 1.0 triggers Albumin; >= 1.5 blocks NSBB
  serumBunMgDl: number; // >= 30 triggers Albumin
  systolicBpMmHg: number; // < 90 blocks NSBB
  serumSodiumMeqL: number; // < 130 blocks NSBB
  nsbbContinuedActive: boolean; // Propranolol / Nadolol / Carvedilol
  runyonCriteriaCount: number; // >= 2 (protein >1, glucose <50, LDH >ULN) => secondary perforation!
}

export interface SpontaneousBacterialPeritonitisResult {
  id?: number;
  patientId: number;
  sbpConfirmed: boolean;
  sortAlbuminIndicated: boolean;
  albuminDay1Grams: number; // 1.5 g/kg
  albuminDay3Grams: number; // 1.0 g/kg
  nsbbHrsBlock: boolean;
  secondaryPeritonitisAlert: boolean;
  sbpDirectives: string[];
}

export class SpontaneousBacterialPeritonitisService {
  public static evaluateSbp(
    input: SpontaneousBacterialPeritonitisInput
  ): SpontaneousBacterialPeritonitisResult {
    const directives: string[] = [];

    const sbpConfirmed = input.asciticPmnCount >= 250;
    const sortAlbuminIndicated =
      sbpConfirmed &&
      (input.serumBilirubinMgDl >= 4.0 || input.serumCreatinineMgDl >= 1.0 || input.serumBunMgDl >= 30);

    const albuminDay1Grams = sortAlbuminIndicated ? Math.round(1.5 * input.patientWeightKg) : 0;
    const albuminDay3Grams = sortAlbuminIndicated ? Math.round(1.0 * input.patientWeightKg) : 0;

    const nsbbHrsBlock =
      sbpConfirmed &&
      input.nsbbContinuedActive &&
      (input.systolicBpMmHg < 90 || input.serumCreatinineMgDl >= 1.5 || input.serumSodiumMeqL < 130);

    const secondaryPeritonitisAlert = sbpConfirmed && input.runyonCriteriaCount >= 2;

    if (sbpConfirmed) {
      directives.push(
        `SPONTANEOUS BACTERIAL PERITONITIS CONFIRMED (Ascitic PMN ${input.asciticPmnCount} >= 250/mm³): Administer STAT IV Ceftriaxone 2 g q24h or Cefotaxime 2 g q8h (escalate to Piperacillin-Tazobactam / Meropenem if nosocomial/ICU).`
      );
      if (sortAlbuminIndicated) {
        directives.push(
          `SORT-TRIAL IV ALBUMIN MANDATED (Bil ${input.serumBilirubinMgDl}, Cr ${input.serumCreatinineMgDl}, BUN ${input.serumBunMgDl}): Infuse IV 25% Albumin ${albuminDay1Grams} g (1.5 g/kg) on Day 1 + ${albuminDay3Grams} g (1.0 g/kg) on Day 3 — cuts HRS-AKI and mortality in half.`
        );
      }
    } else {
      directives.push(
        `Ascitic PMN ${input.asciticPmnCount} (< 250/mm³): SBP not confirmed — monitor ascitic fluid culture for bacterascites.`
      );
    }

    if (nsbbHrsBlock) {
      directives.push(
        `NSBB WINDOW-HYPOTHESIS HRS BLOCK (SBP ${input.systolicBpMmHg}, Cr ${input.serumCreatinineMgDl}, Na ${input.serumSodiumMeqL}): HOLD PROPRANOLOL / NADOLOL / CARVEDILOL IMMEDIATELY! Continuing non-selective beta-blockers during acute SBP with hypotension/AKI/hyponatremia precipitates fatal Hepatorenal Syndrome.`
      );
    }

    if (secondaryPeritonitisAlert) {
      directives.push(
        `SECONDARY BACTERIAL PERITONITIS (PERFORATION) ALERT (${input.runyonCriteriaCount} >= 2 Runyon Criteria): Suspect bowel perforation or intra-abdominal abscess — add anaerobic coverage (Metronidazole) and obtain STAT CT Abdomen + General Surgery consult.`
      );
    }

    return {
      patientId: input.patientId,
      sbpConfirmed,
      sortAlbuminIndicated,
      albuminDay1Grams,
      albuminDay3Grams,
      nsbbHrsBlock,
      secondaryPeritonitisAlert,
      sbpDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: SpontaneousBacterialPeritonitisInput
  ): Promise<SpontaneousBacterialPeritonitisResult> {
    const result = this.evaluateSbp(input);

    const res = await query(
      `INSERT INTO sbp_albumin_logs (
        patient_id, ascitic_pmn_count, albumin_day1_grams,
        nsbb_hrs_block, secondary_peritonitis_alert, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.asciticPmnCount,
        result.albuminDay1Grams,
        result.nsbbHrsBlock,
        result.secondaryPeritonitisAlert,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
