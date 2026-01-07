
import { PatientRecord } from '../types';

const STORAGE_KEY = 'neuro_icu_patients';

export const storageService = {
  getAll: (): PatientRecord[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById: (id: string): PatientRecord | undefined => {
    const patients = storageService.getAll();
    return patients.find(p => p.id === id);
  },

  save: (record: PatientRecord): void => {
    const patients = storageService.getAll();
    const index = patients.findIndex(p => p.id === record.id);
    
    if (index > -1) {
      patients[index] = { ...record, updatedAt: new Date().toISOString() };
    } else {
      patients.push({ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  },

  delete: (id: string): void => {
    const patients = storageService.getAll();
    const filtered = patients.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  }
};
