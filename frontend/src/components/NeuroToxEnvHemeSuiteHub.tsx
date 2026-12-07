import React, { useState } from 'react';

// ============================================================================
// PHASE 156: BACTERIAL-MENINGITIS-EMPIRIC-DEX SUB-HUB
// ============================================================================
export const BacterialMeningitisHub: React.FC = () => {
  const [ageYears, setAge] = useState<number>(62);
  const [gcsScore, setGcs] = useState<number>(9);
  const [immunocompromisedOrPregnant, setImmuno] = useState<boolean>(false);
  const [postNeurosurgeryOrCsfShunt, setShunt] = useState<boolean>(false);
  const [focalNeuroDeficitOrPapilledemaOrSeizure, setFocal] = useState<boolean>(true);
  const [antibioticsHeldPendingLpOrCt, setHeld] = useState<boolean>(true);
  const [dexamethasoneGivenBeforeOrWithAbx, setDex] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/bacterial-meningitis/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          ageYears,
          immunocompromisedOrPregnant,
          postNeurosurgeryOrCsfShunt,
          focalNeuroDeficitOrPapilledemaOrSeizure,
          gcsScore,
          antibioticsHeldPendingLpOrCt,
          dexamethasoneGivenBeforeOrWithAbx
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
        <span>🧠</span> Phase 156: BACTERIAL-MENINGITIS-EMPIRIC-DEX (IDSA Timing & Listeria Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>AGE (yrs) [&gt;50 Listeria]</label>
              <input type="number" value={ageYears} onChange={e => setAge(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>GCS SCORE (3-15)</label>
              <input type="number" value={gcsScore} onChange={e => setGcs(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={focalNeuroDeficitOrPapilledemaOrSeizure} onChange={e => setFocal(e.target.checked)} />
              Focal Neuro Deficit / Papilledema / New Seizure
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={immunocompromisedOrPregnant} onChange={e => setImmuno(e.target.checked)} />
              Immunocompromised or Pregnant (Add Ampicillin)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={postNeurosurgeryOrCsfShunt} onChange={e => setShunt(e.target.checked)} />
              Post-Neurosurgery / CSF Shunt (Pseudomonas)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={antibioticsHeldPendingLpOrCt} onChange={e => setHeld(e.target.checked)} />
              Antibiotics Held Pending CT/LP (Delay Hazard!)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={dexamethasoneGivenBeforeOrWithAbx} onChange={e => setDex(e.target.checked)} />
              Dexamethasone 10 mg IV Given Before/With Antibiotics
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#e11d48', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING IDSA PROTOCOL...' : 'VERIFY EMPIRIC MENINGITIS & DEXAMETHASONE SEQUENCE'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f43f5e' }}>IDSA Meningitis Guard</h4>
          {result ? (
            <div>
              <div style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '6px', color: '#fda4af', fontWeight: 'bold', fontSize: '11px' }}>
                💊 {result.empiricRegimen}
              </div>
              {result.neuroInfectiousDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fecdd3', fontSize: '11px' }}>🧠 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter age, GCS, and timing flags to enforce IDSA meningitis guardrails.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 157: ACETAMINOPHEN-RUMACK-MATTHEW SUB-HUB
// ============================================================================
export const AcetaminophenNomogramHub: React.FC = () => {
  const [hoursPostIngestion, setHours] = useState<number>(8);
  const [measuredApapUgMl, setApap] = useState<number>(210);
  const [patientWeightKg, setWeight] = useState<number>(80);
  const [suspectedIngestionGrams, setGrams] = useState<number>(32);
  const [arterialPh, setPh] = useState<number>(7.24);
  const [inr, setInr] = useState<number>(3.2);
  const [creatinineMgDl, setCr] = useState<number>(1.8);
  const [encephalopathyGrade, setEnceph] = useState<0 | 1 | 2 | 3 | 4>(1);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/acetaminophen-nomogram/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          hoursPostIngestion,
          measuredApapUgMl,
          patientWeightKg,
          arterialPh,
          inr,
          creatinineMgDl,
          encephalopathyGrade,
          suspectedIngestionGrams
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
        <span>💊</span> Phase 157: ACETAMINOPHEN-RUMACK-MATTHEW (Nomogram, NAC & King's College)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HOURS (4-24h)</label>
              <input type="number" step="0.5" value={hoursPostIngestion} onChange={e => setHours(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>APAP (µg/mL)</label>
              <input type="number" value={measuredApapUgMl} onChange={e => setApap(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>DOSE (grams)</label>
              <input type="number" value={suspectedIngestionGrams} onChange={e => setGrams(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ART. pH</label>
              <input type="number" step="0.01" value={arterialPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>INR</label>
              <input type="number" step="0.1" value={inr} onChange={e => setInr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CREATININE</label>
              <input type="number" step="0.1" value={creatinineMgDl} onChange={e => setCr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HE GRADE (0-4)</label>
              <input type="number" min={0} max={4} value={encephalopathyGrade} onChange={e => setEnceph(Number(e.target.value) as any)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'COMPUTING NOMOGRAM...' : 'EVALUATE RUMACK-MATTHEW & NAC PROTOCOL'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#f59e0b' }}>Hepatotoxicity & NAC Decision</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Nomogram Cutoff:</span>
                <span style={{ fontWeight: 'bold', color: result.nacIndicated ? '#ef4444' : '#10b981' }}>
                  {result.nomogramThresholdUgMl} µg/mL (NAC Load: {result.nacLoadDoseMg} mg)
                </span>
              </div>
              {result.hepatotoxDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#fde68a', fontSize: '11px' }}>💊 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter time post-ingestion and APAP level to compute exact Rumack-Matthew threshold.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 158: CARBON-MONOXIDE-HBOT-TRIAGE SUB-HUB
// ============================================================================
export const CarbonMonoxideHbotHub: React.FC = () => {
  const [cohbPercentage, setCohb] = useState<number>(22);
  const [arterialPh, setPh] = useState<number>(7.32);
  const [isPregnant, setPregnant] = useState<boolean>(true);
  const [lossOfConsciousnessOrSyncope, setLoc] = useState<boolean>(false);
  const [neurologicDeficitOrConfusion, setNeuro] = useState<boolean>(false);
  const [myocardialIschemiaOrElevatedTroponin, setCardiac] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/carbon-monoxide/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          cohbPercentage,
          isPregnant,
          lossOfConsciousnessOrSyncope,
          neurologicDeficitOrConfusion,
          myocardialIschemiaOrElevatedTroponin,
          arterialPh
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
        <span>💨</span> Phase 158: CARBON-MONOXIDE-HBOT-TRIAGE (COHb Half-Life & Pregnancy HBOT)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>COHb (%)</label>
              <input type="number" step="0.5" value={cohbPercentage} onChange={e => setCohb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ART. pH</label>
              <input type="number" step="0.01" value={arterialPh} onChange={e => setPh(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={isPregnant} onChange={e => setPregnant(e.target.checked)} />
              Pregnant (HBOT threshold drops to &ge; 15% COHb)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={lossOfConsciousnessOrSyncope} onChange={e => setLoc(e.target.checked)} />
              Loss of Consciousness / Syncope
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={neurologicDeficitOrConfusion} onChange={e => setNeuro(e.target.checked)} />
              Neurologic Deficit / Confusion / Cerebellar Signs
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={myocardialIschemiaOrElevatedTroponin} onChange={e => setCardiac(e.target.checked)} />
              Myocardial Ischemia / Elevated Troponin
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'TRIAGING HBOT...' : 'EVALUATE HBOT INDICATIONS & COHb KINETICS'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#38bdf8' }}>Hyperbaric Triage Status</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>HBOT Chamber:</span>
                <span style={{ fontWeight: 'bold', color: result.hbotMandated ? '#ef4444' : '#10b981' }}>
                  {result.hbotMandated ? 'MANDATED STAT (t1/2 = 23m)' : '100% NRB O2 (t1/2 = 75m)'}
                </span>
              </div>
              {result.coToxicologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#bae6fd', fontSize: '11px' }}>💨 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter COHb % and clinical red flags to determine emergent HBOT referral.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 159: TESTICULAR-TORSION-TWIST-SALVAGE SUB-HUB
// ============================================================================
export const TesticularTorsionHub: React.FC = () => {
  const [onsetHoursElapsed, setHours] = useState<number>(3.5);
  const [testicularSwelling, setSwelling] = useState<boolean>(true);
  const [hardTesticle, setHard] = useState<boolean>(true);
  const [absentCremastericReflex, setCremasteric] = useState<boolean>(true);
  const [nauseaOrVomiting, setNausea] = useState<boolean>(true);
  const [highRidingTestis, setHighRiding] = useState<boolean>(false);
  const [ultrasoundOrderedBeforeUrology, setUsDelay] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/testicular-torsion/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          testicularSwelling,
          hardTesticle,
          absentCremastericReflex,
          nauseaOrVomiting,
          highRidingTestis,
          onsetHoursElapsed,
          ultrasoundOrderedBeforeUrology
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
        <span>⏱️</span> Phase 159: TESTICULAR-TORSION-TWIST-SALVAGE (TWIST Score & No-US-Delay)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>ONSET HOURS ELAPSED (6h Golden Window)</label>
            <input type="number" step="0.5" value={onsetHoursElapsed} onChange={e => setHours(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={testicularSwelling} onChange={e => setSwelling(e.target.checked)} />
              Testicular Swelling (+2)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={hardTesticle} onChange={e => setHard(e.target.checked)} />
              Hard Testicle (+2)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={absentCremastericReflex} onChange={e => setCremasteric(e.target.checked)} />
              Absent Cremasteric Reflex (+1)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={nauseaOrVomiting} onChange={e => setNausea(e.target.checked)} />
              Nausea / Vomiting (+1)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={highRidingTestis} onChange={e => setHighRiding(e.target.checked)} />
              High-Riding Testis (+1)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={ultrasoundOrderedBeforeUrology} onChange={e => setUsDelay(e.target.checked)} />
              Ultrasound Ordered Before OR
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'SCORING TWIST...' : 'CALCULATE TWIST & SALVAGE PROBABILITY'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#a855f7' }}>Urologic Salvage Decision</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>TWIST / Est. Salvage:</span>
                <span style={{ fontWeight: 'bold', color: result.twistScore >= 5 ? '#ef4444' : '#38bdf8' }}>
                  {result.twistScore}/7 | ~{result.estimatedSalvagePct}% Viability
                </span>
              </div>
              {result.urologyDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#e9d5ff', fontSize: '11px' }}>⏱️ {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Score TWIST exam findings and ischemia time to bypass unnecessary imaging delays.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 160: SICKLE-CELL-ACUTE-CHEST-EXCHANGE SUB-HUB
// ============================================================================
export const SickleCellAcsHub: React.FC = () => {
  const [hemoglobinGDl, setHb] = useState<number>(9.2);
  const [targetHbOrderedGDl, setTargetHb] = useState<number>(11.5);
  const [spo2Pct, setSpo2] = useState<number>(87);
  const [multilobarInfiltrates, setMultilobar] = useState<boolean>(true);
  const [priorSimpleTransfusionFailed, setFailedSimple] = useState<boolean>(false);
  const [rapidHemoglobinDrop, setRapidDrop] = useState<boolean>(false);
  const [severeHypoxemiaOrIntubated, setSevere] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/sickle-cell-acs/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          hemoglobinGDl,
          targetHbOrderedGDl,
          spo2Pct,
          multilobarInfiltrates,
          priorSimpleTransfusionFailed,
          rapidHemoglobinDrop,
          severeHypoxemiaOrIntubated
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
        <span>🩸</span> Phase 160: SICKLE-CELL-ACUTE-CHEST-EXCHANGE (Erythrocytapheresis & Hyperviscosity Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CURRENT Hb</label>
              <input type="number" step="0.1" value={hemoglobinGDl} onChange={e => setHb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>TARGET Hb</label>
              <input type="number" step="0.1" value={targetHbOrderedGDl} onChange={e => setTargetHb(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SpO2 (%)</label>
              <input type="number" value={spo2Pct} onChange={e => setSpo2(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={multilobarInfiltrates} onChange={e => setMultilobar(e.target.checked)} />
              Multilobar Pulmonary Infiltrates
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeHypoxemiaOrIntubated} onChange={e => setSevere(e.target.checked)} />
              Severe Hypoxemia / Mechanical Vent
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={priorSimpleTransfusionFailed} onChange={e => setFailedSimple(e.target.checked)} />
              Failed Prior Simple Transfusion
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc', cursor: 'pointer' }}>
              <input type="checkbox" checked={rapidHemoglobinDrop} onChange={e => setRapidDrop(e.target.checked)} />
              Rapid Hemoglobin Drop
            </label>
          </div>

          <button onClick={handleEvaluate} disabled={isLoading} style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, width: '100%' }}>
            {isLoading ? 'EVALUATING ACS...' : 'ARBITRATE RED CELL EXCHANGE vs SIMPLE TRANSFUSION'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', fontSize: '12px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#10b981' }}>Acute Chest Syndrome Protocol</h4>
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Transfusion Modality:</span>
                <span style={{ fontWeight: 'bold', color: result.exchangeTransfusionIndicated ? '#ef4444' : '#38bdf8' }}>
                  {result.exchangeTransfusionIndicated ? 'AUTOMATED EXCHANGE (HbS <30%)' : 'SIMPLE PRBC (Hb 9-10)'}
                </span>
              </div>
              {result.hematologyAcsDirectives.map((d: string, i: number) => (
                <div key={i} style={{ backgroundColor: '#1e293b', padding: '6px', borderRadius: '4px', marginBottom: '4px', color: '#a7f3d0', fontSize: '11px' }}>🩸 {d}</div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>Enter hemoglobin and respiratory status to select exchange vs simple transfusion.</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUITE 17 MASTER HUB
// ============================================================================
export const NeuroToxEnvHemeSuiteHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'p156' | 'p157' | 'p158' | 'p159' | 'p160'>('p156');

  return (
    <div style={{ padding: '20px', backgroundColor: '#0b0f19', color: '#f8fafc', minHeight: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🧠</span> Suite 17: Neuro-Infectious, Acute Toxicology, Environmental, Urologic & Hematologic Crises
        </h2>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
          IDSA Bacterial Meningitis Guard, Rumack-Matthew APAP Nomogram, CO HBOT Triage, Testicular Torsion TWIST Salvage, and Sickle Cell Acute Chest Exchange (Phases 156–160).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'p156', label: '🧠 Phase 156: MENINGITIS-DEX', color: '#f43f5e' },
          { id: 'p157', label: '💊 Phase 157: APAP-NOMOGRAM', color: '#f59e0b' },
          { id: 'p158', label: '💨 Phase 158: CO-HBOT-TRIAGE', color: '#38bdf8' },
          { id: 'p159', label: '⏱️ Phase 159: TORSION-TWIST', color: '#a855f7' },
          { id: 'p160', label: '🩸 Phase 160: SICKLE-ACS', color: '#10b981' }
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
        {activeTab === 'p156' && <BacterialMeningitisHub />}
        {activeTab === 'p157' && <AcetaminophenNomogramHub />}
        {activeTab === 'p158' && <CarbonMonoxideHbotHub />}
        {activeTab === 'p159' && <TesticularTorsionHub />}
        {activeTab === 'p160' && <SickleCellAcsHub />}
      </div>
    </div>
  );
};

export default NeuroToxEnvHemeSuiteHub;
