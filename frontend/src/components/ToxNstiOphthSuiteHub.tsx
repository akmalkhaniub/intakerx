import React, { useState } from 'react';

// ============================================================================
// PHASE 146: NECROTIZING-FASCIITIS-LRINEC SUB-HUB
// ============================================================================
export const NecrotizingFasciitisHub: React.FC = () => {
  const [crpMgL, setCrp] = useState<number>(220);
  const [wbcK, setWbc] = useState<number>(26);
  const [hemoglobinGDl, setHb] = useState<number>(10.5);
  const [sodiumMeqL, setNa] = useState<number>(132);
  const [creatinineMgDl, setCr] = useState<number>(2.1);
  const [glucoseMgDl, setGluc] = useState<number>(195);
  const [crepitusOrSubcutaneousGas, setCrepitus] = useState<boolean>(true);
  const [hemorrhagicBullaeOrSkinNecrosis, setBullae] = useState<boolean>(true);
  const [painOutOfProportion, setPain] = useState<boolean>(true);
  const [septicShockOrHypotension, setShock] = useState<boolean>(false);
  const [suspectedGroupAStrepToxicShock, setGasTss] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/necrotizing-fasciitis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          crpMgL,
          wbcK,
          hemoglobinGDl,
          sodiumMeqL,
          creatinineMgDl,
          glucoseMgDl,
          crepitusOrSubcutaneousGas,
          hemorrhagicBullaeOrSkinNecrosis,
          painOutOfProportion,
          septicShockOrHypotension,
          suspectedGroupAStrepToxicShock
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
        <span>🔪</span> Phase 146: NECROTIZING-FASCIITIS-LRINEC (LRINEC & Hard-Signs Override)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CRP (mg/L)</label>
              <input type="number" value={crpMgL} onChange={e => setCrp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WBC (K)</label>
              <input type="number" step="0.5" value={wbcK} onChange={e => setWbc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>Hb (g/dL)</label>
              <input type="number" step="0.1" value={hemoglobinGDl} onChange={e => setHb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SODIUM</label>
              <input type="number" value={sodiumMeqL} onChange={e => setNa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CREATININE</label>
              <input type="number" step="0.1" value={creatinineMgDl} onChange={e => setCr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GLUCOSE</label>
              <input type="number" value={glucoseMgDl} onChange={e => setGluc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={crepitusOrSubcutaneousGas} onChange={e => setCrepitus(e.target.checked)} />
              Crepitus / Subcutaneous Gas
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={hemorrhagicBullaeOrSkinNecrosis} onChange={e => setBullae(e.target.checked)} />
              Hemorrhagic Bullae / Necrosis
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={painOutOfProportion} onChange={e => setPain(e.target.checked)} />
              Pain Out of Proportion
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={septicShockOrHypotension} onChange={e => setShock(e.target.checked)} />
              Septic Shock / Hypotension
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={suspectedGroupAStrepToxicShock} onChange={e => setGasTss(e.target.checked)} />
              Suspected GAS Toxic Shock (IVIG)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING LRINEC...' : 'EVALUATE NSTI & SURGICAL DEBRIDEMENT'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#ef4444' }}>Surgical & Antitoxin Guidance</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>LRINEC Score:</span>
                <span style={{ fontWeight: 'bold', color: result.lrinecScore >= 6 ? '#ef4444' : '#10b981' }}>
                  {result.lrinecScore} / 13 ({result.lrinecRiskTier})
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>OR Debridement:</span>
                <span style={{ fontWeight: 'bold', color: result.emergentDebridementMandated ? '#ef4444' : '#10b981' }}>
                  {result.emergentDebridementMandated ? 'MANDATED STAT (<6h)' : 'SERIAL EXAMS'}
                </span>
              </div>
              {result.surgicalInfectiousDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fca5a5', fontSize: '11px' }}>🔪 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter inflammatory labs and hard clinical signs to evaluate NSTI emergency.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 147: ALCOHOL-WITHDRAWAL-CIWA-PHENOBARB SUB-HUB
// ============================================================================
export const AlcoholWithdrawalHub: React.FC = () => {
  const [ciwaArScore, setCiwa] = useState<number>(26);
  const [diazepamEquivalentsLast1HrMg, setDiaz1h] = useState<number>(45);
  const [diazepamEquivalentsLast4HrMg, setDiaz4h] = useState<number>(210);
  const [idealBodyWeightKg, setIbw] = useState<number>(70);
  const [cumulativePhenobarbitalGivenMg, setCumPheno] = useState<number>(0);
  const [deliriumOrHallucinationsPresent, setDt] = useState<boolean>(true);
  const [ivDextroseOrderedOrInfusing, setDextrose] = useState<boolean>(true);
  const [highDoseIvThiamineGiven, setThiamine] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/alcohol-withdrawal/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          ciwaArScore,
          diazepamEquivalentsLast1HrMg,
          diazepamEquivalentsLast4HrMg,
          deliriumOrHallucinationsPresent,
          idealBodyWeightKg,
          ivDextroseOrderedOrInfusing,
          highDoseIvThiamineGiven,
          cumulativePhenobarbitalGivenMg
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
        <span>🧠</span> Phase 147: ALCOHOL-WITHDRAWAL-CIWA-PHENOBARB (Refractory DTs & Wernicke Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CIWA-Ar (0-67)</label>
              <input type="number" value={ciwaArScore} onChange={e => setCiwa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DIAZEPAM 1h (mg)</label>
              <input type="number" value={diazepamEquivalentsLast1HrMg} onChange={e => setDiaz1h(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DIAZEPAM 4h (mg)</label>
              <input type="number" value={diazepamEquivalentsLast4HrMg} onChange={e => setDiaz4h(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>IBW (kg)</label>
              <input type="number" value={idealBodyWeightKg} onChange={e => setIbw(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PRIOR PHENO (mg)</label>
              <input type="number" value={cumulativePhenobarbitalGivenMg} onChange={e => setCumPheno(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={deliriumOrHallucinationsPresent} onChange={e => setDt(e.target.checked)} />
              Delirium / Tactile or Visual Hallucinations
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ivDextroseOrderedOrInfusing} onChange={e => setDextrose(e.target.checked)} />
              IV Dextrose Ordered or Infusing
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={highDoseIvThiamineGiven} onChange={e => setThiamine(e.target.checked)} />
              High-Dose IV Thiamine Already Administered
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING PROTOCOL...' : 'COMPUTE PHENOBARBITAL RESCUE & WERNICKE GUARD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>Withdrawal Rescue Protocol</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Severity:</span>
                <span style={{ fontWeight: 'bold', color: result.benzoRefractoryDt ? '#ef4444' : '#fbbf24' }}>{result.withdrawalSeverity}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Phenobarbital Load:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.phenobarbitalLoadMg} mg IV (10 mg/kg IBW)</span>
              </div>
              {result.withdrawalDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fde68a', fontSize: '11px' }}>🧠 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter CIWA-Ar and prior benzodiazepine load to compute phenobarbital rescue.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 148: TOXIC-ALCOHOL-OSMOLAL-GAP SUB-HUB
// ============================================================================
export const ToxicAlcoholHub: React.FC = () => {
  const [measuredOsmolalityMosmKg, setMeasOsm] = useState<number>(340);
  const [sodiumMeqL, setNa] = useState<number>(140);
  const [chlorideMeqL, setCl] = useState<number>(100);
  const [bicarbonateMeqL, setHco3] = useState<number>(11);
  const [glucoseMgDl, setGluc] = useState<number>(90);
  const [bunMgDl, setBun] = useState<number>(14);
  const [ethanolMgDl, setEtoh] = useState<number>(0);
  const [arterialPh, setPh] = useState<number>(7.10);
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [suspectedAgent, setAgent] = useState<'METHANOL' | 'ETHYLENE_GLYCOL' | 'UNKNOWN_TOXIC_ALCOHOL'>('METHANOL');
  const [visualDisturbanceOrPapilledema, setVisual] = useState<boolean>(true);
  const [akiOrCalciumOxalateCrystals, setAki] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/toxic-alcohol/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          measuredOsmolalityMosmKg,
          sodiumMeqL,
          chlorideMeqL,
          bicarbonateMeqL,
          glucoseMgDl,
          bunMgDl,
          ethanolMgDl,
          arterialPh,
          suspectedAgent,
          visualDisturbanceOrPapilledema,
          akiOrCalciumOxalateCrystals,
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
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#a855f7', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>⚗️</span> Phase 148: TOXIC-ALCOHOL-OSMOLAL-GAP (Fomepizole & EXTRIP Hemodialysis)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>MEAS. OSM</label>
              <input type="number" value={measuredOsmolalityMosmKg} onChange={e => setMeasOsm(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>Na (mEq)</label>
              <input type="number" value={sodiumMeqL} onChange={e => setNa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>Cl (mEq)</label>
              <input type="number" value={chlorideMeqL} onChange={e => setCl(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HCO3 (mEq)</label>
              <input type="number" value={bicarbonateMeqL} onChange={e => setHco3(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GLUCOSE</label>
              <input type="number" value={glucoseMgDl} onChange={e => setGluc(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BUN</label>
              <input type="number" value={bunMgDl} onChange={e => setBun(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ETHANOL</label>
              <input type="number" value={ethanolMgDl} onChange={e => setEtoh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ART. pH</label>
              <input type="number" step="0.01" value={arterialPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SUSPECTED AGENT</label>
              <select value={suspectedAgent} onChange={e => setAgent(e.target.value as any)} style={{ width: '100%', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }}>
                <option value="METHANOL">Methanol (Leucovorin Cofactor)</option>
                <option value="ETHYLENE_GLYCOL">Ethylene Glycol (Thiamine + Pyridoxine)</option>
                <option value="UNKNOWN_TOXIC_ALCOHOL">Unknown Toxic Alcohol (Dual Cofactors)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={visualDisturbanceOrPapilledema} onChange={e => setVisual(e.target.checked)} />
              Visual Disturbance / Snowstorm Vision
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={akiOrCalciumOxalateCrystals} onChange={e => setAki(e.target.checked)} />
              AKI / Calcium Oxalate Crystalluria
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'CALCULATING GAPS...' : 'COMPUTE OSMOLAL GAP, FOMEPIZOLE & EXTRIP HD'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>Toxic Alcohol Arbitration</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Osmolal / Anion Gap:</span>
                <span style={{ fontWeight: 'bold', color: result.osmolalGap >= 10 ? '#ef4444' : '#10b981' }}>
                  OG {result.osmolalGap} | AG {result.anionGap}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Fomepizole / EXTRIP HD:</span>
                <span style={{ fontWeight: 'bold', color: result.extripHemodialysisIndicated ? '#ef4444' : '#38bdf8' }}>
                  {result.fomepizoleLoadMg} mg IV | {result.extripHemodialysisIndicated ? 'STAT HD' : 'NO HD'}
                </span>
              </div>
              {result.toxicologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>⚗️ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter electrolytes and measured osmolality to calculate gaps and antidote dosing.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 149: LOCAL-ANESTHETIC-TOXICITY-LAST SUB-HUB
// ============================================================================
export const LocalAnestheticLastHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [offendingAnesthetic, setAgent] = useState<string>('Bupivacaine 0.5%');
  const [cnsProdromeOrSeizures, setCns] = useState<boolean>(true);
  const [cardiovascularCollapseOrArrhythmia, setCv] = useState<boolean>(true);
  const [standardEpinephrine1MgOrdered, setStdEpi] = useState<boolean>(true);
  const [vasopressinOrLidocaineOrCcbOrdered, setProhib] = useState<boolean>(false);
  const [propofolUsedForSeizure, setPropofol] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/local-anesthetic-last/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          cnsProdromeOrSeizures,
          cardiovascularCollapseOrArrhythmia,
          offendingAnesthetic,
          standardEpinephrine1MgOrdered,
          vasopressinOrLidocaineOrCcbOrdered,
          propofolUsedForSeizure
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
        <span>💉</span> Phase 149: LOCAL-ANESTHETIC-TOXICITY-LAST (ASRA 20% Lipid Rescue & Modified ACLS)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>OFFENDING ANESTHETIC</label>
              <input type="text" value={offendingAnesthetic} onChange={e => setAgent(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={cnsProdromeOrSeizures} onChange={e => setCns(e.target.checked)} />
              CNS Prodrome (Tinnitus / Metallic Taste) or Seizures
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={cardiovascularCollapseOrArrhythmia} onChange={e => setCv(e.target.checked)} />
              Cardiovascular Collapse / Refractory Arrhythmia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={standardEpinephrine1MgOrdered} onChange={e => setStdEpi(e.target.checked)} />
              Standard 1 mg Epinephrine Bolus Ordered (Hazard!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={vasopressinOrLidocaineOrCcbOrdered} onChange={e => setProhib(e.target.checked)} />
              Vasopressin / Lidocaine / CCB Ordered (Prohibited!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={propofolUsedForSeizure} onChange={e => setPropofol(e.target.checked)} />
              Propofol Ordered for Seizures (Avoid!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0891b2', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'CALCULATING LIPID RESCUE...' : 'ACTIVATE ASRA 20% LIPID RESCUE PROTOCOL'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#06b6d4' }}>ASRA LAST Resuscitation</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>20% Lipid Bolus:</span>
                <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>{result.lipidBolusMl} mL IV (2-3 min)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Max Epinephrine Bolus:</span>
                <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>&le; {result.maxEpinephrineBolusMcg} mcg (&le; 1 mcg/kg)</span>
              </div>
              {result.asraDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#cffafe', fontSize: '11px' }}>💉 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter patient weight and toxicity signs to compute ASRA lipid rescue dosing.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 150: ACUTE-ORBITAL-COMPARTMENT-CANTHOTOMY SUB-HUB
// ============================================================================
export const OrbitalCompartmentHub: React.FC = () => {
  const [intraocularPressureMmhg, setIop] = useState<number>(52);
  const [ischemiaMinutesElapsed, setIschemia] = useState<number>(35);
  const [relativeAfferentPupillaryDefect, setRapd] = useState<boolean>(true);
  const [tenseProptosisOrRockHardGlobe, setProptosis] = useState<boolean>(true);
  const [decreasedVisualAcuity, setVisionLoss] = useState<boolean>(true);
  const [globeRuptureSuspected, setRupture] = useState<boolean>(false);
  const [ctScanOrderedBeforeProcedure, setCtOrdered] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/orbital-compartment/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          intraocularPressureMmhg,
          relativeAfferentPupillaryDefect,
          tenseProptosisOrRockHardGlobe,
          decreasedVisualAcuity,
          globeRuptureSuspected,
          ischemiaMinutesElapsed,
          ctScanOrderedBeforeProcedure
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
        <span>👁️</span> Phase 150: ACUTE-ORBITAL-COMPARTMENT-CANTHOTOMY (90-Min Retinal Salvage)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>IOP (mmHg) [&gt;40]</label>
              <input type="number" value={intraocularPressureMmhg} onChange={e => setIop(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ISCHEMIA ELAPSED (min)</label>
              <input type="number" value={ischemiaMinutesElapsed} onChange={e => setIschemia(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={relativeAfferentPupillaryDefect} onChange={e => setRapd(e.target.checked)} />
              Relative Afferent Pupillary Defect (RAPD)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={tenseProptosisOrRockHardGlobe} onChange={e => setProptosis(e.target.checked)} />
              Tense Proptosis / Rock-Hard Globe
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={decreasedVisualAcuity} onChange={e => setVisionLoss(e.target.checked)} />
              Decreased Visual Acuity
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ctScanOrderedBeforeProcedure} onChange={e => setCtOrdered(e.target.checked)} />
              Orbital CT Ordered Prior to Canthotomy (Delay Hazard!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={globeRuptureSuspected} onChange={e => setRupture(e.target.checked)} />
              Suspected Open Globe Rupture (Contraindication!)
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING ORBITAL PRESSURE...' : 'EVALUATE LATERAL CANTHOTOMY & RETINAL WINDOW'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Ophthalmic Decompression Guard</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Retinal Salvage Window:</span>
                <span style={{ fontWeight: 'bold', color: result.remainingRetinalWindowMin <= 20 ? '#ef4444' : '#10b981' }}>
                  {result.remainingRetinalWindowMin} min remaining (of 90 min)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Lateral Canthotomy:</span>
                <span style={{ fontWeight: 'bold', color: result.immediateCanthotomyMandated ? '#ef4444' : '#10b981' }}>
                  {result.immediateCanthotomyMandated ? 'PERFORM STAT AT BEDSIDE' : 'MONITOR / CONTRAINDICATED'}
                </span>
              </div>
              {result.ophthalmicDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#a7f3d0', fontSize: '11px' }}>👁️ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter IOP and visual signs to evaluate emergent lateral canthotomy.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 15 MASTER HUB (150-PHASE MILESTONE)
// ============================================================================
export const ToxNstiOphthSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p146' | 'p147' | 'p148' | 'p149' | 'p150'>('p146');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>⚗️</span> Suite 15: Toxicology, NSTI, Refractory Withdrawal, LAST & Ophthalmic Salvage (Phases 146–150)
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          150-Phase Milestone: Necrotizing Fasciitis LRINEC, Refractory DTs Phenobarbital, Toxic Alcohol Osmolal Gap, ASRA LAST 20% Lipid Rescue, and Orbital Compartment Lateral Canthotomy.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p146', label: '🔪 Phase 146: NSTI-LRINEC', color: '#ef4444' },
          { id: 'p147', label: '🧠 Phase 147: ETOH-PHENOBARB', color: '#f59e0b' },
          { id: 'p148', label: '⚗️ Phase 148: TOXIC-ALCOHOL', color: '#a855f7' },
          { id: 'p149', label: '💉 Phase 149: ASRA-LAST', color: '#06b6d4' },
          { id: 'p150', label: '👁️ Phase 150: ORBITAL-OCS', color: '#10b981' }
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
        {activeTab === 'p146' && <NecrotizingFasciitisHub />}
        {activeTab === 'p147' && <AlcoholWithdrawalHub />}
        {activeTab === 'p148' && <ToxicAlcoholHub />}
        {activeTab === 'p149' && <LocalAnestheticLastHub />}
        {activeTab === 'p150' && <OrbitalCompartmentHub />}
      </div>
    </div>
  );
};

export default ToxNstiOphthSuiteHub;
