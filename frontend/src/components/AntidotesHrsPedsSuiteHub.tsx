import React, { useState } from 'react';

// ============================================================================
// PHASE 171: CYANIDE-HYDROXOCOBALAMIN-SMOKE SUB-HUB
// ============================================================================
export const CyanideHydroxocobalaminHub: React.FC = () => {
  const [serumLactateMmolL, setLactate] = useState<number>(11.8);
  const [centralVenousO2SatPct, setScvo2] = useState<number>(92);
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [closedSpaceFireOrSmokeInhalation, setSmoke] = useState<boolean>(true);
  const [comaOrHypotensionOrArrest, setComa] = useState<boolean>(true);
  const [sodiumNitriteOrdered, setNitrite] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/cyanide-hydroxocobalamin/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          serumLactateMmolL,
          centralVenousO2SatPct,
          closedSpaceFireOrSmokeInhalation,
          comaOrHypotensionOrArrest,
          sodiumNitriteOrdered,
          patientWeightKg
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
        <span>🔥</span> Phase 171: CYANIDE-HYDROXOCOBALAMIN-SMOKE (Lactate &ge; 8 &amp; Nitrite Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>LACTATE (mmol/L)</label>
              <input type="number" step="0.1" value={serumLactateMmolL} onChange={e => setLactate(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ScvO2 (%)</label>
              <input type="number" value={centralVenousO2SatPct} onChange={e => setScvo2(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={closedSpaceFireOrSmokeInhalation} onChange={e => setSmoke(e.target.checked)} />
              Closed-Space Structural Fire / Smoke Inhalation
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={comaOrHypotensionOrArrest} onChange={e => setComa(e.target.checked)} />
              Coma / Hypotension / Cardiac Arrest
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={sodiumNitriteOrdered} onChange={e => setNitrite(e.target.checked)} />
              Sodium / Amyl Nitrite Ordered (Lethal with CO!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING CYANIDE...' : 'CALCULATE STAT CYANOKIT (HYDROXOCOBALAMIN)'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#ef4444' }}>Cyanide Antidote Protocol</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Hydroxocobalamin:</span>
                <span style={{ fontWeight: 'bold', color: result.hydroxocobalaminMandated ? '#ef4444' : '#10b981' }}>
                  {result.hydroxocobalaminDoseGrams} g IV over 15m
                </span>
              </div>
              {result.cyanideDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fca5a5', fontSize: '11px' }}>🔥 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter lactate and ScvO2 to verify Cyanokit indication and block nitrites.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 172: ORGANOPHOSPHATE-ATROPINE-2PAM SUB-HUB
// ============================================================================
export const OrganophosphateHub: React.FC = () => {
  const [priorAtropineBolusMg, setPrior] = useState<number>(4);
  const [patientWeightKg, setWeight] = useState<number>(70);
  const [bronchorrheaOrWetLungsPresent, setWet] = useState<boolean>(true);
  const [fasciculationsOrRespiratoryWeakness, setFascic] = useState<boolean>(true);
  const [succinylcholineOrderedForRsi, setSux] = useState<boolean>(true);
  const [decontaminationCompleted, setDecon] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/organophosphate-cholinergic/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          bronchorrheaOrWetLungsPresent,
          priorAtropineBolusMg,
          patientWeightKg,
          fasciculationsOrRespiratoryWeakness,
          succinylcholineOrderedForRsi,
          decontaminationCompleted
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>☣️</span> Phase 172: ORGANOPHOSPHATE-ATROPINE-2PAM (Doubling Atropine &amp; 2-PAM)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PRIOR ATROPINE BOLUS (mg)</label>
              <input type="number" value={priorAtropineBolusMg} onChange={e => setPrior(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={bronchorrheaOrWetLungsPresent} onChange={e => setWet(e.target.checked)} />
              Persistent Bronchorrhea / Wet Lungs
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={fasciculationsOrRespiratoryWeakness} onChange={e => setFascic(e.target.checked)} />
              Fasciculations / Diaphragm Weakness
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={succinylcholineOrderedForRsi} onChange={e => setSux(e.target.checked)} />
              Succinylcholine Ordered (Prohibited!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={decontaminationCompleted} onChange={e => setDecon(e.target.checked)} />
              PPE &amp; Skin Decontamination Completed
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING ATROPINE...' : 'COMPUTE NEXT ATROPINE DOUBLE & 2-PAM LOAD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>Cholinergic Crisis Regimen</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Next Atropine / 2-PAM:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.nextAtropineDoublingMg} mg IV | 2-PAM {result.pralidoximeLoadMg} mg</span>
              </div>
              {result.organophosphateDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fde68a', fontSize: '11px' }}>☣️ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter prior atropine dose and pulmonary status to double-titrate.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 173: HEPATORENAL-SYNDROME-TERLIPRESSIN SUB-HUB
// ============================================================================
export const HepatorenalTerlipressinHub: React.FC = () => {
  const [creatinineMgDl, setCr] = useState<number>(3.0);
  const [spo2Pct, setSpo2] = useState<number>(88);
  const [cirrhosisWithAscites, setCirrhosis] = useState<boolean>(true);
  const [failed48HrAlbuminChallenge, setAlbuminFail] = useState<boolean>(true);
  const [shockOrNephrotoxinsExcluded, setNoShock] = useState<boolean>(true);
  const [aclfGrade3OrSeverePulmonaryEdema, setAclf3] = useState<boolean>(true);
  const [inIcuWithCentralLine, setIcu] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/hepatorenal-terlipressin/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          cirrhosisWithAscites,
          creatinineMgDl,
          failed48HrAlbuminChallenge,
          shockOrNephrotoxinsExcluded,
          spo2Pct,
          aclfGrade3OrSeverePulmonaryEdema,
          inIcuWithCentralLine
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
        <span>🫘</span> Phase 173: HEPATORENAL-SYNDROME-TERLIPRESSIN (CONFIRM Respiratory Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CREATININE (mg/dL)</label>
              <input type="number" step="0.1" value={creatinineMgDl} onChange={e => setCr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SpO2 (%) [&lt;90 Blocks]</label>
              <input type="number" value={spo2Pct} onChange={e => setSpo2(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={cirrhosisWithAscites} onChange={e => setCirrhosis(e.target.checked)} />
              Cirrhosis with Ascites
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={failed48HrAlbuminChallenge} onChange={e => setAlbuminFail(e.target.checked)} />
              Failed 48h Albumin Challenge
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={shockOrNephrotoxinsExcluded} onChange={e => setNoShock(e.target.checked)} />
              Shock / Nephrotoxins Excluded
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={aclfGrade3OrSeverePulmonaryEdema} onChange={e => setAclf3(e.target.checked)} />
              ACLF Grade 3 / Pulmonary Edema
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={inIcuWithCentralLine} onChange={e => setIcu(e.target.checked)} />
              ICU Central Line Available
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING HRS-AKI...' : 'ARBITRATE TERLIPRESSIN vs NOREPINEPHRINE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#38bdf8' }}>HRS-AKI Vasoconstrictor</h4>
          {result ? (
            <div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#bae6fd', fontWeight: 'bold', fontSize: '11px' }}>
                💊 {result.recommendedVasoconstrictor}
              </div>
              {result.hepatorenalDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e0f2fe', fontSize: '11px' }}>🫘 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Verify HRS-AKI criteria and screen SpO2 / ACLF-3 before Terlipressin.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 174: PEDIATRIC-DKA-CEREBRAL-EDEMA SUB-HUB
// ============================================================================
export const PediatricDkaEdemaHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(24);
  const [arterialPh, setPh] = useState<number>(7.06);
  const [headacheVomitingOrCushingBradycardia, setCushing] = useState<boolean>(true);
  const [alteredMentalStatusOrCranialNervePalsy, setAms] = useState<boolean>(true);
  const [insulinBolusOrdered, setBolus] = useState<boolean>(true);
  const [sodiumBicarbonateOrdered, setBicarb] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/pediatric-dka-edema/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          arterialPh,
          headacheVomitingOrCushingBradycardia,
          alteredMentalStatusOrCranialNervePalsy,
          insulinBolusOrdered,
          sodiumBicarbonateOrdered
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
        <span>🧒</span> Phase 174: PEDIATRIC-DKA-CEREBRAL-EDEMA (ISPAD No-Bolus &amp; 3% Saline Rescue)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ART. pH</label>
              <input type="number" step="0.01" value={arterialPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={headacheVomitingOrCushingBradycardia} onChange={e => setCushing(e.target.checked)} />
              Headache / Recurrent Vomiting / Cushing Bradycardia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={alteredMentalStatusOrCranialNervePalsy} onChange={e => setAms(e.target.checked)} />
              Altered Mental Status / Cranial Nerve Palsy
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={insulinBolusOrdered} onChange={e => setBolus(e.target.checked)} />
              IV Insulin Bolus Ordered (Prohibited!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={sodiumBicarbonateOrdered} onChange={e => setBicarb(e.target.checked)} />
              Sodium Bicarbonate Ordered (Edema Risk!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING PEDS DKA...' : 'EVALUATE ISPAD CEREBRAL EDEMA GUARD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>Pediatric DKA Guard</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>3% Saline / Insulin Rate:</span>
                <span style={{ fontWeight: 'bold', color: result.cerebralEdemaSuspected ? '#ef4444' : '#38bdf8' }}>
                  {result.hypertonicSaline3PctMl} mL | {result.safeInsulinRateUnitsHr} U/hr
                </span>
              </div>
              {result.pedsDkaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>🧒 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter weight, pH, and neurologic flags to enforce ISPAD DKA safety.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 175: LITHIUM-EXTRIP-NEUROTOXICITY SUB-HUB
// ============================================================================
export const LithiumExtripHub: React.FC = () => {
  const [lithiumLevelMeqL, setLi] = useState<number>(2.4);
  const [egfrMlMin, setEgfr] = useState<number>(38);
  const [toxicityPattern, setPattern] = useState<'ACUTE' | 'ACUTE_ON_CHRONIC' | 'CHRONIC'>('CHRONIC');
  const [alteredConsciousnessOrSeizuresOrArrhythmia, setNeuro] = useState<boolean>(true);
  const [loopOrThiazideDiureticActive, setDiuretic] = useState<boolean>(true);
  const [sustainedReleaseAcuteIngestion, setSr] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/lithium-extrip/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          lithiumLevelMeqL,
          toxicityPattern,
          egfrMlMin,
          alteredConsciousnessOrSeizuresOrArrhythmia,
          loopOrThiazideDiureticActive,
          sustainedReleaseAcuteIngestion
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧪</span> Phase 175: LITHIUM-EXTRIP-NEUROTOXICITY (Chronic Neurotox &amp; EXTRIP HD)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>LITHIUM (mEq/L)</label>
              <input type="number" step="0.1" value={lithiumLevelMeqL} onChange={e => setLi(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>eGFR (mL/min)</label>
              <input type="number" value={egfrMlMin} onChange={e => setEgfr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PATTERN</label>
              <select value={toxicityPattern} onChange={e => setPattern(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="CHRONIC">Chronic Toxicity</option>
                <option value="ACUTE_ON_CHRONIC">Acute-on-Chronic</option>
                <option value="ACUTE">Acute Ingestion</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={alteredConsciousnessOrSeizuresOrArrhythmia} onChange={e => setNeuro(e.target.checked)} />
              Altered Consciousness / Seizures / Dysrhythmia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={loopOrThiazideDiureticActive} onChange={e => setDiuretic(e.target.checked)} />
              Loop / Thiazide Diuretic Active (Worsens Reabsorption!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={sustainedReleaseAcuteIngestion} onChange={e => setSr(e.target.checked)} />
              Acute Sustained-Release Ingestion (PEG WBI)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING EXTRIP...' : 'EVALUATE EXTRIP LITHIUM DIALYSIS CRITERIA'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Lithium EXTRIP Decision</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>EXTRIP Hemodialysis:</span>
                <span style={{ fontWeight: 'bold', color: result.extripHdMandated ? '#ef4444' : '#10b981' }}>
                  {result.extripHdMandated ? 'MANDATED STAT (IHD)' : '0.9% NaCl CLEARANCE'}
                </span>
              </div>
              {result.lithiumDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#a7f3d0', fontSize: '11px' }}>🧪 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter lithium level, eGFR, and clinical toxicity to evaluate EXTRIP HD.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 20 MASTER HUB (175-PHASE MILESTONE)
// ============================================================================
export const AntidotesHrsPedsSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p171' | 'p172' | 'p173' | 'p174' | 'p175'>('p171');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>☣️</span> Suite 20: Cyanide, Organophosphate, HRS-AKI, Pediatric DKA &amp; Lithium EXTRIP (Phases 171–175)
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          Hydroxocobalamin Smoke Rescue, Atropine Doubling + 2-PAM, CONFIRM HRS-AKI Terlipressin Guard, ISPAD Pediatric DKA Cerebral Edema, and EXTRIP Lithium Neurotoxicity.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p171', label: '🔥 Phase 171: CYANIDE-B12', color: '#ef4444' },
          { id: 'p172', label: '☣️ Phase 172: ORGANOPHOS', color: '#f59e0b' },
          { id: 'p173', label: '🫘 Phase 173: HRS-TERLIPRESSIN', color: '#38bdf8' },
          { id: 'p174', label: '🧒 Phase 174: PEDS-DKA-EDEMA', color: '#a855f7' },
          { id: 'p175', label: '🧪 Phase 175: LITHIUM-EXTRIP', color: '#10b981' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 16px',
              backgroundColor: activeTab === tab.id ? '#1e293b' : '#0f172a',
              color: activeTab === tab.id ? tab.color : '#94a3b8',
              border: activeTab === tab.id ? `2px solid ${tab.color}` : '1px solid #334155',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: '13px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div>
        {activeTab === 'p171' && <CyanideHydroxocobalaminHub />}
        {activeTab === 'p172' && <OrganophosphateHub />}
        {activeTab === 'p173' && <HepatorenalTerlipressinHub />}
        {activeTab === 'p174' && <PediatricDkaEdemaHub />}
        {activeTab === 'p175' && <LithiumExtripHub />}
      </div>
    </div>
  );
};

export default AntidotesHrsPedsSuiteHub;
