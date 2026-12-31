import React, { useState } from 'react';

// ============================================================================
// PHASE 216: TOXIC-MEGACOLON-GUARD SUB-HUB
// ============================================================================
export const ToxicMegacolonGuardHub: React.FC = () => {
  const [transverseColonDiameterCm, setColonCm] = useState<number>(7.4);
  const [systemicToxicityPresent, setTox] = useState<boolean>(true);
  const [suspectedFulminantCdiff, setCdiff] = useState<boolean>(true);
  const [ileusPresent, setIleus] = useState<boolean>(true);
  const [freeAirOrPeritonitisPresent, setFreeAir] = useState<boolean>(true);
  const [antimotilityOrOpioidOrdered, setAntimotil] = useState<boolean>(true);
  const [fullColonoscopyOrBariumEnemaOrdered, setScope] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/toxic-megacolon/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          transverseColonDiameterCm,
          systemicToxicityPresent,
          suspectedFulminantCdiff,
          ileusPresent,
          freeAirOrPeritonitisPresent,
          antimotilityOrOpioidOrdered,
          fullColonoscopyOrBariumEnemaOrdered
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
        <span>🚨</span> Phase 216: TOXIC-MEGACOLON-GUARD (Colon &ge;6 cm &amp; Antimotility Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>TRANSVERSE COLON DIAMETER (cm)</label>
            <input type="number" step="0.1" value={transverseColonDiameterCm} onChange={e => setColonCm(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={systemicToxicityPresent} onChange={e => setTox(e.target.checked)} />
              Systemic Toxicity (Fever / HR &gt;120 / WBC)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={suspectedFulminantCdiff} onChange={e => setCdiff(e.target.checked)} />
              Fulminant C. difficile Colitis
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={ileusPresent} onChange={e => setIleus(e.target.checked)} />
              Ileus Present (Vancomycin Enema)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={freeAirOrPeritonitisPresent} onChange={e => setFreeAir(e.target.checked)} />
              Free Air / Peritonitis (Colectomy)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={antimotilityOrOpioidOrdered} onChange={e => setAntimotil(e.target.checked)} />
              Loperamide / Opioids Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={fullColonoscopyOrBariumEnemaOrdered} onChange={e => setScope(e.target.checked)} />
              Full Colonoscopy / Barium Enema Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Megacolon...' : 'Run Toxic Megacolon Perforation Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>Colectomy: {result.statSubtotalColectomyMandated ? 'STAT OR' : 'Monitor'}</span>
                <span style={{ color: result.antimotilityOpioidBlock ? '#ef4444' : '#22c55e' }}>
                  Rupture Blocks: {result.antimotilityOpioidBlock || result.colonoscopyBariumBlock ? 'ACTIVE' : 'Clear'}
                </span>
              </div>
              {result.megacolonDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Orchestrate fulminant C. diff / IBD therapy and block antimotility agents or full colonoscopy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 217: ACUTE-INTERMITTENT-PORPHYRIA SUB-HUB
// ============================================================================
export const AcuteIntermittentPorphyriaHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(65);
  const [elevatedUrinePbgOrKnownAip, setPbg] = useState<boolean>(true);
  const [severeNeurovisceralPainOrHyponatremiaOrNeuropathy, setPain] = useState<boolean>(true);
  const [heminDelayedOrPending, setPending] = useState<boolean>(true);
  const [porphyrinogenicDrugOrdered, setPorpDrug] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/acute-porphyria/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          elevatedUrinePbgOrKnownAip,
          severeNeurovisceralPainOrHyponatremiaOrNeuropathy,
          heminDelayedOrPending,
          porphyrinogenicDrugOrdered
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
        <span>🧬</span> Phase 217: ACUTE-INTERMITTENT-PORPHYRIA (IV Hemin &amp; ALAS1 Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
            <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={elevatedUrinePbgOrKnownAip} onChange={e => setPbg(e.target.checked)} />
              Elevated Urine PBG / Known AIP
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={severeNeurovisceralPainOrHyponatremiaOrNeuropathy} onChange={e => setPain(e.target.checked)} />
              Neurovisceral Pain / SIADH / Neuropathy
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', cursor: 'pointer' }}>
              <input type="checkbox" checked={heminDelayedOrPending} onChange={e => setPending(e.target.checked)} />
              IV Hemin Pending (D10W Bridge)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={porphyrinogenicDrugOrdered} onChange={e => setPorpDrug(e.target.checked)} />
              Sulfonamide / Phenytoin / Metoclopramide
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#a855f7', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Porphyria...' : 'Run Acute Porphyria Hemin & Drug Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#a855f7' }}>IV Hemin: {result.heminDoseMg} mg/day</span>
                <span style={{ color: result.porphyrinogenicDrugBlock ? '#ef4444' : '#22c55e' }}>
                  ALAS1 Block: {result.porphyrinogenicDrugBlock ? 'STOP DRUG' : 'Safe'}
                </span>
              </div>
              {result.porphyriaDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #a855f7' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Calculate 4 mg/kg IV Hemin in Albumin, bridge with D10W, and block porphyrinogenic ALAS1 inducers.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 218: TETANUS-HTIG-SPASM-GUARD SUB-HUB
// ============================================================================
export const TetanusHtigSpasmGuardHub: React.FC = () => {
  const [trismusOrOpisthotonusOrReflexSpasms, setSpasms] = useState<boolean>(true);
  const [autonomicStormOrLaryngospasmPresent, setStorm] = useState<boolean>(true);
  const [penicillinGOrdered, setPenG] = useState<boolean>(true);
  const [htigAndVaccineSameSiteOrdered, setSameSite] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/tetanus-htig/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          trismusOrOpisthotonusOrReflexSpasms,
          autonomicStormOrLaryngospasmPresent,
          penicillinGOrdered,
          htigAndVaccineSameSiteOrdered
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
        <span>💉</span> Phase 218: TETANUS-HTIG-SPASM-GUARD (HTIG 500 IU &amp; Penicillin GABA Caution)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={trismusOrOpisthotonusOrReflexSpasms} onChange={e => setSpasms(e.target.checked)} />
              Trismus / Opisthotonus / Reflex Spasms
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={autonomicStormOrLaryngospasmPresent} onChange={e => setStorm(e.target.checked)} />
              Autonomic Storm / Laryngospasm
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={penicillinGOrdered} onChange={e => setPenG(e.target.checked)} />
              IV Penicillin G Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={htigAndVaccineSameSiteOrdered} onChange={e => setSameSite(e.target.checked)} />
              HTIG &amp; Tdap Ordered Same Site
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Tetanus...' : 'Run Tetanus HTIG & Airway Spasm Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>HTIG 500 IU: {result.htig500IuMandated ? 'STAT IM' : 'No'}</span>
                <span style={{ color: '#38bdf8' }}>Tracheostomy: {result.earlyTracheostomyAlert ? 'EARLY PLAN' : 'No'}</span>
              </div>
              {result.tetanusDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('CAUTION') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce HTIG 500 IU + Metronidazole + IV MgSO4/Benzos and flag Penicillin GABA-A antagonism.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 219: HIGH-ALTITUDE-HACE-HAPE SUB-HUB
// ============================================================================
export const HighAltitudeHaceHapeHub: React.FC = () => {
  const [altitudeMeters, setAlt] = useState<number>(4200);
  const [truncalAtaxiaOrEncephalopathy, setHace] = useState<boolean>(true);
  const [dyspneaAtRestOrPinkFrothySputumOrCrackles, setHape] = useState<boolean>(true);
  const [furosemideDiureticOrderedForHape, setLasix] = useState<boolean>(true);
  const [continuedAscentOrStayingAtAltitudePlanned, setAscend] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/high-altitude/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          altitudeMeters,
          truncalAtaxiaOrEncephalopathy,
          dyspneaAtRestOrPinkFrothySputumOrCrackles,
          furosemideDiureticOrderedForHape,
          continuedAscentOrStayingAtAltitudePlanned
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
        <span>🏔️</span> Phase 219: HIGH-ALTITUDE-HACE-HAPE (STAT Descent &amp; Furosemide Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>ALTITUDE (meters)</label>
            <input type="number" step="100" value={altitudeMeters} onChange={e => setAlt(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={truncalAtaxiaOrEncephalopathy} onChange={e => setHace(e.target.checked)} />
              HACE: Truncal Ataxia / Encephalopathy
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={dyspneaAtRestOrPinkFrothySputumOrCrackles} onChange={e => setHape(e.target.checked)} />
              HAPE: Dyspnea at Rest / Frothy Sputum
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={furosemideDiureticOrderedForHape} onChange={e => setLasix(e.target.checked)} />
              Furosemide Ordered for HAPE
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={continuedAscentOrStayingAtAltitudePlanned} onChange={e => setAscend(e.target.checked)} />
              Staying at Altitude / Ascending
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Altitude...' : 'Run HACE / HAPE Descent & Vasodilator Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#38bdf8' }}>Descent: {result.immediateDescentMandated ? 'STAT NOW' : 'Halt Ascent'}</span>
                <span style={{ color: result.hapeFurosemideBlock ? '#ef4444' : '#22c55e' }}>
                  Lasix Block: {result.hapeFurosemideBlock ? 'CANCEL' : 'Clear'}
                </span>
              </div>
              {result.altitudeDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #38bdf8' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Mandate immediate descent + O2, Dexamethasone (HACE), Nifedipine (HAPE), and block Furosemide.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 220: PEDIATRIC-INTUSSUSCEPTION SUB-HUB
// ============================================================================
export const PediatricIntussusceptionHub: React.FC = () => {
  const [patientAgeMonths, setAgeMo] = useState<number>(78);
  const [targetSignOnUltrasoundOrCurrantJelly, setTarget] = useState<boolean>(true);
  const [peritonitisOrFreeAirOrRefractoryShock, setPerf] = useState<boolean>(true);
  const [pneumaticOrHydrostaticEnemaOrdered, setEnema] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/pediatric-intussusception/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientAgeMonths,
          targetSignOnUltrasoundOrCurrantJelly,
          peritonitisOrFreeAirOrRefractoryShock,
          pneumaticOrHydrostaticEnemaOrdered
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
        <span>👶</span> Phase 220: PEDIATRIC-INTUSSUSCEPTION (Enema Perforation Block &amp; Lead Point)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>PATIENT AGE (months)</label>
            <input type="number" value={patientAgeMonths} onChange={e => setAgeMo(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={targetSignOnUltrasoundOrCurrantJelly} onChange={e => setTarget(e.target.checked)} />
              US Target Sign / Currant-Jelly Stool
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={peritonitisOrFreeAirOrRefractoryShock} onChange={e => setPerf(e.target.checked)} />
              Peritonitis / Free Air / Refractory Shock
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={pneumaticOrHydrostaticEnemaOrdered} onChange={e => setEnema(e.target.checked)} />
              Pneumatic / Hydrostatic Enema Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#22c55e', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Intussusception...' : 'Run Pediatric Intussusception Reduction Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#22c55e' }}>{result.statPedsSurgeryMandated ? 'STAT PEDS SURGERY OR' : 'Air Enema Eligible'}</span>
                <span style={{ color: result.enemaPerforationBlock ? '#ef4444' : '#38bdf8' }}>
                  Enema Block: {result.enemaPerforationBlock ? 'CANCEL ENEMA' : 'Clear'}
                </span>
              </div>
              {result.intussusceptionDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #22c55e' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Guard pneumatic reduction against perforation/shock and flag pathologic lead points in age &gt; 5 years.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 29 HUB (PHASES 216–220)
// ============================================================================
export const MegacolonPorphyriaTetanusAltitudeIntussusSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'mega' | 'aip' | 'tet' | 'alt' | 'intussus'>('mega');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          🏔️ Suite 29: Toxic Megacolon, Porphyria, Tetanus, HACE/HAPE &amp; Intussusception (Phases 216–220)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          High-acuity GI surgical, metabolic-genetic, infectious neuro-spasm, wilderness altitude, and pediatric surgical guardrails.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'mega', label: '🚨 P216: Toxic Megacolon' },
            { id: 'aip', label: '🧬 P217: Acute Porphyria' },
            { id: 'tet', label: '💉 P218: Tetanus HTIG' },
            { id: 'alt', label: '🏔️ P219: HACE / HAPE' },
            { id: 'intussus', label: '👶 P220: Intussusception' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #14b8a6' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#134e4a' : '#1e293b',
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

      {activeSubTab === 'mega' && <ToxicMegacolonGuardHub />}
      {activeSubTab === 'aip' && <AcuteIntermittentPorphyriaHub />}
      {activeSubTab === 'tet' && <TetanusHtigSpasmGuardHub />}
      {activeSubTab === 'alt' && <HighAltitudeHaceHapeHub />}
      {activeSubTab === 'intussus' && <PediatricIntussusceptionHub />}
    </div>
  );
};
