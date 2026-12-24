import { query } from '../db';

export interface BoerhaaveEsophagealPerfInput {
  patientId: number;
  forcefulVomitingWithRetrosternalPain: boolean;
  subcutaneousEmphysemaOrPneumomediastinum: boolean;
  leftPleuralEffusionOrHighPleuralAmylase: boolean;
  hoursSinceOnset: number; // < 24h primary surgical repair window
  bariumSwallowOrderedFirst: boolean; // Causes permanent severe chemical mediastinitis
  blindNgTubeInsertionOrdered: boolean; // Risk of perforating into mediastinum
}

export interface BoerhaaveEsophagealPerfResult {
  id?: number;
  patientId: number;
  boerhaaveSuspected: boolean;
  withinPrimaryRepair24hWindow: boolean;
  waterSolubleCtEsophagramMandated: boolean;
  bariumMediastinitisBlock: boolean;
  blindNgTubeBlock: boolean;
  boerhaaveDirectives: string[];
}

export class BoerhaaveEsophagealPerfService {
  public static evaluateBoerhaave(input: BoerhaaveEsophagealPerfInput): BoerhaaveEsophagealPerfResult {
    const directives: string[] = [];

    const boerhaaveSuspected =
      input.subcutaneousEmphysemaOrPneumomediastinum ||
      (input.forcefulVomitingWithRetrosternalPain && input.leftPleuralEffusionOrHighPleuralAmylase);

    const withinPrimaryRepair24hWindow = input.hoursSinceOnset <= 24;
    const waterSolubleCtEsophagramMandated = boerhaaveSuspected;
    const bariumMediastinitisBlock = boerhaaveSuspected && input.bariumSwallowOrderedFirst;
    const blindNgTubeBlock = boerhaaveSuspected && input.blindNgTubeInsertionOrdered;

    if (boerhaaveSuspected) {
      directives.push(
        `EMERGENT BOERHAAVE SYNDROME PROTOCOL (${input.hoursSinceOnset}h post-onset — ${withinPrimaryRepair24hWindow ? 'WITHIN <24h PRIMARY REPAIR WINDOW' : '>24h DELAYED HIGH-MORTALITY WINDOW'}): Keep strict NPO, administer broad-spectrum IV Piperacillin-Tazobactam (or Meropenem) + IV Fluconazole + IV PPI, obtain STAT CT Esophagram with WATER-SOLUBLE contrast (Gastrografin), and activate Cardiothoracic Surgery STAT.`
      );
    } else {
      directives.push(
        'Boerhaave triad/pneumomediastinum not met; evaluate ACS, aortic dissection, and Mallory-Weiss tear.'
      );
    }

    if (bariumMediastinitisBlock) {
      directives.push(
        'CHEMICAL MEDIASTINITIS BLOCK: CANCEL BARIUM SWALLOW! Extravasated barium causes severe, irreversible granulomatous mediastinitis — ALWAYS use water-soluble contrast (Gastrografin / Omnipaque) as the initial diagnostic study.'
      );
    }

    if (blindNgTubeBlock) {
      directives.push(
        'MEDIASTINAL PERFORATION BLOCK: CANCEL BLIND NASOGASTRIC (NG) TUBE INSERTION! Blind passage risks pushing the tube directly through the esophageal tear into the mediastinum or pleural cavity — decompress only under endoscopic or fluoroscopic guidance.'
      );
    }

    return {
      patientId: input.patientId,
      boerhaaveSuspected,
      withinPrimaryRepair24hWindow,
      waterSolubleCtEsophagramMandated,
      bariumMediastinitisBlock,
      blindNgTubeBlock,
      boerhaaveDirectives: directives
    };
  }

  public static async recordEvaluation(
    input: BoerhaaveEsophagealPerfInput
  ): Promise<BoerhaaveEsophagealPerfResult> {
    const result = this.evaluateBoerhaave(input);

    const res = await query(
      `INSERT INTO boerhaave_perforation_logs (
        patient_id, hours_since_onset, boerhaave_suspected,
        barium_mediastinitis_block, blind_ng_tube_block, eval_output
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id`,
      [
        input.patientId,
        input.hoursSinceOnset,
        result.boerhaaveSuspected,
        result.bariumMediastinitisBlock,
        result.blindNgTubeBlock,
        JSON.stringify(result)
      ]
    );

    result.id = res.rows[0].id;
    return result;
  }
}
