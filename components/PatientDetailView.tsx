
import React, { useState } from 'react';
import { PatientRecord, PatientStatus } from '../types';
import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';
import 'https://esm.sh/jspdf-autotable@3.5.25';

interface PatientDetailViewProps {
  patient: PatientRecord;
  onEdit: () => void;
  onBack: () => void;
}

export const PatientDetailView: React.FC<PatientDetailViewProps> = ({ patient, onEdit, onBack }) => {
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedSections, setSelectedSections] = useState<string[]>([
    'Profile', 'GCS', 'Muscle Power', 'Vitals', 'Clinical Findings', 'Radiology Findings', 'Radiology Images', 'Notes'
  ]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const toggleSection = (section: string) => {
    setSelectedSections(prev => prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    let y = 20;
    const margin = 14;

    // Header
    doc.setFontSize(18);
    doc.setTextColor(26, 54, 104);
    doc.text(`Patient Assessment Report`, 105, y, { align: 'center' });
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`NEURO ICU - DR. SUJAL`, 105, y, { align: 'center' });
    y += 15;

    // 1. Profile
    if (selectedSections.includes('Profile')) {
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("1. Patient Profile", margin, y);
      y += 4;
      doc.setDrawColor(200);
      doc.line(margin, y, 210 - margin, y);
      y += 6;
      doc.setFontSize(10);
      doc.setTextColor(0);
      const profileData = [
        ['Name', patient.patientName, 'Age', patient.age],
        ['Bed No', patient.bedNo, 'Status', patient.status],
        ['Physio', patient.physioName, 'Adm. Date', patient.dateOfAdmission],
        ['Diagnosis', patient.diagnosis, '', ''],
      ];
      (doc as any).autoTable({
        startY: y,
        body: profileData,
        theme: 'plain',
        styles: { fontSize: 9, cellPadding: 2 },
        columnStyles: { 0: { fontStyle: 'bold', width: 30 }, 2: { fontStyle: 'bold', width: 30 } }
      });
      y = (doc as any).lastAutoTable.finalY + 12;
    }

    // 2. GCS History
    if (selectedSections.includes('GCS')) {
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("2. GCS EVM History", margin, y);
      y += 8;
      
      const filteredGCS = patient.gcsScores.filter(g => {
        if (startDate && g.date < startDate) return false;
        if (endDate && g.date > endDate) return false;
        return true;
      });

      if (filteredGCS.length > 0) {
        (doc as any).autoTable({
          startY: y,
          head: [['Date', 'EVM Score']],
          body: filteredGCS.map(g => [g.date, g.evm]),
          styles: { fontSize: 9 },
          headStyles: { fillColor: [40, 167, 69] }
        });
        y = (doc as any).lastAutoTable.finalY + 12;
      } else {
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text("No entries in selected range.", margin + 4, y);
        y += 15;
      }
    }

    // 3. Vitals History
    if (selectedSections.includes('Vitals')) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("3. Vital Logs", margin, y);
      y += 8;

      const filteredVitals = patient.vitals.filter(v => {
        if (startDate && v.date < startDate) return false;
        if (endDate && v.date > endDate) return false;
        return true;
      });

      if (filteredVitals.length > 0) {
        (doc as any).autoTable({
          startY: y,
          head: [['Date', 'Heart Rate', 'Blood Pressure', 'Respiratory Rate']],
          body: filteredVitals.map(v => [v.date, v.hr, v.bp, v.rr]),
          styles: { fontSize: 9 },
          headStyles: { fillColor: [253, 126, 20] }
        });
        y = (doc as any).lastAutoTable.finalY + 12;
      } else {
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text("No entries in selected range.", margin + 4, y);
        y += 15;
      }
    }

    // 4. Clinical Findings
    if (selectedSections.includes('Clinical Findings')) {
      if (y > 220) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("4. Clinical Findings", margin, y);
      y += 8;
      const findings = [
        ['Muscle Power (R)', `Upper: ${patient.musclePower.upperRight}, Lower: ${patient.musclePower.lowerRight}`],
        ['Muscle Power (L)', `Upper: ${patient.musclePower.upperLeft}, Lower: ${patient.musclePower.lowerLeft}`],
        ['Auscultation', patient.chestAuscultation],
        ['DVT Screening', patient.dvtScreening],
        ['Bed Sore', `${patient.bedSore.status}${patient.bedSore.location ? ` (${patient.bedSore.location})` : ''}`],
        ['Complications', patient.complications],
      ];
      (doc as any).autoTable({
        startY: y,
        body: findings,
        styles: { fontSize: 9 },
        columnStyles: { 0: { fontStyle: 'bold', width: 45 } }
      });
      y = (doc as any).lastAutoTable.finalY + 12;
    }

    // 5. Radiology Findings
    if (selectedSections.includes('Radiology Findings')) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("5. Radiological Findings", margin, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(0);
      const splitFindings = doc.splitTextToSize(patient.radiologicalFindings || "No findings recorded.", 180);
      doc.text(splitFindings, margin, y);
      y += (splitFindings.length * 5) + 12;
    }

    // 6. Radiology Images
    if (selectedSections.includes('Radiology Images') && patient.radiologicalImages.length > 0) {
      doc.addPage(); y = 20;
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("6. Imaging", margin, y);
      y += 10;
      
      let xPos = margin;
      patient.radiologicalImages.forEach((img, idx) => {
        if (xPos + 60 > 200) { xPos = margin; y += 65; }
        if (y + 60 > 280) { doc.addPage(); y = 20; xPos = margin; }
        try {
          doc.addImage(img, 'JPEG', xPos, y, 55, 55);
        } catch(e) { console.error("Image error", e); }
        xPos += 60;
      });
      y += 70;
    }

    // 7. Notes
    if (selectedSections.includes('Notes') && patient.otherNotes) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("7. Additional Notes", margin, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(0);
      const splitNotes = doc.splitTextToSize(patient.otherNotes, 180);
      doc.text(splitNotes, margin, y);
    }

    doc.save(`${patient.patientName.replace(/\s+/g, '_')}_Assessment_${patient.bedNo}.pdf`);
    setShowExportModal(false);
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Top Header Actions */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button 
          onClick={onBack}
          className="bg-white/50 backdrop-blur-md p-3 rounded-2xl shadow-sm hover:bg-white transition flex items-center gap-2 text-sm font-bold text-gray-600"
        >
          ← Back
        </button>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowExportModal(true)}
            className="bg-red-50 text-red-600 px-6 py-3 rounded-2xl font-bold shadow-sm hover:bg-red-100 transition flex items-center gap-2"
          >
            📄 Export PDF
          </button>
          <button 
            onClick={onEdit}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            ✏️ Edit
          </button>
        </div>
      </div>

      {/* Patient Profile Card */}
      <section className="glass-panel p-8 rounded-[3rem] shadow-xl border-l-8 border-blue-600 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8">
           <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
             patient.status === PatientStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
           }`}>
             {patient.status}
           </span>
        </div>
        
        <div className="mb-8">
          <span className="text-blue-600 font-black text-sm uppercase tracking-widest mb-1 block">Bed No. {patient.bedNo}</span>
          <h2 className="text-4xl font-black text-gray-800 leading-tight">{patient.patientName}</h2>
          <p className="text-lg text-gray-500 font-medium">{patient.age} Years Old • Adm. Date: {patient.dateOfAdmission}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-blue-100">
          <div>
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Primary Diagnosis</h4>
            <p className="text-gray-700 font-bold leading-relaxed">{patient.diagnosis}</p>
          </div>
          <div>
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Physio Assessment</h4>
            <p className="text-gray-700 font-bold leading-relaxed">{patient.physioDiagnosis}</p>
          </div>
          <div>
             <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Attending Physiotherapist</h4>
             <p className="text-blue-900 font-black">Dr. {patient.physioName}</p>
          </div>
        </div>
      </section>

      {/* Clinical Metrics Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* GCS Timeline */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-emerald-500">
           <h3 className="text-lg font-black text-emerald-800 mb-6 flex items-center justify-between">
             <div className="flex items-center">
               <span className="bg-emerald-100 text-emerald-600 p-2 rounded-xl mr-3">📋</span>
               GCS EVM History
             </div>
             <span className="text-[10px] bg-emerald-50 px-2 py-1 rounded-lg text-emerald-600">{patient.gcsScores.length} Entries</span>
           </h3>
           <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
             {[...patient.gcsScores].reverse().map((g) => (
               <div key={g.id} className="flex items-center justify-between bg-white/40 p-4 rounded-2xl border border-emerald-50">
                 <span className="text-xs font-bold text-gray-500">{g.date}</span>
                 <span className="text-sm font-black text-emerald-700">{g.evm}</span>
               </div>
             ))}
             {patient.gcsScores.length === 0 && <p className="text-center text-gray-400 text-sm py-4 italic">No GCS logs available</p>}
           </div>
        </section>

        {/* Latest Vitals */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-orange-400">
           <h3 className="text-lg font-black text-orange-800 mb-6 flex items-center justify-between">
              <div className="flex items-center">
                <span className="bg-orange-100 text-orange-600 p-2 rounded-xl mr-3">🫀</span>
                Vital History
              </div>
           </h3>
           <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
             {[...patient.vitals].reverse().map((v) => (
               <div key={v.id} className="bg-white/40 p-4 rounded-2xl border border-orange-50">
                 <div className="flex justify-between items-center mb-3">
                   <span className="text-xs font-bold text-gray-500">{v.date}</span>
                 </div>
                 <div className="grid grid-cols-3 gap-2">
                   <div className="text-center">
                     <span className="block text-[10px] font-black text-gray-400 uppercase">HR</span>
                     <span className="font-black text-orange-600">{v.hr || '--'}</span>
                   </div>
                   <div className="text-center border-x border-orange-100">
                     <span className="block text-[10px] font-black text-gray-400 uppercase">BP</span>
                     <span className="font-black text-orange-600">{v.bp || '--'}</span>
                   </div>
                   <div className="text-center">
                     <span className="block text-[10px] font-black text-gray-400 uppercase">RR</span>
                     <span className="font-black text-orange-600">{v.rr || '--'}</span>
                   </div>
                 </div>
               </div>
             ))}
             {patient.vitals.length === 0 && <p className="text-center text-gray-400 text-sm py-4 italic">No vital logs available</p>}
           </div>
        </section>

        {/* Muscle Power MRC */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-indigo-500 md:col-span-2">
           <h3 className="text-lg font-black text-indigo-800 mb-6 flex items-center">
             <span className="bg-indigo-100 text-indigo-600 p-2 rounded-xl mr-3">💪</span>
             Muscle Power Assessment (MRC)
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/40 p-5 rounded-[2rem] border border-indigo-50">
                <h4 className="text-center font-black text-indigo-600 uppercase tracking-widest text-xs mb-4">Right Side</h4>
                <div className="flex justify-around items-center">
                  <div className="text-center">
                    <span className="text-[10px] text-gray-500 block">Upper Limb</span>
                    <span className="text-2xl font-black text-gray-800">{patient.musclePower.upperRight}</span>
                  </div>
                  <div className="h-8 w-px bg-indigo-100"></div>
                  <div className="text-center">
                    <span className="text-[10px] text-gray-500 block">Lower Limb</span>
                    <span className="text-2xl font-black text-gray-800">{patient.musclePower.lowerRight}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white/40 p-5 rounded-[2rem] border border-indigo-50">
                <h4 className="text-center font-black text-indigo-600 uppercase tracking-widest text-xs mb-4">Left Side</h4>
                <div className="flex justify-around items-center">
                  <div className="text-center">
                    <span className="text-[10px] text-gray-500 block">Upper Limb</span>
                    <span className="text-2xl font-black text-gray-800">{patient.musclePower.upperLeft}</span>
                  </div>
                  <div className="h-8 w-px bg-indigo-100"></div>
                  <div className="text-center">
                    <span className="text-[10px] text-gray-500 block">Lower Limb</span>
                    <span className="text-2xl font-black text-gray-800">{patient.musclePower.lowerLeft}</span>
                  </div>
                </div>
              </div>
           </div>
        </section>

        {/* Chest & Screening */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-cyan-500">
          <h3 className="text-lg font-black text-cyan-800 mb-6 flex items-center">
            <span className="bg-cyan-100 text-cyan-600 p-2 rounded-xl mr-3">🫁</span>
            Other Assessments
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-start border-b border-cyan-50 pb-3">
              <span className="text-xs font-bold text-gray-500">Chest Auscultation</span>
              <span className="text-sm font-black text-cyan-900">{patient.chestAuscultation || 'Not Noted'}</span>
            </div>
            <div className="flex justify-between items-start border-b border-cyan-50 pb-3">
              <span className="text-xs font-bold text-gray-500">DVT Screening</span>
              <span className="text-sm font-black text-cyan-900">{patient.dvtScreening || 'Not Noted'}</span>
            </div>
            <div className="flex justify-between items-start border-b border-cyan-50 pb-3">
              <span className="text-xs font-bold text-gray-500">Bed Sore</span>
              <div className="text-right">
                <span className={`text-sm font-black ${patient.bedSore.status === 'Present' ? 'text-red-600' : 'text-emerald-600'}`}>
                  {patient.bedSore.status}
                </span>
                {patient.bedSore.location && <p className="text-[10px] text-gray-400 italic">{patient.bedSore.location}</p>}
              </div>
            </div>
          </div>
        </section>

        {/* Complications & Scales */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-red-500">
           <h3 className="text-lg font-black text-red-800 mb-4 flex items-center">
             <span className="bg-red-100 text-red-600 p-2 rounded-xl mr-3">⚠️</span>
             Complications
           </h3>
           <p className="text-sm text-gray-700 bg-white/40 p-4 rounded-2xl min-h-[4rem] leading-relaxed">
             {patient.complications || 'No complications reported.'}
           </p>
           {patient.otherScale && (
             <div className="mt-4">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Other Scale</h4>
                <p className="text-sm text-gray-700 bg-white/40 p-4 rounded-2xl leading-relaxed">{patient.otherScale}</p>
             </div>
           )}
        </section>

        {/* Radiology Visual Gallery */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-violet-500 md:col-span-2">
           <h3 className="text-lg font-black text-violet-800 mb-6 flex items-center">
             <span className="bg-violet-100 text-violet-600 p-2 rounded-xl mr-3">🩻</span>
             Radiological Findings
           </h3>
           <div className="bg-white/40 p-5 rounded-[2rem] border border-violet-50 mb-6">
             <p className="text-sm text-gray-800 leading-relaxed italic">
               {patient.radiologicalFindings || 'No findings recorded.'}
             </p>
           </div>
           
           <div className="flex flex-wrap gap-4">
             {patient.radiologicalImages.map((img, idx) => (
               <div key={idx} className="relative w-32 h-32 md:w-48 md:h-48 rounded-[2rem] overflow-hidden shadow-lg border-2 border-white group">
                 <img src={img} alt="X-Ray" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => window.open(img)} 
                      className="bg-white text-violet-600 px-3 py-1.5 rounded-full text-xs font-black shadow-lg"
                    >
                      Enlarge
                    </button>
                 </div>
               </div>
             ))}
             {patient.radiologicalImages.length === 0 && (
               <p className="text-gray-400 text-sm italic w-full text-center py-8">No radiological images attached.</p>
             )}
           </div>
        </section>

        {/* Additional Notes Full Width */}
        <section className="glass-panel p-6 rounded-[2.5rem] shadow-sm border-l-4 border-gray-500 md:col-span-2">
           <h3 className="text-lg font-black text-gray-700 mb-4 flex items-center">
             <span className="bg-gray-100 text-gray-600 p-2 rounded-xl mr-3">📝</span>
             Additional Notes
           </h3>
           <p className="text-sm text-gray-700 bg-white/40 p-6 rounded-[2rem] leading-relaxed whitespace-pre-line">
             {patient.otherNotes || 'No additional notes recorded.'}
           </p>
        </section>
      </div>

      <div className="flex justify-center pt-8">
        <button 
          onClick={onBack}
          className="bg-white/60 backdrop-blur-md text-gray-500 px-12 py-4 rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-white hover:text-blue-600 transition shadow-lg"
        >
          Return to Index
        </button>
      </div>

      {/* Export Modal (reused from List for consistency) */}
      {showExportModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in zoom-in duration-200">
          <div className="glass-panel w-full max-w-lg p-8 rounded-[3rem] shadow-2xl border-t-8 border-red-600">
            <div className="flex justify-between items-start mb-6">
               <div>
                  <h3 className="text-2xl font-black text-gray-800">Save as PDF Report</h3>
                  <p className="text-sm font-medium text-gray-500">{patient.patientName} • Bed {patient.bedNo}</p>
               </div>
               <button onClick={() => setShowExportModal(false)} className="text-gray-400 hover:text-gray-600 p-2 text-xl">✕</button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white/50 p-5 rounded-3xl border border-red-100">
                <h4 className="text-xs font-black text-red-600 uppercase tracking-widest mb-4">Date Range Filtering</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full text-sm bg-white border border-red-100 rounded-xl px-3 py-2 focus:ring-2 focus:ring-red-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">End Date</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full text-sm bg-white border border-red-100 rounded-xl px-3 py-2 focus:ring-2 focus:ring-red-400 outline-none" />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3 ml-1">Include in PDF</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Profile', 'GCS', 'Muscle Power', 'Vitals', 
                    'Clinical Findings', 'Radiology Findings', 'Radiology Images', 'Notes'
                  ].map(sec => (
                    <label key={sec} className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition border ${
                      selectedSections.includes(sec) 
                        ? 'bg-red-600/10 border-red-200 text-red-700' 
                        : 'bg-white/40 border-transparent text-gray-500 grayscale'
                    }`}>
                      <input 
                        type="checkbox" 
                        checked={selectedSections.includes(sec)}
                        onChange={() => toggleSection(sec)}
                        className="w-5 h-5 rounded-lg border-red-200 text-red-600 focus:ring-red-500"
                      />
                      <span className="text-xs font-bold">{sec}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button 
                onClick={() => setShowExportModal(false)}
                className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-[1.5rem] hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button 
                onClick={generatePDF}
                className="flex-[2] py-4 bg-red-600 text-white font-black rounded-[1.5rem] hover:bg-red-700 transition shadow-xl shadow-red-600/20 flex items-center justify-center gap-2"
              >
                Save Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
