import React, { useState } from 'react';

// ============================================================================
// PHASE 196: CAUDA-EQUINA-DECOMPRESSION SUB-HUB
// ============================================================================
export const CaudaEquinaDecompressionHub: React.FC = () => {
  const [postVoidResidualMl, setPvr] = useState<number>(620);
  const [saddleAnesthesiaOrPerinealNumbness, setSaddle] = useState<boolean>(true);
  const [bilateralSciaticaOrMotorWeakness, setSciatica] = useState<boolean>(true);
  const [urinaryOrBowelIncontinence, setIncont] = useState<boolean>(true);
  const [normalRectalToneDocumented, setRectalTone] = useState<boolean>(true);
  const [outpatientMriOrDischargeOrdered, setOutptMri] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/cauda-equina/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          saddleAnesthesiaOrPerinealNumbness,
          bilateralSciaticaOrMotorWeakness,
          postVoidResidualMl,
          urinaryOrBowelIncontinence,
          normalRectalToneDocumented,
          outpatientMriOrDischargeOrdered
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
        <span>🦴</span> Phase 196: CAUDA-EQUINA-DECOMPRESSION (STAT MRI &amp; Outpatient Delay Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>POST-VOID RESIDUAL BLADDER SCAN (mL)</label>
            <input type="number" value={postVoidResidualMl} onChange={e => setPvr(Number(e.target.value))} style={{ width: '180px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={saddleAnesthesiaOrPerinealNumbness} onChange={e => setSaddle(e.target.checked)} />
              Saddle / Perineal Anesthesia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={bilateralSciaticaOrMotorWeakness} onChange={e => setSciatica(e.target.checked)} />
              Bilateral Sciatica / Motor Weakness
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={urinaryOrBowelIncontinence} onChange={e => setIncont(e.target.checked)} />
              Urinary / Bowel Incontinence
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={normalRectalToneDocumented} onChange={e => setRectalTone(e.target.checked)} />
              Normal Rectal Tone Documented
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={outpatientMriOrDischargeOrdered} onChange={e => setOutptMri(e.target.checked)} />
              Outpatient MRI / Discharge Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Cauda Equina...' : 'Run Cauda Equina Decompression Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>{result.cesClassification}</span>
                <span style={{ color: '#38bdf8' }}>STAT MRI: {result.emergentMriAndSpineMandated ? 'MANDATED' : 'No'}</span>
              </div>
              {result.cesDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Assess PVR, saddle anesthesia, normal-rectal-tone trap, and block outpatient MRI delays.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 197: BOERHAAVE-ESOPHAGEAL-PERF SUB-HUB
// ============================================================================
export const BoerhaaveEsophagealPerfHub: React.FC = () => {
  const [hoursSinceOnset, setHours] = useState<number>(8);
  const [forcefulVomitingWithRetrosternalPain, setVomit] = useState<boolean>(true);
  const [subcutaneousEmphysemaOrPneumomediastinum, setSubqAir] = useState<boolean>(true);
  const [leftPleuralEffusionOrHighPleuralAmylase, setEffusion] = useState<boolean>(true);
  const [bariumSwallowOrderedFirst, setBarium] = useState<boolean>(true);
  const [blindNgTubeInsertionOrdered, setBlindNg] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/boerhaave-perforation/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          forcefulVomitingWithRetrosternalPain,
          subcutaneousEmphysemaOrPneumomediastinum,
          leftPleuralEffusionOrHighPleuralAmylase,
          hoursSinceOnset,
          bariumSwallowOrderedFirst,
          blindNgTubeInsertionOrdered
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
        <span>🫁</span> Phase 197: BOERHAAVE-ESOPHAGEAL-PERF (Barium &amp; Blind NG Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>HOURS SINCE ONSET</label>
            <input type="number" value={hoursSinceOnset} onChange={e => setHours(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={forcefulVomitingWithRetrosternalPain} onChange={e => setVomit(e.target.checked)} />
              Forceful Retching + Retrosternal Pain
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={subcutaneousEmphysemaOrPneumomediastinum} onChange={e => setSubqAir(e.target.checked)} />
              SubQ Emphysema / Pneumomediastinum
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={leftPleuralEffusionOrHighPleuralAmylase} onChange={e => setEffusion(e.target.checked)} />
              Left Pleural Effusion / High Amylase
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={bariumSwallowOrderedFirst} onChange={e => setBarium(e.target.checked)} />
              Barium Swallow Ordered First
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={blindNgTubeInsertionOrdered} onChange={e => setBlindNg(e.target.checked)} />
              Blind NG Tube Insertion Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Boerhaave...' : 'Run Boerhaave Perforation Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#f97316' }}>Window: {result.withinPrimaryRepair24hWindow ? '< 24h Primary Repair' : '> 24h Delayed'}</span>
                <span style={{ color: result.bariumMediastinitisBlock || result.blindNgTubeBlock ? '#ef4444' : '#22c55e' }}>
                  Hazard Block: {result.bariumMediastinitisBlock || result.blindNgTubeBlock ? 'ACTIVE' : 'Clear'}
                </span>
              </div>
              {result.boerhaaveDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate Mackler triad, water-soluble CT esophagram, and block barium swallow / blind NG tubes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 198: METFORMIN-MALA-EXTRIP SUB-HUB
// ============================================================================
export const MetforminMalaExtripHub: React.FC = () => {
  const [serumLactateMmolL, setLactate] = useState<number>(23.4);
  const [arterialPh, setPh] = useState<number>(6.92);
  const [akiOrEgfrUnder30, setAki] = useState<boolean>(true);
  const [shockOrStandardTherapyFailure, setShock] = useState<boolean>(false);
  const [metforminOrNephrotoxinStillActive, setMetActive] = useState<boolean>(true);
  const [crrtOrderedInsteadOfIhdWhileStable, setCrrtFirst] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/metformin-mala/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          serumLactateMmolL,
          arterialPh,
          akiOrEgfrUnder30,
          shockOrStandardTherapyFailure,
          metforminOrNephrotoxinStillActive,
          crrtOrderedInsteadOfIhdWhileStable
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧪</span> Phase 198: METFORMIN-MALA-EXTRIP (Lactate &gt; 20 / pH &le; 7.0 iHD Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM LACTATE (mmol/L)</label>
              <input type="number" step="0.1" value={serumLactateMmolL} onChange={e => setLactate(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ARTERIAL pH</label>
              <input type="number" step="0.01" value={arterialPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={akiOrEgfrUnder30} onChange={e => setAki(e.target.checked)} />
              AKI / eGFR &lt; 30 mL/min
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={shockOrStandardTherapyFailure} onChange={e => setShock(e.target.checked)} />
              Refractory Shock / Standard Failure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={metforminOrNephrotoxinStillActive} onChange={e => setMetActive(e.target.checked)} />
              Metformin / NSAIDs / Contrast Active
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={crrtOrderedInsteadOfIhdWhileStable} onChange={e => setCrrtFirst(e.target.checked)} />
              CRRT Ordered Instead of iHD
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating MALA EXTRIP...' : 'Run Metformin MALA EXTRIP Dialysis Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#38bdf8' }}>EXTRIP iHD: {result.extripIhdMandated ? 'STAT MANDATED' : 'Hold'}</span>
                <span style={{ color: result.continuedMetforminBlock ? '#ef4444' : '#22c55e' }}>
                  Metformin: {result.continuedMetforminBlock ? 'STOP NOW' : 'Held'}
                </span>
              </div>
              {result.malaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #38bdf8' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate EXTRIP MALA dialysis triggers, iHD-over-CRRT preference, and post-HD lactate rebound.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 199: GIANT-CELL-ARTERITIS-VISION SUB-HUB
// ============================================================================
export const GiantCellArteritisVisionHub: React.FC = () => {
  const [patientAgeYears, setAge] = useState<number>(74);
  const [temporalHeadacheOrJawClaudication, setJaw] = useState<boolean>(true);
  const [elevatedEsrOrCrp, setEsr] = useState<boolean>(true);
  const [visualLossOrAmaurosisOrDiplopia, setVision] = useState<boolean>(true);
  const [steroidsHeldWaitingForBiopsy, setWaitBiopsy] = useState<boolean>(true);
  const [oralPrednisoneOnlyOrderedWithVisualThreat, setOralOnly] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/giant-cell-arteritis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientAgeYears,
          temporalHeadacheOrJawClaudication,
          elevatedEsrOrCrp,
          visualLossOrAmaurosisOrDiplopia,
          steroidsHeldWaitingForBiopsy,
          oralPrednisoneOnlyOrderedWithVisualThreat
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#eab308', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>👁️</span> Phase 199: GIANT-CELL-ARTERITIS-VISION (IV Pulse &amp; Biopsy-Wait Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>PATIENT AGE (years)</label>
            <input type="number" value={patientAgeYears} onChange={e => setAge(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={temporalHeadacheOrJawClaudication} onChange={e => setJaw(e.target.checked)} />
              Temporal Headache / Jaw Claudication
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={elevatedEsrOrCrp} onChange={e => setEsr(e.target.checked)} />
              Elevated ESR / CRP
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={visualLossOrAmaurosisOrDiplopia} onChange={e => setVision(e.target.checked)} />
              Visual Loss / Amaurosis / Diplopia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={steroidsHeldWaitingForBiopsy} onChange={e => setWaitBiopsy(e.target.checked)} />
              Steroids Held Waiting for Biopsy
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={oralPrednisoneOnlyOrderedWithVisualThreat} onChange={e => setOralOnly(e.target.checked)} />
              Oral Prednisone Only Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating GCA Vision Risk...' : 'Run Giant Cell Arteritis Vision-Protection Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>IV Pulse: {result.ivMethylpredPulseMandated ? '1000 mg IV STAT' : 'Oral 40-60 mg'}</span>
                <span style={{ color: result.biopsyWaitBlindnessBlock ? '#ef4444' : '#22c55e' }}>
                  Biopsy Wait: {result.biopsyWaitBlindnessBlock ? 'BLOCKED' : 'Safe'}
                </span>
              </div>
              {result.gcaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Protect contralateral vision with immediate IV Methylprednisolone pulse without waiting for biopsy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 200 (BICENTENNIAL): INTRATHECAL-BACLOFEN-WITHDRAWAL SUB-HUB
// ============================================================================
export const IntrathecalBaclofenWithdrawalHub: React.FC = () => {
  const [coreTempC, setTemp] = useState<number>(40.3);
  const [implantedBaclofenPumpPresent, setPump] = useState<boolean>(true);
  const [reboundSpasticityOrPruritus, setSpast] = useState<boolean>(true);
  const [autonomicInstabilityOrRhabdo, setRhabdo] = useState<boolean>(true);
  const [oralBaclofenOnlyOrdered, setOralOnly] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/intrathecal-baclofen/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          implantedBaclofenPumpPresent,
          reboundSpasticityOrPruritus,
          coreTempC,
          autonomicInstabilityOrRhabdo,
          oralBaclofenOnlyOrdered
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
        <span>🏆</span> Phase 200: INTRATHECAL-BACLOFEN-WITHDRAWAL (Pump Rescue &amp; Oral-Only Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>CORE TEMPERATURE (°C)</label>
            <input type="number" step="0.1" value={coreTempC} onChange={e => setTemp(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={implantedBaclofenPumpPresent} onChange={e => setPump(e.target.checked)} />
              Implanted Intrathecal Baclofen Pump
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={reboundSpasticityOrPruritus} onChange={e => setSpast(e.target.checked)} />
              Rebound Spasticity / Severe Pruritus
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={autonomicInstabilityOrRhabdo} onChange={e => setRhabdo(e.target.checked)} />
              Autonomic Storm / Rhabdomyolysis / DIC
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={oralBaclofenOnlyOrdered} onChange={e => setOralOnly(e.target.checked)} />
              Oral Baclofen Only Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#22c55e', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating ITB Withdrawal...' : 'Run Phase 200 Intrathecal Baclofen Withdrawal Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#22c55e' }}>ITB Emergency: {result.itbWithdrawalActive ? 'ACTIVE' : 'No'}</span>
                <span style={{ color: result.oralBaclofenOnlyBlock ? '#ef4444' : '#38bdf8' }}>
                  Oral-Only Block: {result.oralBaclofenOnlyBlock ? 'BLOCKED' : 'Clear'}
                </span>
              </div>
              {result.itbDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #22c55e' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Interrogate baclofen pump, bridge with IV benzos/propofol, and block oral-baclofen-only failure.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 25 BICENTENNIAL HUB (PHASES 196–200)
// ============================================================================
export const CesBoerhaaveMalaGcaItbSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'ces' | 'boerhaave' | 'mala' | 'gca' | 'itb'>('ces');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          🏆 Suite 25 (Bicentennial): Cauda Equina, Boerhaave, MALA EXTRIP, GCA &amp; ITB Withdrawal (Phases 196–200)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          Milestone 200-phase clinical intelligence guardrails for spinal decompression, esophageal perforation, metformin EXTRIP dialysis, vision-saving GCA steroids, and intrathecal baclofen pump rescue.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'ces', label: '🦴 P196: Cauda Equina' },
            { id: 'boerhaave', label: '🫁 P197: Boerhaave Perf' },
            { id: 'mala', label: '🧪 P198: Metformin MALA' },
            { id: 'gca', label: '👁️ P199: Giant Cell Arteritis' },
            { id: 'itb', label: '🏆 P200: Baclofen ITB Pump' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #22c55e' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#14532d' : '#1e293b',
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

      {activeSubTab === 'ces' && <CaudaEquinaDecompressionHub />}
      {activeSubTab === 'boerhaave' && <BoerhaaveEsophagealPerfHub />}
      {activeSubTab === 'mala' && <MetforminMalaExtripHub />}
      {activeSubTab === 'gca' && <GiantCellArteritisVisionHub />}
      {activeSubTab === 'itb' && <IntrathecalBaclofenWithdrawalHub />}
    </div>
  );
};
