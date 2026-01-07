
import React, { useState } from 'react';
import { PatientRecord, PatientStatus } from '../types';
import * as XLSX from 'https://esm.sh/xlsx@0.18.5';
import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';
import 'https://esm.sh/jspdf-autotable@3.5.25';

interface PatientListProps {
  patients: PatientRecord[];
  onSelect: (patient: PatientRecord) => void;
  onAddNew: () => void;
  onDelete: (id: string) => void;
}

export const PatientList: React.FC<PatientListProps> = ({ patients, onSelect, onAddNew, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<PatientStatus | 'ALL'>('ALL');
  const [showExportModal, setShowExportModal] = useState<PatientRecord | null>(null);
  
  // Advanced Export State
  const [selectedSections, setSelectedSections] = useState<string[]>([
    'Profile', 'GCS', 'Muscle Power', 'Vitals', 'Clinical Findings', 'Radiology Findings', 'Radiology Images', 'Notes'
  ]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const toggleSection = (section: string) => {
    setSelectedSections(prev => prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]);
  };

  const filteredPatients = patients
    .filter(p => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = 
        p.patientName.toLowerCase().includes(term) || 
        p.bedNo.toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      return a.bedNo.localeCompare(b.bedNo, undefined, { numeric: true, sensitivity: 'base' });
    });

  const exportToExcel = () => {
    const exportData = patients.map(p => ({
      'Patient Name': p.patientName,
      'Age': p.age,
      'Bed No': p.bedNo,
      'Physio Name': p.physioName,
      'Diagnosis': p.diagnosis,
      'Physio Diagnosis': p.physioDiagnosis,
      'Date Admission': p.dateOfAdmission,
      'Status': p.status,
      'Latest GCS': p.gcsScores[p.gcsScores.length - 1]?.evm || 'N/A',
      'Bed Sore': p.bedSore.status === 'Present' ? `Yes (${p.bedSore.location})` : 'No',
      'Created At': new Date(p.createdAt).toLocaleString()
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Patients");
    XLSX.writeFile(workbook, `NeuroICU_AllPatients_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const generateBulkPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(26, 54, 104);
    doc.text("NEURO ICU PATIENT SUMMARY", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
    
    const tableData = filteredPatients.map(p => [
      p.bedNo,
      p.patientName,
      p.age,
      p.diagnosis.slice(0, 30) + (p.diagnosis.length > 30 ? '...' : ''),
      p.status,
      p.gcsScores[p.gcsScores.length - 1]?.evm || 'N/A'
    ]);

    (doc as any).autoTable({
      startY: 35,
      head: [['Bed No', 'Patient Name', 'Age', 'Diagnosis', 'Status', 'Last GCS']],
      body: tableData,
      headStyles: { fillColor: [26, 54, 104] },
    });

    doc.save(`NeuroICU_Summary_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const generateSinglePatientPDF = (patient: PatientRecord) => {
    const doc = new jsPDF();
    let y = 20;

    // Header
    doc.setFontSize(18);
    doc.setTextColor(26, 54, 104);
    doc.text(`Patient Assessment Report`, 105, y, { align: 'center' });
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`NEURO ICU - DR. SUJAL`, 105, y, { align: 'center' });
    y += 15;

    const margin = 14;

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
      const profile = [
        ['Name', patient.patientName, 'Age', patient.age],
        ['Bed No', patient.bedNo, 'Status', patient.status],
        ['Physio', patient.physioName, 'Adm. Date', patient.dateOfAdmission],
        ['Diagnosis', patient.diagnosis, '', ''],
      ];
      (doc as any).autoTable({
        startY: y,
        body: profile,
        theme: 'plain',
        styles: { fontSize: 9, cellPadding: 2 },
        columnStyles: { 0: { fontStyle: 'bold', width: 30 }, 2: { fontStyle: 'bold', width: 30 } }
      });
      y = (doc as any).lastAutoTable.finalY + 12;
    }

    // 2. GCS History (filtered by date)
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

    // 3. Vitals History (filtered by date)
    if (selectedSections.includes('Vitals')) {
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
      doc.setFontSize(12);
      doc.setTextColor(26, 54, 104);
      doc.text("5. Radiological Findings", margin, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(0);
      const splitFindings = doc.splitTextToSize(patient.radiologicalFindings || "No radiological findings reported.", 180);
      doc.text(splitFindings, margin, y);
      y += (splitFindings.length * 5) + 12;
    }

    // 6. Radiology Images
    if (selectedSections.includes('Radiology Images') && patient.radiologicalImages.length > 0) {
      if (y > 200) { doc.addPage(); y = 20; }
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

    doc.save(`${patient.patientName}_Report_${patient.bedNo}.pdf`);
    setShowExportModal(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-4 rounded-3xl shadow-sm">
          <div className="flex gap-2">
            {(['ALL', PatientStatus.ACTIVE, PatientStatus.SHIFTED] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  statusFilter === s 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-white/50 text-gray-500 hover:bg-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={exportToExcel} className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 flex items-center gap-2">
              📊 Excel
            </button>
            <button onClick={generateBulkPDF} className="bg-red-50 text-red-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-100 flex items-center gap-2">
              📄 Bulk Summary
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input 
              placeholder="Search by name or bed no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full glass-panel pl-12 pr-4 py-3 rounded-2xl focus:ring-2 focus:ring-blue-400 focus:outline-none shadow-sm transition"
            />
          </div>
          <button 
            onClick={onAddNew}
            className="w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
          >
            <span>➕</span> New Patient
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPatients.map(patient => (
          <div 
            key={patient.id} 
            onClick={() => onSelect(patient)}
            className="glass-panel p-5 rounded-3xl shadow-sm hover:shadow-xl transition-all cursor-pointer group relative border border-transparent hover:border-blue-400/30"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mb-2 ${
                  patient.status === PatientStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  Bed #{patient.bedNo} • {patient.status}
                </span>
                <h4 className="text-xl font-bold text-gray-800 group-hover:text-blue-700 transition">{patient.patientName}</h4>
              </div>
              <div className="text-right">
                <span className="text-xs text-gray-400 block">Adm. Date</span>
                <span className="text-xs font-semibold text-gray-600">{patient.dateOfAdmission}</span>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex items-start gap-2">
                <span className="text-sm font-semibold text-gray-700 w-24">Diagnosis:</span>
                <span className="text-sm text-gray-600 line-clamp-1 flex-1">{patient.diagnosis}</span>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
                  GCS: {patient.gcsScores[patient.gcsScores.length-1]?.evm || 'N/A'}
                </span>
                {patient.radiologicalImages.length > 0 && (
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">
                    🖼️ {patient.radiologicalImages.length} Images
                  </span>
                )}
                {patient.vitals.length > 0 && (
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">
                    🫀 {patient.vitals.length} Logs
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); onSelect(patient); }}
                className="flex-1 bg-blue-50 text-blue-600 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 hover:text-white transition shadow-sm"
              >
                View Details
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowExportModal(patient); }}
                className="flex-1 bg-gray-50 text-gray-600 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition"
              >
                PDF Report
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); if(confirm('Permanently delete this record?')) onDelete(patient.id); }}
                className="px-4 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition text-sm"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}

        {filteredPatients.length === 0 && (
          <div className="col-span-full py-16 text-center text-gray-500 bg-white/40 backdrop-blur-md rounded-[3rem] border-2 border-dashed border-gray-300">
            <span className="text-5xl block mb-4">🩺</span>
            <p className="font-bold text-lg text-gray-600">No matching patient records found.</p>
            <button onClick={onAddNew} className="mt-4 text-blue-600 font-bold hover:underline">Register New Patient</button>
          </div>
        )}
      </div>

      {showExportModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in zoom-in duration-200">
          <div className="glass-panel w-full max-w-lg p-8 rounded-[3rem] shadow-2xl border-t-8 border-blue-600">
            <div className="flex justify-between items-start mb-6">
               <div>
                  <h3 className="text-2xl font-black text-gray-800">Export PDF Report</h3>
                  <p className="text-sm font-medium text-gray-500">{showExportModal.patientName} • Bed {showExportModal.bedNo}</p>
               </div>
               <button onClick={() => setShowExportModal(null)} className="text-gray-400 hover:text-gray-600 p-2">✕</button>
            </div>
            
            <div className="space-y-6">
              {/* Date Range Selection */}
              <div className="bg-white/50 p-5 rounded-3xl border border-blue-100">
                <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-4">Date Range Filtering</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full text-sm bg-white border border-blue-100 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">End Date</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full text-sm bg-white border border-blue-100 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none" />
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 mt-2 italic">* Filters GCS and Vital entries only</p>
              </div>

              {/* Section Selection */}
              <div>
                <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3 ml-1">Report Content</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Profile', 'GCS', 'Muscle Power', 'Vitals', 
                    'Clinical Findings', 'Radiology Findings', 'Radiology Images', 'Notes'
                  ].map(sec => (
                    <label key={sec} className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition border ${
                      selectedSections.includes(sec) 
                        ? 'bg-blue-600/10 border-blue-200 text-blue-700' 
                        : 'bg-white/40 border-transparent text-gray-500 grayscale'
                    }`}>
                      <input 
                        type="checkbox" 
                        checked={selectedSections.includes(sec)}
                        onChange={() => toggleSection(sec)}
                        className="w-5 h-5 rounded-lg border-blue-200 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-bold">{sec}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button 
                onClick={() => setShowExportModal(null)}
                className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-[1.5rem] hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button 
                onClick={() => generateSinglePatientPDF(showExportModal)}
                className="flex-[2] py-4 bg-blue-600 text-white font-black rounded-[1.5rem] hover:bg-blue-700 transition shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                Generate Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
