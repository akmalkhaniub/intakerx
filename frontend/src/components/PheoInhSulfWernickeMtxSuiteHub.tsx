import React, { useState } from 'react';

// ============================================================================
// PHASE 181: PHEOCHROMOCYTOMA-ALPHA-BLOCK SUB-HUB
// ============================================================================
export const PheochromocytomaAlphaBlockHub: React.FC = () => {
  const [systolicBpMmHg, setSbp] = useState<number>(228);
  const [diastolicBpMmHg, setDbp] = useState<number>(132);
  const [heartRateBpm, setHr] = useState<number>(134);
  const [classicTriadOrKnownPheo, setKnownPheo] = useState<boolean>(true);
  const [adequateAlphaBlockadeEstablished, setAlphaDone] = useState<boolean>(false);
  const [betaBlockerOrderedNow, setBetaOrdered] = useState<boolean>(true);
  const [metoclopramideOrSteroidOrHaloperidolOrdered, setTriggerDrug] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/pheochromocytoma-crisis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          systolicBpMmHg,
          diastolicBpMmHg,
          heartRateBpm,
          classicTriadOrKnownPheo,
          adequateAlphaBlockadeEstablished,
          betaBlockerOrderedNow,
          metoclopramideOrSteroidOrHaloperidolOrdered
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
        <span>🌋</span> Phase 181: PHEOCHROMOCYTOMA-ALPHA-BLOCK (Unopposed Beta-Blocker Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP (mmHg)</label>
              <input type="number" value={systolicBpMmHg} onChange={e => setSbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DBP (mmHg)</label>
              <input type="number" value={diastolicBpMmHg} onChange={e => setDbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HEART RATE (bpm)</label>
              <input type="number" value={heartRateBpm} onChange={e => setHr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={classicTriadOrKnownPheo} onChange={e => setKnownPheo(e.target.checked)} />
              Classic Triad / Known Pheochromocytoma
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22c55e', cursor: 'pointer' }}>
              <input type="checkbox" checked={adequateAlphaBlockadeEstablished} onChange={e => setAlphaDone(e.target.checked)} />
              Adequate Alpha-Blockade Established
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={betaBlockerOrderedNow} onChange={e => setBetaOrdered(e.target.checked)} />
              Beta-Blocker / Labetalol Ordered Now
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={metoclopramideOrSteroidOrHaloperidolOrdered} onChange={e => setTriggerDrug(e.target.checked)} />
              Metoclopramide / Steroid / Haloperidol
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Pheo Crisis...' : 'Run Pheochromocytoma Alpha-Blockade Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>Alpha Blockade: {result.alphaBlockadeMandated ? 'STAT IV' : 'Pre-Op Oral'}</span>
                <span style={{ color: result.unopposedBetaBlockerBlock ? '#ef4444' : '#22c55e' }}>
                  Beta-Blocker Block: {result.unopposedBetaBlockerBlock ? 'ACTIVE' : 'Clear'}
                </span>
              </div>
              {result.pheoDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enter BP, heart rate, and ordered medications to enforce alpha-first vasodilator blockade.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 182: ISONIAZID-PYRIDOXINE-SEIZURE SUB-HUB
// ============================================================================
export const IsoniazidPyridoxineSeizureHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(65);
  const [knownInhIngestedGrams, setInhGrams] = useState<number>(6.0);
  const [serumLactateMmolL, setLactate] = useState<number>(13.5);
  const [activeSeizuresOrComa, setSeizures] = useState<boolean>(true);
  const [phenytoinOrFosphenytoinOrdered, setPhenytoin] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/isoniazid-pyridoxine/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          knownInhIngestedGrams,
          activeSeizuresOrComa,
          serumLactateMmolL,
          phenytoinOrFosphenytoinOrdered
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
        <span>⚡</span> Phase 182: ISONIAZID-PYRIDOXINE-SEIZURE (Gram-for-Gram B6 Rescue)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>KNOWN INH (g, 0=Unk)</label>
              <input type="number" step="0.5" value={knownInhIngestedGrams} onChange={e => setInhGrams(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>LACTATE (mmol/L)</label>
              <input type="number" step="0.1" value={serumLactateMmolL} onChange={e => setLactate(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeSeizuresOrComa} onChange={e => setSeizures(e.target.checked)} />
              Active Refractory Seizures / Coma
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={phenytoinOrFosphenytoinOrdered} onChange={e => setPhenytoin(e.target.checked)} />
              Phenytoin / Fosphenytoin Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Computing B6 Rescue...' : 'Run Isoniazid Pyridoxine Rescue Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>IV Pyridoxine: {result.pyridoxineDoseGrams} g STAT</span>
                <span style={{ color: result.phenytoinIneffectiveBlock ? '#ef4444' : '#22c55e' }}>
                  Phenytoin Block: {result.phenytoinIneffectiveBlock ? 'BLOCKED' : 'Clear'}
                </span>
              </div>
              {result.inhDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Compute gram-for-gram IV Pyridoxine dosing and block ineffective Phenytoin in INH status epilepticus.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 183: SULFONYLUREA-OCTREOTIDE SUB-HUB
// ============================================================================
export const SulfonylureaOctreotideHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(75);
  const [nadirGlucoseMgDl, setNadirBg] = useState<number>(34);
  const [d50BolusesGivenCount, setD50Count] = useState<number>(3);
  const [hoursObservedOffDextroseAndOctreotide, setObsHrs] = useState<number>(6);
  const [octreotideAlreadyStarted, setOctStarted] = useState<boolean>(false);
  const [renalImpairmentOrElderlyOrToddler, setHighRisk] = useState<boolean>(true);
  const [edDischargeRequestedNow, setDischargeReq] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/sulfonylurea-octreotide/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          nadirGlucoseMgDl,
          d50BolusesGivenCount,
          octreotideAlreadyStarted,
          renalImpairmentOrElderlyOrToddler,
          hoursObservedOffDextroseAndOctreotide,
          edDischargeRequestedNow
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
        <span>💉</span> Phase 183: SULFONYLUREA-OCTREOTIDE (D50 Rebound Trap &amp; 24h Hold)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>NADIR BG (mg/dL)</label>
              <input type="number" value={nadirGlucoseMgDl} onChange={e => setNadirBg(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>D50 BOLUSES</label>
              <input type="number" value={d50BolusesGivenCount} onChange={e => setD50Count(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>OBS HRS OFF DEXT</label>
              <input type="number" value={hoursObservedOffDextroseAndOctreotide} onChange={e => setObsHrs(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22c55e', cursor: 'pointer' }}>
              <input type="checkbox" checked={octreotideAlreadyStarted} onChange={e => setOctStarted(e.target.checked)} />
              Octreotide Already Started
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={renalImpairmentOrElderlyOrToddler} onChange={e => setHighRisk(e.target.checked)} />
              CKD / Elderly / Pediatric Ingestion
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={edDischargeRequestedNow} onChange={e => setDischargeReq(e.target.checked)} />
              ED Discharge Requested Now
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Sulfonylurea...' : 'Run Sulfonylurea Octreotide Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#38bdf8' }}>Octreotide: {result.octreotideDoseMcg} mcg q6h</span>
                <span style={{ color: result.prematureDischargeBlock ? '#ef4444' : '#22c55e' }}>
                  Discharge: {result.prematureDischargeBlock ? 'BLOCKED (<24h)' : 'Cleared'}
                </span>
              </div>
              {result.sulfonylureaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('TRAP') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #38bdf8' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Evaluate sulfonylurea rebound hypoglycemia, Octreotide dosing, and 24-hour inpatient safety hold.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 184: WERNICKE-THIAMINE-ENCEPHALOPATHY SUB-HUB
// ============================================================================
export const WernickeThiamineEncephalopathyHub: React.FC = () => {
  const [dietaryDeficiencyOrAlcoholOrBariatric, setDiet] = useState<boolean>(true);
  const [oculomotorAbnormalities, setOculo] = useState<boolean>(true);
  const [cerebellarDysfunctionAtaxia, setAtaxia] = useState<boolean>(true);
  const [alteredMentalStatusOrMemoryImpairment, setAms] = useState<boolean>(true);
  const [serumMagnesiumMgDl, setMg] = useState<number>(1.3);
  const [lowDose100MgOrOralThiamineOrdered, setLowDose] = useState<boolean>(true);
  const [ivDextroseOrderedBeforeThiamine, setDexFirst] = useState<boolean>(true);
  const [severeHypoglycemiaUnder60, setSevereHypo] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/wernicke-thiamine/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          dietaryDeficiencyOrAlcoholOrBariatric,
          oculomotorAbnormalities,
          cerebellarDysfunctionAtaxia,
          alteredMentalStatusOrMemoryImpairment,
          serumMagnesiumMgDl,
          lowDose100MgOrOralThiamineOrdered,
          ivDextroseOrderedBeforeThiamine,
          severeHypoglycemiaUnder60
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
        <span>🧠</span> Phase 184: WERNICKE-THIAMINE-ENCEPHALOPATHY (Caine Score &amp; 500 mg IV Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>SERUM MAGNESIUM (mg/dL)</label>
            <input type="number" step="0.1" value={serumMagnesiumMgDl} onChange={e => setMg(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={dietaryDeficiencyOrAlcoholOrBariatric} onChange={e => setDiet(e.target.checked)} />
              Caine 1: Alcohol / Bariatric / Malnutrition
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={oculomotorAbnormalities} onChange={e => setOculo(e.target.checked)} />
              Caine 2: Nystagmus / Ophthalmoplegia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={cerebellarDysfunctionAtaxia} onChange={e => setAtaxia(e.target.checked)} />
              Caine 3: Cerebellar Ataxia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={alteredMentalStatusOrMemoryImpairment} onChange={e => setAms(e.target.checked)} />
              Caine 4: Altered Mental Status / Confusion
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={lowDose100MgOrOralThiamineOrdered} onChange={e => setLowDose(e.target.checked)} />
              100 mg / Oral Thiamine Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={ivDextroseOrderedBeforeThiamine} onChange={e => setDexFirst(e.target.checked)} />
              IV Dextrose Ordered Before Thiamine
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeHypoglycemiaUnder60} onChange={e => setSevereHypo(e.target.checked)} />
              Severe Hypoglycemia (&lt; 60 mg/dL)
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#22c55e', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Caine Criteria...' : 'Run Wernicke High-Dose Thiamine Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#22c55e' }}>Caine Score: {result.caineCriteriaScore}/4</span>
                <span style={{ color: result.highDoseIvThiamineMandated ? '#f97316' : '#94a3b8' }}>
                  {result.highDoseIvThiamineMandated ? '500 mg IV TID STAT' : 'Prophylaxis'}
                </span>
              </div>
              {result.wernickeDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #22c55e' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Score Caine criteria, upgrade subtherapeutic 100 mg/oral orders, and enforce Magnesium cofactor repletion.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 185: METHOTREXATE-GLUCARPIDASE-RESCUE SUB-HUB
// ============================================================================
export const MethotrexateGlucarpidaseHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(72);
  const [hoursPostInfusion, setHours] = useState<24 | 48 | 72>(48);
  const [serumMtxUmolL, setMtx] = useState<number>(4.2);
  const [urinePh, setUrinePh] = useState<number>(6.0);
  const [creatinineRiseGe50PctOrAki, setAki] = useState<boolean>(true);
  const [folicAcidOrderedInsteadOfLeucovorin, setFolicAcid] = useState<boolean>(true);
  const [nsaidOrPpiOrTmpSmxOrdered, setInteracting] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/methotrexate-glucarpidase/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          hoursPostInfusion,
          serumMtxUmolL,
          creatinineRiseGe50PctOrAki,
          urinePh,
          folicAcidOrderedInsteadOfLeucovorin,
          nsaidOrPpiOrTmpSmxOrdered
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🧪</span> Phase 185: METHOTREXATE-GLUCARPIDASE-RESCUE (Voraxaze &amp; Leucovorin Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TIMEPOINT (h)</label>
              <select value={hoursPostInfusion} onChange={e => setHours(Number(e.target.value) as 24 | 48 | 72)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value={24}>24 Hours</option>
                <option value={48}>48 Hours</option>
                <option value={72}>72 Hours</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MTX (µmol/L)</label>
              <input type="number" step="0.1" value={serumMtxUmolL} onChange={e => setMtx(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>URINE pH</label>
              <input type="number" step="0.1" value={urinePh} onChange={e => setUrinePh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={creatinineRiseGe50PctOrAki} onChange={e => setAki(e.target.checked)} />
              AKI / Cr Rise &ge; 50%
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={folicAcidOrderedInsteadOfLeucovorin} onChange={e => setFolicAcid(e.target.checked)} />
              Plain Folic Acid Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={nsaidOrPpiOrTmpSmxOrdered} onChange={e => setInteracting(e.target.checked)} />
              NSAID / PPI / Penicillin / TMP-SMX
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#c084fc', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating MTX Clearance...' : 'Run Methotrexate Glucarpidase & Leucovorin Protocol'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#c084fc' }}>Glucarpidase: {result.glucarpidaseDoseUnits} U IV</span>
                <span style={{ color: result.urinaryAlkalinizationNeeded ? '#fde047' : '#22c55e' }}>
                  Urine pH: {result.urinaryAlkalinizationNeeded ? 'ALKALINIZE (>=7.0)' : 'At Goal'}
                </span>
              </div>
              {result.mtxDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #c084fc' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enter timed MTX level, AKI status, and urine pH to calculate Glucarpidase, Leucovorin, and drug blocks.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 22 HUB (PHASES 181–185)
// ============================================================================
export const PheoInhSulfWernickeMtxSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'pheo' | 'inh' | 'sulf' | 'wernicke' | 'mtx'>('pheo');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          🌋 Suite 22: Pheochromocytoma, INH Seizure, Sulfonylurea, Wernicke &amp; Methotrexate (Phases 181–185)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          Deterministic acute-care guardrails for alpha-first pheo blockade, gram-for-gram B6 rescue, Octreotide rebound prevention, high-dose IV Thiamine, and Glucarpidase MTX hydrolysis.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'pheo', label: '🌋 P181: Pheo Alpha-Block' },
            { id: 'inh', label: '⚡ P182: INH Pyridoxine' },
            { id: 'sulf', label: '💉 P183: Sulfonylurea Octreotide' },
            { id: 'wernicke', label: '🧠 P184: Wernicke Thiamine' },
            { id: 'mtx', label: '🧪 P185: MTX Glucarpidase' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #c084fc' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#581c87' : '#1e293b',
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

      {activeSubTab === 'pheo' && <PheochromocytomaAlphaBlockHub />}
      {activeSubTab === 'inh' && <IsoniazidPyridoxineSeizureHub />}
      {activeSubTab === 'sulf' && <SulfonylureaOctreotideHub />}
      {activeSubTab === 'wernicke' && <WernickeThiamineEncephalopathyHub />}
      {activeSubTab === 'mtx' && <MethotrexateGlucarpidaseHub />}
    </div>
  );
};
