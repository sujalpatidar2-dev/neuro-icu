
import React, { useState } from 'react';
import { PatientRecord, BedSoreStatus, PatientStatus, GCSScore, VitalEntry, MusclePower } from '../types';

interface PatientFormProps {
  initialData?: PatientRecord;
  onSave: (record: PatientRecord) => void;
  onCancel: () => void;
}

export const PatientForm: React.FC<PatientFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<PatientRecord>(initialData || {
    id: crypto.randomUUID(),
    patientName: '',
    age: '',
    bedNo: '',
    physioName: '',
    diagnosis: '',
    physioDiagnosis: '',
    dateOfAdmission: new Date().toISOString().split('T')[0],
    status: PatientStatus.ACTIVE,
    gcsScores: [],
    musclePower: {
      upperRight: '5/5',
      lowerRight: '5/5',
      upperLeft: '5/5',
      lowerLeft: '5/5'
    },
    chestAuscultation: '',
    dvtScreening: '',
    bedSore: {
      status: BedSoreStatus.ABSENT,
      location: ''
    },
    otherScale: '',
    complications: '',
    vitals: [],
    radiologicalFindings: '',
    radiologicalImages: [],
    otherNotes: '',
    createdAt: '',
    updatedAt: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBedSoreChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      bedSore: { ...prev.bedSore, [field]: value }
    }));
  };

  const handleMusclePowerChange = (limb: keyof MusclePower, value: string) => {
    setFormData(prev => ({
      ...prev,
      musclePower: { ...prev.musclePower, [limb]: value }
    }));
  };

  const addGcsEntry = () => {
    const newEntry: GCSScore = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      evm: ''
    };
    setFormData(prev => ({ ...prev, gcsScores: [...prev.gcsScores, newEntry] }));
  };

  const removeGcsEntry = (id: string) => {
    setFormData(prev => ({ ...prev, gcsScores: prev.gcsScores.filter(g => g.id !== id) }));
  };

  const updateGcsEntry = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      gcsScores: prev.gcsScores.map(g => g.id === id ? { ...g, [field]: value } : g)
    }));
  };

  const addVitalEntry = () => {
    const newEntry: VitalEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      hr: '',
      bp: '',
      rr: ''
    };
    setFormData(prev => ({ ...prev, vitals: [...prev.vitals, newEntry] }));
  };

  const removeVitalEntry = (id: string) => {
    setFormData(prev => ({ ...prev, vitals: prev.vitals.filter(v => v.id !== id) }));
  };

  const updateVitalEntry = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      vitals: prev.vitals.map(v => v.id === id ? { ...v, [field]: value } : v)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      filesArray.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({
            ...prev,
            radiologicalImages: [...prev.radiologicalImages, reader.result as string]
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      radiologicalImages: prev.radiologicalImages.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-500 pb-12">
      <section className="glass-panel p-6 rounded-3xl shadow-sm border-l-4 border-blue-500">
        <h3 className="text-lg font-bold text-blue-800 mb-6 flex items-center justify-between">
          <div className="flex items-center">
            <span className="bg-blue-100 text-blue-600 p-2 rounded-lg mr-3">👤</span>
            Patient Information
          </div>
          <div className="w-32">
            <select 
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className={`w-full text-xs font-bold py-1.5 px-3 rounded-xl border focus:outline-none transition ${
                formData.status === PatientStatus.ACTIVE 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <option value={PatientStatus.ACTIVE}>Active</option>
              <option value={PatientStatus.SHIFTED}>Shifted</option>
            </select>
          </div>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Patient Name</label>
            <input required name="patientName" value={formData.patientName} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Age</label>
              <input required name="age" value={formData.age} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Bed No.</label>
              <input required name="bedNo" value={formData.bedNo} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Physiotherapist Name</label>
            <input required name="physioName" value={formData.physioName} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Diagnosis</label>
            <textarea required name="diagnosis" rows={2} value={formData.diagnosis} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Physical & Functional Diagnosis</label>
            <textarea required name="physioDiagnosis" rows={2} value={formData.physioDiagnosis} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Date of Admission</label>
            <input type="date" name="dateOfAdmission" value={formData.dateOfAdmission} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none" />
          </div>
        </div>
      </section>

      <section className="glass-panel p-6 rounded-3xl shadow-sm border-l-4 border-emerald-500">
        <h3 className="text-lg font-bold text-emerald-800 mb-6 flex items-center">
          <span className="bg-emerald-100 text-emerald-600 p-2 rounded-lg mr-3">📋</span>
          Clinical Assessment
        </h3>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider">GCS EVM History</h4>
            <button type="button" onClick={addGcsEntry} className="text-xs bg-emerald-500 text-white px-3 py-1 rounded-lg hover:bg-emerald-600 transition shadow-sm">+ Add Day Entry</button>
          </div>
          <div className="space-y-3">
            {formData.gcsScores.map((g) => (
              <div key={g.id} className="flex gap-3 items-center bg-white/40 p-3 rounded-xl border border-emerald-100">
                <input type="date" value={g.date} onChange={(e) => updateGcsEntry(g.id, 'date', e.target.value)} className="bg-transparent border-none p-0 focus:ring-0 text-sm font-medium w-32" />
                <input type="text" placeholder="EVM (e.g. E4V5M6)" value={g.evm} onChange={(e) => updateGcsEntry(g.id, 'evm', e.target.value)} className="bg-white/70 border border-emerald-100 rounded-lg px-3 py-1 text-sm flex-1" />
                <button type="button" onClick={() => removeGcsEntry(g.id)} className="text-red-400 hover:text-red-600 p-1">✕</button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">Muscle Power (MRC Grading)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white/40 rounded-2xl border border-emerald-100">
              <h5 className="text-xs font-bold text-emerald-700 mb-3 text-center uppercase">Right Limbs</h5>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><span className="text-sm text-gray-600">Upper</span><input value={formData.musclePower.upperRight} onChange={(e) => handleMusclePowerChange('upperRight', e.target.value)} className="w-20 text-center text-sm py-1 bg-white border border-emerald-100 rounded-lg" /></div>
                <div className="flex items-center justify-between"><span className="text-sm text-gray-600">Lower</span><input value={formData.musclePower.lowerRight} onChange={(e) => handleMusclePowerChange('lowerRight', e.target.value)} className="w-20 text-center text-sm py-1 bg-white border border-emerald-100 rounded-lg" /></div>
              </div>
            </div>
            <div className="p-4 bg-white/40 rounded-2xl border border-emerald-100">
              <h5 className="text-xs font-bold text-emerald-700 mb-3 text-center uppercase">Left Limbs</h5>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><span className="text-sm text-gray-600">Upper</span><input value={formData.musclePower.upperLeft} onChange={(e) => handleMusclePowerChange('upperLeft', e.target.value)} className="w-20 text-center text-sm py-1 bg-white border border-emerald-100 rounded-lg" /></div>
                <div className="flex items-center justify-between"><span className="text-sm text-gray-600">Lower</span><input value={formData.musclePower.lowerLeft} onChange={(e) => handleMusclePowerChange('lowerLeft', e.target.value)} className="w-20 text-center text-sm py-1 bg-white border border-emerald-100 rounded-lg" /></div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Chest Auscultation</label>
            <input name="chestAuscultation" value={formData.chestAuscultation} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">DVT Screening</label>
            <input name="dvtScreening" value={formData.dvtScreening} onChange={handleInputChange} className="w-full px-4 py-2 bg-white/50 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-none transition" />
          </div>
          <div className="flex gap-4">
            <div className="w-1/3">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Bed Sore</label>
              <select value={formData.bedSore.status} onChange={(e) => handleBedSoreChange('status', e.target.value)} className="w-full px-3 py-2 bg-white/50 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-none transition">
                <option value={BedSoreStatus.ABSENT}>Absent</option>
                <option value={BedSoreStatus.PRESENT}>Present</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
              <input disabled={formData.bedSore.status === BedSoreStatus.ABSENT} placeholder={formData.bedSore.status === BedSoreStatus.ABSENT ? "N/A" : "Sacrum, Heels, etc."} value={formData.bedSore.location} onChange={(e) => handleBedSoreChange('location', e.target.value)} className="w-full px-4 py-2 bg-white/50 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-none transition" />
            </div>
          </div>
        </div>
      </section>

      <section className="glass-panel p-6 rounded-3xl shadow-sm border-l-4 border-orange-400">
        <h3 className="text-lg font-bold text-orange-800 mb-6 flex items-center">
          <span className="bg-orange-100 text-orange-600 p-2 rounded-lg mr-3">🫀</span>
          Vitals & Complications
        </h3>
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Vital Logs</h4>
            <button type="button" onClick={addVitalEntry} className="text-xs bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600 transition shadow-sm">+ Add Vital Log</button>
          </div>
          <div className="space-y-4">
            {formData.vitals.map((v) => (
              <div key={v.id} className="bg-white/40 p-4 rounded-2xl border border-orange-100">
                <div className="flex justify-between items-center mb-3">
                   <input type="date" value={v.date} onChange={(e) => updateVitalEntry(v.id, 'date', e.target.value)} className="bg-transparent border-none p-0 focus:ring-0 text-sm font-bold text-orange-700" />
                  <button type="button" onClick={() => removeVitalEntry(v.id)} className="text-red-400">✕</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div><label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">HR</label><input value={v.hr} onChange={(e) => updateVitalEntry(v.id, 'hr', e.target.value)} className="w-full text-sm bg-white border border-orange-100 rounded-lg p-1 px-2" /></div>
                  <div><label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">BP</label><input value={v.bp} onChange={(e) => updateVitalEntry(v.id, 'bp', e.target.value)} className="w-full text-sm bg-white border border-orange-100 rounded-lg p-1 px-2" /></div>
                  <div><label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">RR</label><input value={v.rr} onChange={(e) => updateVitalEntry(v.id, 'rr', e.target.value)} className="w-full text-sm bg-white border border-orange-100 rounded-lg p-1 px-2" /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">Other Scale</label><textarea name="otherScale" value={formData.otherScale} onChange={handleInputChange} rows={3} className="w-full px-4 py-2 bg-white/50 border border-orange-100 rounded-xl focus:ring-2 focus:ring-orange-400 focus:outline-none" /></div>
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">Complications</label><textarea name="complications" value={formData.complications} onChange={handleInputChange} rows={3} className="w-full px-4 py-2 bg-white/50 border border-orange-100 rounded-xl focus:ring-2 focus:ring-orange-400 focus:outline-none" /></div>
        </div>
      </section>

      <section className="glass-panel p-6 rounded-3xl shadow-sm border-l-4 border-indigo-500">
        <h3 className="text-lg font-bold text-indigo-800 mb-6 flex items-center">
          <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">🩻</span>
          Radiology & Notes
        </h3>
        <div className="space-y-5">
          <div><label className="block text-sm font-semibold text-gray-700 mb-2">Findings Summary</label><textarea name="radiologicalFindings" value={formData.radiologicalFindings} onChange={handleInputChange} rows={3} className="w-full px-4 py-2 bg-white/50 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none" /></div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Upload X-ray/CT Images</label>
            <div className="flex flex-wrap gap-3 mb-4">
              {formData.radiologicalImages.map((img, idx) => (
                <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden shadow-sm group">
                  <img src={img} alt="Radiology" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(idx)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                </div>
              ))}
              <label className="w-24 h-24 border-2 border-dashed border-indigo-200 rounded-xl flex flex-col items-center justify-center text-indigo-400 hover:bg-indigo-50 transition cursor-pointer"><span className="text-xl">+</span><span className="text-[10px] font-bold">Add Photo</span><input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" /></label>
            </div>
          </div>
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">Additional Notes</label><textarea name="otherNotes" value={formData.otherNotes} onChange={handleInputChange} rows={2} className="w-full px-4 py-2 bg-white/50 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none" /></div>
        </div>
      </section>

      <div className="flex gap-4 sticky bottom-6 z-40 bg-white/30 backdrop-blur-sm p-4 rounded-3xl border border-white/50 shadow-xl">
        <button type="button" onClick={onCancel} className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-2xl hover:bg-gray-200 transition">Discard</button>
        <button type="submit" className="flex-[2] bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition shadow-lg flex items-center justify-center gap-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>Save Patient Record</button>
      </div>
    </form>
  );
};
