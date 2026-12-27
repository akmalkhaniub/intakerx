import React, { useState } from 'react';

// ============================================================================
// PHASE 211: CEREBRAL-VENOUS-SINUS-THROMBOSIS SUB-HUB
// ============================================================================
export const CerebralVenousSinusThrombosisHub: React.FC = () => {
  const [ctvOrMrvConfirmedCvst, setCvst] = useState<boolean>(true);
  const [venousHemorrhagicInfarctOnCt, setIch] = useState<boolean>(true);
  const [anticoagulationWithheldDueToHemorrhage, setWithheld] = useState<boolean>(true);
  const [midlineShiftOrHerniationOrGcsLe8, setHerniation] = useState<boolean>(true);
  const [routineSteroidsOrderedWithoutVasculitis, setSteroids] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/cvst-anticoag/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          ctvOrMrvConfirmedCvst,
          venousHemorrhagicInfarctOnCt,
          anticoagulationWithheldDueToHemorrhage,
          midlineShiftOrHerniationOrGcsLe8,
          routineSteroidsOrderedWithoutVasculitis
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
        <span>🧠</span> Phase 211: CEREBRAL-VENOUS-SINUS-THROMBOSIS (Heparin Despite ICH Guard)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={ctvOrMrvConfirmedCvst} onChange={e => setCvst(e.target.checked)} />
              CTV / MRV Confirmed CVST
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={venousHemorrhagicInfarctOnCt} onChange={e => setIch(e.target.checked)} />
              Venous Hemorrhagic Infarct on CT
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={anticoagulationWithheldDueToHemorrhage} onChange={e => setWithheld(e.target.checked)} />
              Heparin Withheld Due to Venous ICH
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={midlineShiftOrHerniationOrGcsLe8} onChange={e => setHerniation(e.target.checked)} />
              Midline Shift / Herniation / GCS &le; 8
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={routineSteroidsOrderedWithoutVasculitis} onChange={e => setSteroids(e.target.checked)} />
              Routine Steroids Ordered (No Vasculitis)
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating CVST...' : 'Run CVST Anticoagulation & Hemicraniectomy Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ef4444' }}>STAT Heparin/LMWH: {result.therapeuticHeparinMandated ? 'MANDATED' : 'Pending CTV'}</span>
                <span style={{ color: '#38bdf8' }}>Hemicraniectomy: {result.hemicraniectomyAlert ? 'STAT NSG' : 'No'}</span>
              </div>
              {result.cvstDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce therapeutic anticoagulation even with venous ICH and trigger hemicraniectomy for herniation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 212: LEAD-ENCEPHALOPATHY-CHELATION SUB-HUB
// ============================================================================
export const LeadEncephalopathyChelationHub: React.FC = () => {
  const [bloodLeadLevelMcgDl, setBll] = useState<number>(86);
  const [isPediatricPatient, setPeds] = useState<boolean>(true);
  const [encephalopathyOrPapilledemaPresent, setEnceph] = useState<boolean>(true);
  const [edtaOrderedBeforeOrWithoutBal, setEdtaFirst] = useState<boolean>(true);
  const [peanutAllergyOrG6pdDeficiency, setPeanut] = useState<boolean>(true);
  const [lumbarPunctureOrdered, setLp] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/lead-chelation/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          bloodLeadLevelMcgDl,
          isPediatricPatient,
          encephalopathyOrPapilledemaPresent,
          edtaOrderedBeforeOrWithoutBal,
          peanutAllergyOrG6pdDeficiency,
          lumbarPunctureOrdered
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
        <span>⚗️</span> Phase 212: LEAD-ENCEPHALOPATHY-CHELATION (BAL-Before-EDTA &amp; LP Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>BLOOD LEAD LEVEL (mcg/dL)</label>
            <input type="number" value={bloodLeadLevelMcgDl} onChange={e => setBll(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={isPediatricPatient} onChange={e => setPeds(e.target.checked)} />
              Pediatric Patient (&ge;70 threshold)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={encephalopathyOrPapilledemaPresent} onChange={e => setEnceph(e.target.checked)} />
              Encephalopathy / Papilledema
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={edtaOrderedBeforeOrWithoutBal} onChange={e => setEdtaFirst(e.target.checked)} />
              CaNa2EDTA Ordered Before BAL
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fb923c', cursor: 'pointer' }}>
              <input type="checkbox" checked={peanutAllergyOrG6pdDeficiency} onChange={e => setPeanut(e.target.checked)} />
              Peanut Allergy / G6PD Deficiency
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={lumbarPunctureOrdered} onChange={e => setLp(e.target.checked)} />
              Lumbar Puncture Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#f97316', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating Lead Toxicity...' : 'Run Lead Encephalopathy Sequential Chelation Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#f97316' }}>BAL + EDTA: {result.dualBalEdtaMandated ? 'SEQUENTIAL 4h' : 'No'}</span>
                <span style={{ color: result.edtaBeforeBalBlock ? '#ef4444' : '#22c55e' }}>
                  EDTA-First Block: {result.edtaBeforeBalBlock ? 'BLOCKED' : 'Safe'}
                </span>
              </div>
              {result.leadDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #f97316' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Enforce IM Dimercaprol (BAL) 4 hours before CaNa2EDTA and block LP herniation in lead encephalopathy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 213: PERIPARTUM-CARDIOMYOPATHY SUB-HUB
// ============================================================================
export const PeripartumCardiomyopathyHub: React.FC = () => {
  const [lvefPct, setLvef] = useState<number>(22);
  const [stillPregnantAntepartum, setPregnant] = useState<boolean>(true);
  const [aceiArbArniOrMraOrdered, setTeratogen] = useState<boolean>(true);
  const [bromocriptineOrdered, setBromo] = useState<boolean>(true);
  const [cardiogenicShockPresent, setShock] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/peripartum-cardiomyopathy/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          lvefPct,
          stillPregnantAntepartum,
          aceiArbArniOrMraOrdered,
          bromocriptineOrdered,
          cardiogenicShockPresent
        })
      });
      if (res.ok) setResult(await res.json());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '16px', borderRadius: '8px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#ec4899', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>🫀</span> Phase 213: PERIPARTUM-CARDIOMYOPATHY (Teratogen Block &amp; Anticoagulation)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'block', color: '#94a3b8' }}>LVEF (%)</label>
            <input type="number" value={lvefPct} onChange={e => setLvef(Number(e.target.value))} style={{ width: '160px', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={stillPregnantAntepartum} onChange={e => setPregnant(e.target.checked)} />
              Still Pregnant (Antepartum)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={aceiArbArniOrMraOrdered} onChange={e => setTeratogen(e.target.checked)} />
              ACEi / ARB / ARNI / MRA Ordered
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', cursor: 'pointer' }}>
              <input type="checkbox" checked={bromocriptineOrdered} onChange={e => setBromo(e.target.checked)} />
              Bromocriptine Ordered (BOARD)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={cardiogenicShockPresent} onChange={e => setShock(e.target.checked)} />
              Cardiogenic Shock Present
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#ec4899', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating PPCM...' : 'Run Peripartum Cardiomyopathy Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#ec4899' }}>Anticoag: {result.anticoagulationMandated ? 'MANDATED' : 'No'}</span>
                <span style={{ color: result.teratogenicGdmtBlock ? '#ef4444' : '#22c55e' }}>
                  Teratogen Block: {result.teratogenicGdmtBlock ? 'STOP ACEi/ARB' : 'Safe'}
                </span>
              </div>
              {result.ppcmDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #ec4899' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Block teratogenic RAAS inhibitors antepartum, enforce LVEF &le;35% / Bromocriptine anticoagulation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 214: SPONTANEOUS-BACTERIAL-PERITONITIS SUB-HUB
// ============================================================================
export const SpontaneousBacterialPeritonitisHub: React.FC = () => {
  const [patientWeightKg, setWeight] = useState<number>(70);
  const [asciticPmnCount, setPmn] = useState<number>(640);
  const [serumBilirubinMgDl, setBil] = useState<number>(5.4);
  const [serumCreatinineMgDl, setCr] = useState<number>(1.8);
  const [serumBunMgDl, setBun] = useState<number>(38);
  const [systolicBpMmHg, setSbp] = useState<number>(86);
  const [serumSodiumMeqL, setNa] = useState<number>(126);
  const [runyonCriteriaCount, setRunyon] = useState<number>(2);
  const [nsbbContinuedActive, setNsbb] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/sbp-albumin/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          patientWeightKg,
          asciticPmnCount,
          serumBilirubinMgDl,
          serumCreatinineMgDl,
          serumBunMgDl,
          systolicBpMmHg,
          serumSodiumMeqL,
          nsbbContinuedActive,
          runyonCriteriaCount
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
        <span>🧪</span> Phase 214: SPONTANEOUS-BACTERIAL-PERITONITIS (Sort Albumin &amp; NSBB Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>WEIGHT (kg)</label>
              <input type="number" value={patientWeightKg} onChange={e => setWeight(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>ASCITIC PMN</label>
              <input type="number" value={asciticPmnCount} onChange={e => setPmn(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BILIRUBIN</label>
              <input type="number" step="0.1" value={serumBilirubinMgDl} onChange={e => setBil(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>CREATININE</label>
              <input type="number" step="0.1" value={serumCreatinineMgDl} onChange={e => setCr(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>BUN</label>
              <input type="number" value={serumBunMgDl} onChange={e => setBun(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>SBP (mmHg)</label>
              <input type="number" value={systolicBpMmHg} onChange={e => setSbp(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>Na+ (mEq/L)</label>
              <input type="number" value={serumSodiumMeqL} onChange={e => setNa(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>RUNYON (0-3)</label>
              <input type="number" min={0} max={3} value={runyonCriteriaCount} onChange={e => setRunyon(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '12px', fontSize: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={nsbbContinuedActive} onChange={e => setNsbb(e.target.checked)} />
              Non-Selective Beta-Blocker (Propranolol / Nadolol / Carvedilol) Continued Active
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#eab308', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Evaluating SBP...' : 'Run SBP Sort-Albumin & NSBB Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#eab308' }}>Albumin: {result.albuminDay1Grams}g D1 / {result.albuminDay3Grams}g D3</span>
                <span style={{ color: result.nsbbHrsBlock ? '#ef4444' : '#22c55e' }}>
                  NSBB: {result.nsbbHrsBlock ? 'HOLD NOW' : 'Safe'}
                </span>
              </div>
              {result.sbpDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') || d.includes('PERFORATION') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #eab308' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Calculate Sort-trial Day 1/3 Albumin, block NSBBs in HRS-risk SBP, and screen Runyon perforation criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 215: TRALI-TACO-ARBITRATOR SUB-HUB
// ============================================================================
export const TraliTacoArbitratorHub: React.FC = () => {
  const [hoursSinceTransfusion, setHours] = useState<number>(2);
  const [pao2Fio2Ratio, setPf] = useState<number>(165);
  const [bilateralInfiltratesPresent, setInfilt] = useState<boolean>(true);
  const [hypertensionHighJvpOrHighBnp, setTaco] = useState<boolean>(false);
  const [hypotensionFeverOrTransientLeukopenia, setTrali] = useState<boolean>(true);
  const [aggressiveFurosemideDiureticOrdered, setLasix] = useState<boolean>(true);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/clinician/trali-taco/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          hoursSinceTransfusion,
          pao2Fio2Ratio,
          bilateralInfiltratesPresent,
          hypertensionHighJvpOrHighBnp,
          hypotensionFeverOrTransientLeukopenia,
          aggressiveFurosemideDiureticOrdered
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
        <span>🩸</span> Phase 215: TRALI-TACO-ARBITRATOR (Transfusion Lung &amp; Diuretic-Shock Block)
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>HRS SINCE TRANSFUSION</label>
              <input type="number" step="0.5" value={hoursSinceTransfusion} onChange={e => setHours(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8' }}>PaO2 / FiO2 RATIO</label>
              <input type="number" value={pao2Fio2Ratio} onChange={e => setPf(Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px', borderRadius: '4px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={bilateralInfiltratesPresent} onChange={e => setInfilt(e.target.checked)} />
              Bilateral Pulmonary Infiltrates
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', cursor: 'pointer' }}>
              <input type="checkbox" checked={hypotensionFeverOrTransientLeukopenia} onChange={e => setTrali(e.target.checked)} />
              TRALI: Hypotension / Fever / Leukopenia
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', cursor: 'pointer' }}>
              <input type="checkbox" checked={hypertensionHighJvpOrHighBnp} onChange={e => setTaco(e.target.checked)} />
              TACO: HTN / High JVP / High BNP
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', cursor: 'pointer' }}>
              <input type="checkbox" checked={aggressiveFurosemideDiureticOrdered} onChange={e => setLasix(e.target.checked)} />
              Aggressive IV Furosemide Ordered
            </label>
          </div>

          <button type="button" onClick={handleEvaluate} disabled={isLoading} style={{ width: '100%', padding: '10px', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            {isLoading ? 'Arbitrating TRALI vs TACO...' : 'Run TRALI vs TACO Transfusion Lung Guard'}
          </button>
        </div>

        <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155' }}>
          {result ? (
            <div style={{ fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
                <span style={{ color: '#38bdf8' }}>{result.likelySyndrome}</span>
                <span style={{ color: result.traliDiureticShockBlock ? '#ef4444' : '#22c55e' }}>
                  Diuretic Block: {result.traliDiureticShockBlock ? 'CANCEL LASIX' : 'OK'}
                </span>
              </div>
              {result.transfusionDirectives.map((d: string, i: number) => (
                <div key={i} style={{ marginBottom: '6px', padding: '6px', borderRadius: '4px', backgroundColor: d.includes('BLOCK') ? '#450a0a' : '#1e293b', color: '#f8fafc', borderLeft: d.includes('BLOCK') ? '3px solid #ef4444' : '3px solid #38bdf8' }}>
                  {d}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: '12px', textAlign: 'center', paddingTop: '30px' }}>
              Differentiate TRALI vs TACO within 6h of transfusion, quarantine donor unit, and block TRALI diuretic shock.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MASTER SUITE 28 HUB (PHASES 211–215)
// ============================================================================
export const CvstLeadPpcmSbpTraliSuiteHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'cvst' | 'lead' | 'ppcm' | 'sbp' | 'trali'>('cvst');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '10px', border: '1px solid #334155' }}>
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#f8fafc' }}>
          🧠 Suite 28: CVST, Lead Encephalopathy, PPCM, SBP Albumin &amp; TRALI/TACO (Phases 211–215)
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8' }}>
          Deterministic acute-care guardrails for venous-ICH anticoagulation, sequential BAL-EDTA chelation, antepartum PPCM teratogens, Sort-trial albumin, and TRALI/TACO arbitration.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'cvst', label: '🧠 P211: CVST Anticoag' },
            { id: 'lead', label: '⚗️ P212: Lead Chelation' },
            { id: 'ppcm', label: '🫀 P213: Peripartum CM' },
            { id: 'sbp', label: '🧪 P214: SBP Albumin' },
            { id: 'trali', label: '🩸 P215: TRALI vs TACO' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: activeSubTab === tab.id ? '1px solid #ec4899' : '1px solid #334155',
                backgroundColor: activeSubTab === tab.id ? '#831843' : '#1e293b',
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

      {activeSubTab === 'cvst' && <CerebralVenousSinusThrombosisHub />}
      {activeSubTab === 'lead' && <LeadEncephalopathyChelationHub />}
      {activeSubTab === 'ppcm' && <PeripartumCardiomyopathyHub />}
      {activeSubTab === 'sbp' && <SpontaneousBacterialPeritonitisHub />}
      {activeSubTab === 'trali' && <TraliTacoArbitratorHub />}
    </div>
  );
};
