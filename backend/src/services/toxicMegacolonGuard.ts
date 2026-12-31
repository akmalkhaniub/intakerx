import { query } from '../db';

export interface ToxicMegacolonGuardInput {
  patientId: number;
  transverseColonDiameterCm: number; // >= 6.0 cm = toxic megacolon
  systemicToxicityPresent: boolean; // fever >38, HR >120, WBC >10.5k, hypotension
  suspectedFulminantCdiff: boolean;
  ileusPresent: boolean;
  freeAirOrPeritonitisPresent: boolean;
  antimotilityOrOpioidOrdered: boolean; // Loperamide, Lomotil, opioids => perforation!
  fullColonoscopyOrBariumEnemaOrdered: boolean; // Rupture catastrophe!
}

export interface ToxicMegacolonGuardResult {
  id?: number;
  patientId: number;
  toxicMegacolonConfirmed: boolean;
  statSubtotalColectomyMandated: boolean;
  antimotilityOpioidBlock: boolean;
  colonoscopyBariumBlock: boolean;
  megacolonDirectives: string[];
}

export class ToxicMegacolonGuardService {
  public static evaluateMegacolon(input: ToxicMegacolonGuardInput): ToxicMegacolonGuardResult {
    const directives: string[] = [];

    const toxicMegacolonConfirmed = input.transverseColonDiameterCm >= 6.0 && input.systemicToxicityPresent;
    const statSubtotalColectomyMandated = input.freeAirOrPeritonitisPresent;
    const antimotilityOpioidBlock = toxicMegacolonConfirmed && input.antimotilityOrOpioidOrdered;
    const colonoscopyBariumBlock = toxicMegacolonConfirmed && input.fullColonoscopyOrBariumEnemaOrdered;

    if (toxicMegacolonConfirmed) {
      directives.push(
        `TOXIC MEGACOLON CONFIRMED (Colon ${input.transverseColonDiameterCm} cm >= 6.0 cm + Systemic Toxicity): Strict bowel rest (NPO), NG decompression, IV crystalloids + K+/Mg2+ repletion, serial abdominal X-rays q12h, and IMMEDIATE General Surgery co-management.`
      );
      if (input.suspectedFulminantCdiff) {
        directives.push(
          `FULMINANT C. DIFFICILE PROTOCOL: Administer Oral Vancomycin 500 mg q6h + IV Metronidazole 500 mg q8h${input.ileusPresent ? ' PLUS Vancomycin 500 mg retention enema q6h (ileus present!)' : ''}.`
        );
      } else {
        directives.push(
          'SEVERE IBD COLITIS PROTOCOL: Exclude C. difficile/CMV rapidly, then initiate IV Methylprednisolone 60 mg/day (or Hydrocortisone 100 mg q6–8h) with rescue Infliximab/Cyclosporine planning.'
        );
      }
    } else {
      directives.push(
        `Colon diameter ${input.transverseColonDiameterCm} cm without full toxic megacolon criteria; trend abdominal exams and stool PCR.`
      );
    }

    if (statSubtotalColectomyMandated) {
      directives.push(
        'STAT SUBTOTAL COLECTOMY MANDATED (Free Air / Peritonitis): Immediate OR laparotomy with subtotal colectomy and end ileostomy.'
      );
    }

    if (antimotilityOpioidBlock) {
      directives.push(
        'COLONIC PERFORATION BLOCK: STOP LOPERAMIDE / LOMOTIL / OPIOIDS / ANTICHOLINERGICS! Inhibiting peristalsis traps toxic luminal gas/fluid and precipitates fatal colonic rupture.'
      );
    }

    if (colonoscopyBariumBlock) {
      directives.push(
        'IATROGENIC RUPTURE BLOCK: CANCEL FULL COLONOSCOPY & BARIUM ENEMA! Air insufflation or barium enema in a paper-thin >= 6 cm toxic colon causes catastrophic perforation.'
      );
    }

    return {
      patientId: input.patientId,
      toxicMegacolonConfirmed,
      statSubtotalColectomyMandated,
      antimotilityOpioidBlock,
      colonoscopyBariumBlock,
      megacolonDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: ToxicMegacolonGuardInput
  ): Promise<ToxicMegacolonGuardResult> {
    const result = this.evaluateMegacolon(input);

    const res = await query(
      `INSERT INTO toxic_megacolon_logs (
        patient_id, colon_diameter_cm, toxic_megacolon_confirmed,
        antimotility_opioid_block, colonoscopy_barium_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.transverseColonDiameterCm,
        result.toxicMegacolonConfirmed,
        result.antimotilityOpioidBlock,
        result.colonoscopyBariumBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
