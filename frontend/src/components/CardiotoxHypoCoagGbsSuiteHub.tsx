import React, { useState } from 'react';

// ============================================================================
// PHASE 161: BETA-BLOCKER-CCB-HIET-RESCUE SUB-HUB
// ============================================================================
export const BetaBlockerCcbHietHub: React.FC = () => {
  const [toxidromeClass, setToxClass] = useState<'CALCIUM_CHANNEL_BLOCKER' | 'BETA_BLOCKER' | 'MIXED_BB_CCB'>('CALCIUM_CHANNEL_BLOCKER');
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [heartRateBpm, setHr] = useState<number>(40);
  const [systolicBpMmhg, setSbp] = useState<number>(70);
  const [bloodGlucoseMgDl, setGluc] = useState<number>(210);
  const [serumPotassiumMeqL, setK] = useState<number>(3.4);
  const [refractoryToVasopressors, setRefractory] = useState<boolean>(true);
  const [lipophilicAgentPresent, setLipophilic] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/bb-ccb-hiet/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          toxidromeClass,
          patientWeightKg,
          heartRateBpm,
          systolicBpMmhg,
          bloodGlucoseMgDl,
          serumPotassiumMeqL,
          refractoryToVasopressors,
          lipophilicAgentPresent
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#f43f5e', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>💉</span> Phase 161: BETA-BLOCKER-CCB-HIET-RESCUE (1 U/kg High-Dose Insulin & VA-ECMO)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>TOXIDROME CLASS</label>
            <select value={toxidromeClass} onChange={e => setToxClass(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
              <option value="CALCIUM_CHANNEL_BLOCKER">Calcium Channel Blocker (Verapamil / Diltiazem / Amlodipine)</option>
              <option value="BETA_BLOCKER">Beta-Blocker (Propranolol / Metoprolol)</option>
              <option value="MIXED_BB_CCB">Mixed BB + CCB Overdose</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HR</label>
              <input type="number" value={heartRateBpm} onChange={e => setHr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP</label>
              <input type="number" value={systolicBpMmhg} onChange={e => setSbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GLUC</label>
              <input type="number" value={bloodGlucoseMgDl} onChange={e => setGluc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>K+</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setK(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={refractoryToVasopressors} onChange={e => setRefractory(e.target.checked)} />
              Refractory to Vasopressors
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={lipophilicAgentPresent} onChange={e => setLipophilic(e.target.checked)} />
              Lipophilic Agent (Intralipid Adjunct)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#e11d48', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'CALCULATING HIET...' : 'CALCULATE HIGH-DOSE INSULIN (HIET) RESCUE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f43f5e' }}>Cardiotoxicity Rescue Plan</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>HIET Bolus / Infusion:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.hietBolusUnits} U IV | {result.hietInfusionUnitsPerHr} U/hr</span>
              </div>
              {result.cardiotoxDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fecdd3', fontSize: '11px' }}>💉 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter patient weight and shock vitals to compute HIET insulin dosing.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 162: EXTREME-HYPOTHERMIA-SWISS-ECMO SUB-HUB
// ============================================================================
export const ExtremeHypothermiaHub: React.FC = () => {
  const [coreTempC, setTemp] = useState<number>(22.5);
  const [serumPotassiumMeqL, setK] = useState<number>(6.2);
  const [shocksAlreadyDeliveredBelow30C, setShocks] = useState<number>(3);
  const [cardiacArrestPresent, setArrest] = useState<boolean>(true);
  const [avalancheAsphyxiaBurial, setAvalanche] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/extreme-hypothermia/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          coreTempC,
          cardiacArrestPresent,
          serumPotassiumMeqL,
          avalancheAsphyxiaBurial,
          shocksAlreadyDeliveredBelow30C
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
        <span>❄️</span> Phase 162: EXTREME-HYPOTHERMIA-SWISS-ECMO (HT I-IV & Cold ACLS Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CORE TEMP (°C)</label>
              <input type="number" step="0.1" value={coreTempC} onChange={e => setTemp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM K+ (mEq)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setK(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SHOCKS &lt; 30°C</label>
              <input type="number" value={shocksAlreadyDeliveredBelow30C} onChange={e => setShocks(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={cardiacArrestPresent} onChange={e => setArrest(e.target.checked)} />
              Hypothermic Cardiac Arrest
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={avalancheAsphyxiaBurial} onChange={e => setAvalanche(e.target.checked)} />
              Avalanche Burial (K+ Cutoff 10)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'STAGING HYPOTHERMIA...' : 'STAGE SWISS HYPOTHERMIA & ECLS REWARMING'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#38bdf8' }}>Swiss Staging & Cold ACLS</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Swiss Stage:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.swissStage}</span>
              </div>
              {result.hypothermiaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#bae6fd', fontSize: '11px' }}>❄️ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter core temperature and K+ to evaluate VA-ECMO rewarming & ACLS holds.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 163: DOAC-WARFARIN-REVERSAL-BLEED SUB-HUB
// ============================================================================
export const AnticoagulantReversalHub: React.FC = () => {
  const [anticoagulantClass, setClass] = useState<'WARFARIN' | 'DABIGATRAN' | 'FACTOR_XA_DOAC' | 'UNFRACTIONATED_HEPARIN' | 'ENOXAPARIN_LMWH'>('WARFARIN');
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [inr, setInr] = useState<number>(6.2);
  const [hoursSinceLastDose, setHours] = useState<number>(5);
  const [lifeThreateningBleedOrIch, setIch] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/anticoagulant-reversal/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          anticoagulantClass,
          patientWeightKg,
          inr,
          ufhUnitsLast3Hrs: 5000,
          enoxaparinDoseMg: 80,
          hoursSinceLastDose,
          lifeThreateningBleedOrIch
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
        <span>🩸</span> Phase 163: DOAC-WARFARIN-REVERSAL-BLEED (4F-PCC, Idarucizumab & Protamine)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>ANTICOAGULANT CLASS</label>
            <select value={anticoagulantClass} onChange={e => setClass(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
              <option value="WARFARIN">Warfarin (4F-PCC + Vitamin K 10 mg IV)</option>
              <option value="DABIGATRAN">Dabigatran (Idarucizumab 5 g IV)</option>
              <option value="FACTOR_XA_DOAC">Apixaban / Rivaroxaban (Andexanet Alfa / 4F-PCC 50 U/kg)</option>
              <option value="UNFRACTIONATED_HEPARIN">Unfractionated Heparin (Protamine 1 mg / 100 U)</option>
              <option value="ENOXAPARIN_LMWH">Enoxaparin LMWH (Protamine Partial Reversal)</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>INR</label>
              <input type="number" step="0.1" value={inr} onChange={e => setInr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HRS POST-DOSE</label>
              <input type="number" value={hoursSinceLastDose} onChange={e => setHours(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={lifeThreateningBleedOrIch} onChange={e => setIch(e.target.checked)} />
              Life-Threatening Hemorrhage / Intracranial Hemorrhage (ICH)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING REVERSAL...' : 'CALCULATE STAT ANTICOAGULANT REVERSAL'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>Hemostatic Reversal Order</h4>
          {result ? (
            <div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#fde68a', fontWeight: 'bold', fontSize: '11px' }}>
                💊 {result.reversalAgent}: {result.calculatedDose}
              </div>
              {result.reversalDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fef3c7', fontSize: '11px' }}>🩸 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Select anticoagulant class and weight to calculate STAT reversal dosing.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 164: GUILLAIN-BARRE-EGRIS-RESPIRATORY SUB-HUB
// ============================================================================
export const GuillainBarreEgrisHub: React.FC = () => {
  const [daysFromOnsetToAdmission, setDays] = useState<number>(2);
  const [mrcSumScore, setMrc] = useState<number>(18);
  const [facialOrBulbarWeakness, setBulbar] = useState<boolean>(true);
  const [corticosteroidsOrdered, setSteroids] = useState<boolean>(true);
  const [succinylcholineInRsiKit, setSux] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/guillain-barre-egris/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          daysFromOnsetToAdmission,
          facialOrBulbarWeakness,
          mrcSumScore,
          corticosteroidsOrdered,
          succinylcholineInRsiKit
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
        <span>🧠</span> Phase 164: GUILLAIN-BARRE-EGRIS-RESPIRATORY (EGRIS & Succinylcholine Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DAYS ONSET TO ADMIT</label>
              <input type="number" value={daysFromOnsetToAdmission} onChange={e => setDays(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MRC SUM SCORE (0-60)</label>
              <input type="number" value={mrcSumScore} onChange={e => setMrc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={facialOrBulbarWeakness} onChange={e => setBulbar(e.target.checked)} />
              Facial or Bulbar Weakness (+1)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={succinylcholineInRsiKit} onChange={e => setSux(e.target.checked)} />
              Succinylcholine in RSI Kit (Prohibited!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={corticosteroidsOrdered} onChange={e => setSteroids(e.target.checked)} />
              Corticosteroids Ordered (Ineffective in GBS!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING EGRIS...' : 'COMPUTE EGRIS & GBS RESPIRATORY GUARD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>GBS Respiratory Forecast</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>EGRIS / Intubation Risk:</span>
                <span style={{ fontWeight: 'bold', color: result.egrisScore >= 5 ? '#ef4444' : '#38bdf8' }}>
                  {result.egrisScore}/7 (~{result.intubationRiskPct}% 1-wk risk)
                </span>
              </div>
              {result.gbsDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>🧠 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter MRC sum score and onset days to calculate EGRIS intubation probability.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 165: SALICYLATE-ASPIRIN-ALKALINIZATION SUB-HUB
// ============================================================================
export const SalicylateAlkalinizationHub: React.FC = () => {
  const [salicylateLevelMgDl, setLevel] = useState<number>(105);
  const [arterialPh, setPh] = useState<number>(7.19);
  const [serumPotassiumMeqL, setK] = useState<number>(3.3);
  const [alteredMentalStatusOrCerebralEdema, setAms] = useState<boolean>(true);
  const [pulmonaryEdemaOrArds, setArds] = useState<boolean>(false);
  const [acuteKidneyInjuryPresent, setAki] = useState<boolean>(false);
  const [intubationPlannedOrAttempted, setIntub] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/salicylate-alkalinization/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          salicylateLevelMgDl,
          arterialPh,
          serumPotassiumMeqL,
          alteredMentalStatusOrCerebralEdema,
          pulmonaryEdemaOrArds,
          acuteKidneyInjuryPresent,
          intubationPlannedOrAttempted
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
        <span>🧪</span> Phase 165: SALICYLATE-ASPIRIN-ALKALINIZATION (Intubation Apnea Trap & EXTRIP HD)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SALICYLATE (mg/dL)</label>
              <input type="number" value={salicylateLevelMgDl} onChange={e => setLevel(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ART. pH</label>
              <input type="number" step="0.01" value={arterialPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SERUM K+ (mEq)</label>
              <input type="number" step="0.1" value={serumPotassiumMeqL} onChange={e => setK(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={intubationPlannedOrAttempted} onChange={e => setIntub(e.target.checked)} />
              Intubation Planned (Apnea Trap!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={alteredMentalStatusOrCerebralEdema} onChange={e => setAms(e.target.checked)} />
              Altered Mental Status / Cerebral Edema
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={pulmonaryEdemaOrArds} onChange={e => setArds(e.target.checked)} />
              Pulmonary Edema / ARDS
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={acuteKidneyInjuryPresent} onChange={e => setAki(e.target.checked)} />
              Acute Kidney Injury
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING SALICYLATE...' : 'EVALUATE ALKALINIZATION & EXTRIP HD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Salicylate Ion-Trapping Guard</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>EXTRIP Hemodialysis:</span>
                <span style={{ fontWeight: 'bold', color: result.extripHdIndicated ? '#ef4444' : '#10b981' }}>
                  {result.extripHdIndicated ? 'MANDATED STAT' : 'ALKALINIZATION'}
                </span>
              </div>
              {result.salicylateDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#a7f3d0', fontSize: '11px' }}>🧪 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter salicylate level, pH, and K+ to prevent intubation apnea death.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 18 MASTER HUB
// ============================================================================
export const CardiotoxHypoCoagGbsSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p161' | 'p162' | 'p163' | 'p164' | 'p165'>('p161');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>❄️</span> Suite 18: Cardiotoxicity HIET, Hypothermia ECMO, Anticoagulant Reversal, GBS & Salicylate
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          BB/CCB High-Dose Insulin Therapy, Swiss Hypothermia HT I-IV ECMO, DOAC/Warfarin Reversal, Guillain-Barre EGRIS Guard, and Salicylate Ion-Trapping (Phases 161–165).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p161', label: '💉 Phase 161: BB-CCB-HIET', color: '#f43f5e' },
          { id: 'p162', label: '❄️ Phase 162: SWISS-HYPOTHERMIA', color: '#38bdf8' },
          { id: 'p163', label: '🩸 Phase 163: ANTICOAG-REVERSAL', color: '#f59e0b' },
          { id: 'p164', label: '🧠 Phase 164: GBS-EGRIS', color: '#a855f7' },
          { id: 'p165', label: '🧪 Phase 165: SALICYLATE-HD', color: '#10b981' }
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
        {activeTab === 'p161' && <BetaBlockerCcbHietHub />}
        {activeTab === 'p162' && <ExtremeHypothermiaHub />}
        {activeTab === 'p163' && <AnticoagulantReversalHub />}
        {activeTab === 'p164' && <GuillainBarreEgrisHub />}
        {activeTab === 'p165' && <SalicylateAlkalinizationHub />}
      </div>
    </div>
  );
};

export default CardiotoxHypoCoagGbsSuiteHub;
