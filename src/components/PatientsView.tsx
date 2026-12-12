import { useState } from 'react';
import { Monitor, Plus, ScanEye, Smartphone, UserPlus, Users } from 'lucide-react';
import type { PatientRecord, PlatformType } from '../types/oct';

interface PatientsViewProps {
  platform: PlatformType;
  patients: PatientRecord[];
  onCreatePatient: (
    patient: Omit<PatientRecord, 'id' | 'ownerUid' | 'createdAt'>,
  ) => Promise<{ record: PatientRecord; syncedToCloud: boolean }>;
  onSelectForScan: (patientId: string) => void;
}

export function PatientsView({
  platform,
  patients,
  onCreatePatient,
  onSelectForScan,
}: PatientsViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [patientCode, setPatientCode] = useState(`SIM-OCT-${Math.floor(200 + Math.random() * 799)}`);
  const [age, setAge] = useState(52);
  const [sex, setSex] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [clinicalCondition, setClinicalCondition] = useState('Diabetic Retinopathy');
  const [eyeSide, setEyeSide] = useState<'OD' | 'OS' | 'OU'>('OU');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !patientCode.trim()) return;
    setIsSaving(true);
    try {
      await onCreatePatient({
        fullName: fullName.trim(),
        patientCode: patientCode.trim(),
        age: Number(age),
        sex,
        clinicalCondition,
        eyeSide,
        notes: notes.trim(),
        createdPlatform: platform,
      });
      setFullName('');
      setPatientCode(`SIM-OCT-${Math.floor(200 + Math.random() * 799)}`);
      setNotes('');
      setShowForm(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Users className="h-4 w-4 text-cyan-400" />
            Shared Patient Registry
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Patients added from either Web or Android appear immediately in both applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
        >
          <UserPlus className="h-4 w-4" />
          {showForm ? 'Close Form' : 'Register Patient'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs text-slate-400">Patient Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Karthik Subramanian"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Hospital / Patient Code</label>
            <input
              required
              value={patientCode}
              onChange={(e) => setPatientCode(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Age</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Sex</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'Male' | 'Female' | 'Other')}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Primary Condition</label>
            <select
              value={clinicalCondition}
              onChange={(e) => setClinicalCondition(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            >
              <option value="Normal">Healthy / Control</option>
              <option value="Diabetic Retinopathy">Diabetic Retinopathy</option>
              <option value="AMD (Macular Degeneration)">AMD (Macular Degeneration)</option>
              <option value="Glaucoma">Glaucoma</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Target Eye</label>
            <select
              value={eyeSide}
              onChange={(e) => setEyeSide(e.target.value as 'OD' | 'OS' | 'OU')}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            >
              <option value="OU">OU (Both Eyes)</option>
              <option value="OD">OD (Right Eye)</option>
              <option value="OS">OS (Left Eye)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Clinical Notes</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional OCT referral notes"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {isSaving ? 'Saving to Shared Database...' : 'Save Patient'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {patients.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 transition hover:border-slate-700"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-white">{p.fullName}</div>
                  <div className="font-mono text-[11px] text-cyan-400">{p.patientCode}</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  {p.createdPlatform === 'android' ? (
                    <Smartphone className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Monitor className="h-3 w-3 text-cyan-400" />
                  )}
                  {p.createdPlatform.toUpperCase()}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-slate-300">
                  {p.age} yrs · {p.sex}
                </span>
                <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-slate-300">
                  Eye: {p.eyeSide}
                </span>
                <span className="rounded-lg bg-cyan-500/10 px-2 py-0.5 text-cyan-300">
                  {p.clinicalCondition}
                </span>
              </div>

              {p.notes && <p className="mt-2.5 text-xs text-slate-400">{p.notes}</p>}
            </div>

            <button
              type="button"
              onClick={() => onSelectForScan(p.id)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <ScanEye className="h-4 w-4" />
              Segment OCT Scan for Patient
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
