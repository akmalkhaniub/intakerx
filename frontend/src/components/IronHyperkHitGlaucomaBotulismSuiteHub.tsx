import React, { useState } from 'react';

// ============================================================================
// PHASE 176: IRON-OVERDOSE-DEFEROXAMINE SUB-HUB
// ============================================================================
export const IronOverdoseDeferoxamineHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(20);
  const [totalSaltIngestedMg, setSaltMg] = useState<number>(6500);
  const [saltType, setSaltType] = useState<
    'FERROUS_SULFATE_20PCT' | 'FERROUS_GLUCONATE_12PCT' | 'FERROUS_FUMARATE_33PCT' | 'ELEMENTAL_DIRECT'
  >('FERROUS_SULFATE_20PCT');
  const [peakSerumIronMcgDl, setPeakIron] = useState<number>(560);
  const [deferoxamineInfusionHours, setInfusionHrs] = useState<number>(26);
  const [metabolicAcidosisOrShock, setAcidosis] = useState<boolean>(true);
  const [lethargyOrComaOrPersistentGi, setLethargy] = useState<boolean>(true);
  const [radiopaquePillsOnKub, setKubPills] = useState<boolean>(true);
  const [activatedCharcoalOrdered, setCharcoal] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/iron-deferoxamine/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          totalSaltIngestedMg,
          saltType,
          peakSerumIronMcgDl,
          metabolicAcidosisOrShock,
          lethargyOrComaOrPersistentGi,
          radiopaquePillsOnKub,
          deferoxamineInfusionHours,
          activatedCharcoalOrdered
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#f97316', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧲</span> Phase 176: IRON-OVERDOSE-DEFEROXAMINE (Elemental Fe &amp; Charcoal Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SALT INGESTED (mg)</label>
              <input type="number" value={totalSaltIngestedMg} onChange={e => setSaltMg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>IRON SALT TYPE</label>
              <select value={saltType} onChange={e => setSaltType(e.target.value as any)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="FERROUS_SULFATE_20PCT">Ferrous Sulfate (20%)</option>
                <option value="FERROUS_GLUCONATE_12PCT">Ferrous Gluconate (12%)</option>
                <option value="FERROUS_FUMARATE_33PCT">Ferrous Fumarate (33%)</option>
                <option value="ELEMENTAL_DIRECT">Elemental Direct (100%)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PEAK SERUM Fe (mcg/dL)</label>
              <input type="number" value={peakSerumIronMcgDl} onChange={e => setPeakIron(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DEFEROXAMINE HRS</label>
              <input type="number" value={deferoxamineInfusionHours} onChange={e => setInfusionHrs(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={metabolicAcidosisOrShock} onChange={e => setAcidosis(e.target.checked)} />
              Metabolic Acidosis / Shock
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={lethargyOrComaOrPersistentGi} onChange={e => setLethargy(e.target.checked)} />
              Lethargy / Coma / Persistent GI
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={radiopaquePillsOnKub} onChange={e => setKubPills(e.target.checked)} />
              Radiopaque Pills on KUB (WBI)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={activatedCharcoalOrdered} onChange={e => setCharcoal(e.target.checked)} />
              Activated Charcoal Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Iron Toxicity...' : 'Run Iron Overdose & Deferoxamine Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#f97316' }}>Elemental: {result.elementalIronMgKg} mg/kg ({result.toxicityTier})</span>
                <span style={{ color: '#38bdf8' }}>Deferoxamine: {result.deferoxamineRateMgHr} mg/hr</span>
              </div>
              {result.ironDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('ARDS') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enter salt ingestion, peak 4–6h iron, and KUB findings to compute elemental mg/kg and chelation guardrails.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 177: HYPERKALEMIA-CARDIOPROTECTION SUB-HUB
// ============================================================================
export const HyperkalemiaCardioprotectionHub: React.FC = () => {
  const [serumPotassiumMeqL, setPotassium] = useState<number>(7.4);
  const [ecgStage, setEcgStage] = useState<
    'NONE' | 'PEAKED_T' | 'PR_PROLONGATION_FLATTENED_P' | 'WIDENED_QRS' | 'SINE_WAVE_OR_ARREST'
  >('WIDENED_QRS');
  const [baselineGlucoseMgDl, setGlucose] = useState<number>(112);
  const [egfrMlMin, setEgfr] = useState<number>(14);
  const [centralLineAvailable, setCentralLine] = useState<boolean>(false);
  const [calciumChlorideOrdered, setCacl2] = useState<boolean>(true);
  const [kayexalateOrdered, setKayexalate] = useState<boolean>(true);
  const [anuricOrEsrd, setAnuric] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hyperkalemia-cardioprotection/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          serumPotassiumMeqL,
          ecgStage,
          centralLineAvailable,
          calciumChlorideOrdered,
          baselineGlucoseMgDl,
          egfrMlMin,
          kayexalateOrdered,
          anuricOrEsrd
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>⚡</span> Phase 177: HYPERKALEMIA-CARDIOPROTECTION (Calcium, Renal Insulin &amp; Kayexalate Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM K+ (mEq/L)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setPotassium(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ECG STAGE</label>
              <select value={ecgStage} onChange={e => setEcgStage(e.target.value as any)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="NONE">Normal ECG</option>
                <option value="PEAKED_T">Peaked T Waves</option>
                <option value="PR_PROLONGATION_FLATTENED_P">PR Prolong / Flat P</option>
                <option value="WIDENED_QRS">Widened QRS</option>
                <option value="SINE_WAVE_OR_ARREST">Sine Wave / Arrest</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GLUCOSE (mg/dL)</label>
              <input type="number" value={baselineGlucoseMgDl} onChange={e => setGlucose(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>eGFR (mL/min)</label>
              <input type="number" value={egfrMlMin} onChange={e => setEgfr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={centralLineAvailable} onChange={e => setCentralLine(e.target.checked)} />
              Central Venous Line Available
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={calciumChlorideOrdered} onChange={e => setCacl2(e.target.checked)} />
              Calcium Chloride Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={kayexalateOrdered} onChange={e => setKayexalate(e.target.checked)} />
              Kayexalate (SPS) Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={anuricOrEsrd} onChange={e => setAnuric(e.target.checked)} />
              Anuric / ESRD
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Hyperkalemia...' : 'Run Hyperkalemia Cardioprotection Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>Insulin: {result.recommendedInsulinUnits} U + D50 {result.recommendedDextroseGrams} g</span>
                <span style={{ color: '#38bdf8' }}>Dialysis: {result.emergentDialysisIndicated ? 'STAT HD' : 'No'}</span>
              </div>
              {result.hyperkalemiaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #38bdf8' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate serum K+, ECG progression, vascular access, and renal function for safe membrane stabilization &amp; shift.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 178: HIT-FOUR-TS-ANTICOAG SUB-HUB
// ============================================================================
export const HitFourTsAnticoagHub: React.FC = () => {
  const [thrombocytopeniaPts, setThrombo] = useState<0 | 1 | 2>(2);
  const [timingPts, setTiming] = useState<0 | 1 | 2>(2);
  const [thrombosisPts, setClot] = useState<0 | 1 | 2>(2);
  const [otherCausesPts, setOther] = useState<0 | 1 | 2>(1);
  const [currentPlateletsK, setPlt] = useState<number>(48);
  const [creatinineClearanceMlMin, setCrcl] = useState<number>(22);
  const [severeHepaticFailure, setHepatic] = useState<boolean>(false);
  const [warfarinOrderedOrActive, setWarfarin] = useState<boolean>(true);
  const [plateletTransfusionOrdered, setPltTx] = useState<boolean>(true);
  const [activeLifeThreateningBleed, setBleed] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hit-four-ts/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          thrombocytopeniaPts,
          timingPts,
          thrombosisPts,
          otherCausesPts,
          currentPlateletsK,
          creatinineClearanceMlMin,
          severeHepaticFailure,
          warfarinOrderedOrActive,
          plateletTransfusionOrdered,
          activeLifeThreateningBleed
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#a855f7', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🩸</span> Phase 178: HIT-FOUR-TS-ANTICOAG (4Ts Score &amp; Warfarin Gangrene Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>THROMBOCYTOPENIA (0-2)</label>
              <input type="number" min={0} max={2} value={thrombocytopeniaPts} onChange={e => setThrombo(Number(e.target.value) as 0 | 1 | 2)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TIMING (0-2)</label>
              <input type="number" min={0} max={2} value={timingPts} onChange={e => setTiming(Number(e.target.value) as 0 | 1 | 2)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>THROMBOSIS (0-2)</label>
              <input type="number" min={0} max={2} value={thrombosisPts} onChange={e => setClot(Number(e.target.value) as 0 | 1 | 2)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>OTHER CAUSES (0-2)</label>
              <input type="number" min={0} max={2} value={otherCausesPts} onChange={e => setOther(Number(e.target.value) as 0 | 1 | 2)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PLATELETS (k/µL)</label>
              <input type="number" value={currentPlateletsK} onChange={e => setPlt(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CrCl (mL/min)</label>
              <input type="number" value={creatinineClearanceMlMin} onChange={e => setCrcl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeHepaticFailure} onChange={e => setHepatic(e.target.checked)} />
              Severe Hepatic Failure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={warfarinOrderedOrActive} onChange={e => setWarfarin(e.target.checked)} />
              Warfarin Ordered / Active
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={plateletTransfusionOrdered} onChange={e => setPltTx(e.target.checked)} />
              Platelet Transfusion Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeLifeThreateningBleed} onChange={e => setBleed(e.target.checked)} />
              Life-Threatening Hemorrhage
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#a855f7', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating HIT 4Ts...' : 'Run HIT 4Ts & Non-Heparin Anticoagulation Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#a855f7' }}>4Ts: {result.fourTsScore}/8 ({result.hitProbabilityTier})</span>
                <span style={{ color: result.warfarinGangreneBlock ? '#ef4444' : '#22c55e' }}>
                  Warfarin Block: {result.warfarinGangreneBlock ? 'ACTIVE' : 'Clear'}
                </span>
              </div>
              {result.hitDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #a855f7' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Compute 4Ts score, select organ-safe DTI/Xa inhibitor, and block premature Warfarin or platelet transfusions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 179: ANGLE-CLOSURE-GLAUCOMA-IOP SUB-HUB
// ============================================================================
export const AngleClosureGlaucomaIopHub: React.FC = () => {
  const [iopMmHg, setIop] = useState<number>(62);
  const [patientWeightKg, setWeight] = useState<number>(70);
  const [midDilatedFixedPupilAndCornealEdema, setPupil] = useState<boolean>(true);
  const [severeOcularPainWithNauseaVomiting, setPain] = useState<boolean>(true);
  const [sulfaAnaphylaxisOrSickleCell, setSulfa] = useState<boolean>(true);
  const [mydriaticDropsOrdered, setMydriatic] = useState<boolean>(true);
  const [pilocarpineOrderedNow, setPilocarpine] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/angle-closure-glaucoma/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          iopMmHg,
          patientWeightKg,
          midDilatedFixedPupilAndCornealEdema,
          severeOcularPainWithNauseaVomiting,
          sulfaAnaphylaxisOrSickleCell,
          mydriaticDropsOrdered,
          pilocarpineOrderedNow
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#06b6d4', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>👁️</span> Phase 179: ANGLE-CLOSURE-GLAUCOMA-IOP (Mannitol Rescue &amp; Mydriatic Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TONOMETRY IOP (mmHg)</label>
              <input type="number" value={iopMmHg} onChange={e => setIop(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={midDilatedFixedPupilAndCornealEdema} onChange={e => setPupil(e.target.checked)} />
              Mid-Dilated Fixed Pupil &amp; Corneal Edema
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeOcularPainWithNauseaVomiting} onChange={e => setPain(e.target.checked)} />
              Severe Ocular Pain + Nausea/Vomiting
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={sulfaAnaphylaxisOrSickleCell} onChange={e => setSulfa(e.target.checked)} />
              Sulfa Anaphylaxis / Sickle Cell
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={mydriaticDropsOrdered} onChange={e => setMydriatic(e.target.checked)} />
              Mydriatic Drops Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={pilocarpineOrderedNow} onChange={e => setPilocarpine(e.target.checked)} />
              Pilocarpine Ordered Now
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#06b6d4', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating IOP Crisis...' : 'Run Acute Angle-Closure IOP Rescue Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#06b6d4' }}>Emergent LPI: {result.emergentLpiMandated ? 'MANDATED' : 'Routine'}</span>
                <span style={{ color: '#fde047' }}>Mannitol: {result.mannitolDoseGrams} g IV</span>
              </div>
              {result.glaucomaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #06b6d4' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enter IOP, exam findings, and medications to orchestrate aqueous suppression, mannitol, and LPI guardrails.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 180: BOTULISM-ANTITOXIN-GUARD SUB-HUB
// ============================================================================
export const BotulismAntitoxinGuardHub: React.FC = () => {
  const [patientAgeMonths, setAgeMonths] = useState<number>(5);
  const [forcedVitalCapacityMlKg, setFvc] = useState<number>(14);
  const [negativeInspiratoryForceCmH2o, setNif] = useState<number>(-22);
  const [symmetricDescendingBulbarPalsy, setBulbar] = useState<boolean>(true);
  const [afebrileWithIntactSensorium, setAfebrile] = useState<boolean>(true);
  const [aminoglycosideOrMagnesiumOrdered, setAmino] = useState<boolean>(true);
  const [systemicAntibioticsOrderedInInfant, setInfantAbx] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/botulism-antitoxin/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientAgeMonths,
          symmetricDescendingBulbarPalsy,
          afebrileWithIntactSensorium,
          forcedVitalCapacityMlKg,
          negativeInspiratoryForceCmH2o,
          aminoglycosideOrMagnesiumOrdered,
          systemicAntibioticsOrderedInInfant
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#22c55e', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧬</span> Phase 180: BOTULISM-ANTITOXIN-GUARD (BabyBIG / BAT &amp; Aminoglycoside Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AGE (months)</label>
              <input type="number" value={patientAgeMonths} onChange={e => setAgeMonths(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>FVC (mL/kg)</label>
              <input type="number" value={forcedVitalCapacityMlKg} onChange={e => setFvc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>NIF (cmH2O)</label>
              <input type="number" value={negativeInspiratoryForceCmH2o} onChange={e => setNif(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={symmetricDescendingBulbarPalsy} onChange={e => setBulbar(e.target.checked)} />
              Symmetric Descending Bulbar Palsy (4 Ds)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={afebrileWithIntactSensorium} onChange={e => setAfebrile(e.target.checked)} />
              Afebrile with Intact Sensorium
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={aminoglycosideOrMagnesiumOrdered} onChange={e => setAmino(e.target.checked)} />
              Aminoglycoside / IV Mg2+ Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={systemicAntibioticsOrderedInInfant} onChange={e => setInfantAbx(e.target.checked)} />
              Systemic Antibiotics in Infant
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#22c55e', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Botulism...' : 'Run Botulism Antitoxin & Airway Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#22c55e' }}>{result.isInfantCase ? 'Infant: BabyBIG' : 'Adult/Child: CDC BAT'}</span>
                <span style={{ color: result.airwayIntubationAlert ? '#ef4444' : '#38bdf8' }}>
                  Airway: {result.airwayIntubationAlert ? 'INTUBATION ALERT' : 'Monitor FVC/NIF'}
                </span>
              </div>
              {result.botulismDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('HAZARD') || d.includes('FAILURE') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('HAZARD') ? '3px solid #ef4444' : '3px solid #22c55e' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate descending bulbar palsy, FVC/NIF mechanics, and contraindicated neuromuscular blockers.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 21 HUB (PHASES 176–180)
// ============================================================================
export const IronHyperkHitGlaucomaBotulismSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'iron' | 'hyperk' | 'hit' | 'glaucoma' | 'botulism'>('iron');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          🩸 Suite 21: Iron Overdose, Hyperkalemia, HIT 4Ts, Angle-Closure Glaucoma &amp; Botulism (Phases 176–180)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          High-acuity clinical decision guardrails for elemental iron chelation, hyperkalemic cardioprotection, HIT non-heparin anticoagulation, IOP crisis rescue, and empiric botulinum antitoxin.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'iron', label: '🧲 P176: Iron Deferoxamine' },
            { id: 'hyperk', label: '⚡ P177: Hyperkalemia Guard' },
            { id: 'hit', label: '🩸 P178: HIT 4Ts Anticoag' },
            { id: 'glaucoma', label: '👁️ P179: Angle-Closure IOP' },
            { id: 'botulism', label: '🧬 P180: Botulism BAT' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #f97316' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#7c2d12' : '#1e293b',
                color: '#f8fafc',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeSubTab === 'iron' && <IronOverdoseDeferoxamineHub />}
      {activeSubTab === 'hyperk' && <HyperkalemiaCardioprotectionHub />}
      {activeSubTab === 'hit' && <HitFourTsAnticoagHub />}
      {activeSubTab === 'glaucoma' && <AngleClosureGlaucomaIopHub />}
      {activeSubTab === 'botulism' && <BotulismAntitoxinGuardHub />}
    </div>
  );
};
