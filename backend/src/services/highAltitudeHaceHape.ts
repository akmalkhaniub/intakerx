import { query } from '../db';

export interface HighAltitudeHaceHapeInput {
  patientId: number;
  altitudeMeters: number; // >= 2500 m risk zone
  truncalAtaxiaOrEncephalopathy: boolean; // HACE
  dyspneaAtRestOrPinkFrothySputumOrCrackles: boolean; // HAPE
  furosemideDiureticOrderedForHape: boolean; // Causes shock in volume-depleted HAPE!
  continuedAscentOrStayingAtAltitudePlanned: boolean;
}

export interface HighAltitudeHaceHapeResult {
  id?: number;
  patientId: number;
  haceConfirmed: boolean;
  hapeConfirmed: boolean;
  immediateDescentMandated: boolean;
  hapeFurosemideBlock: boolean;
  continuedAscentBlock: boolean;
  altitudeDirectives: string[];
}

export class HighAltitudeHaceHapeService {
  public static evaluateAltitudeIllness(
    input: HighAltitudeHaceHapeInput
  ): HighAltitudeHaceHapeResult {
    const directives: string[] = [];

    const atAltitude = input.altitudeMeters >= 2500;
    const haceConfirmed = atAltitude && input.truncalAtaxiaOrEncephalopathy;
    const hapeConfirmed = atAltitude && input.dyspneaAtRestOrPinkFrothySputumOrCrackles;
    const immediateDescentMandated = haceConfirmed || hapeConfirmed;
    const hapeFurosemideBlock = hapeConfirmed && input.furosemideDiureticOrderedForHape;
    const continuedAscentBlock = immediateDescentMandated && input.continuedAscentOrStayingAtAltitudePlanned;

    if (immediateDescentMandated) {
      directives.push(
        `LIFE-THREATENING HIGH-ALTITUDE EMERGENCY (${input.altitudeMeters} m — ${haceConfirmed ? 'HACE' : ''}${haceConfirmed && hapeConfirmed ? ' + ' : ''}${hapeConfirmed ? 'HAPE' : ''}): MANDATE IMMEDIATE DESCENT (>= 300–1,000 m) + Supplemental Oxygen targeting SpO2 >= 90% (or portable hyperbaric Gamow bag if descent is weather-blocked).`
      );
      if (haceConfirmed) {
        directives.push(
          'HACE PROTOCOL: Administer STAT Dexamethasone 8 mg IV/IM/PO followed by 4 mg q6h to reduce vasogenic cerebral edema.'
        );
      }
      if (hapeConfirmed) {
        directives.push(
          'HAPE PROTOCOL: Administer Nifedipine 30 mg extended-release PO q12h (pulmonary vasodilator lowers hypoxic pulmonary artery pressure); avoid strenuous exertion during descent.'
        );
      }
    } else {
      directives.push(
        `Altitude ${input.altitudeMeters} m without HACE/HAPE red flags: If Acute Mountain Sickness (AMS) headache present, halt ascent and consider Acetazolamide 125–250 mg PO BID.`
      );
    }

    if (hapeFurosemideBlock) {
      directives.push(
        'HAPE DIURETIC-SHOCK BLOCK: CANCEL FUROSEMIDE / LOOP DIURETICS! HAPE is caused by hypoxic pulmonary vasoconstriction (NOT fluid overload) — diuretics worsen severe high-altitude dehydration and precipitate hypovolemic shock.'
      );
    }

    if (continuedAscentBlock) {
      directives.push(
        'FATAL ASCENT BLOCK: NEVER ASCEND OR SLEEP AT THE SAME ALTITUDE WITH HACE OR HAPE! Even a single night without descent frequently progresses to fatal cerebral herniation or hypoxic arrest.'
      );
    }

    return {
      patientId: input.patientId,
      haceConfirmed,
      hapeConfirmed,
      immediateDescentMandated,
      hapeFurosemideBlock,
      continuedAscentBlock,
      altitudeDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: HighAltitudeHaceHapeInput
  ): Promise<HighAltitudeHaceHapeResult> {
    const result = this.evaluateAltitudeIllness(input);

    const res = await query(
      `INSERT INTO high_altitude_logs (
        patient_id, altitude_meters, immediate_descent_mandated,
        hape_furosemide_block, continued_ascent_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.altitudeMeters,
        result.immediateDescentMandated,
        result.hapeFurosemideBlock,
        result.continuedAscentBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
