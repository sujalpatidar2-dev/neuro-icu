
export enum BedSoreStatus {
  PRESENT = 'Present',
  ABSENT = 'Absent'
}

export enum PatientStatus {
  ACTIVE = 'Active',
  SHIFTED = 'Shifted'
}

export interface GCSScore {
  id: string;
  date: string;
  evm: string; // Changed from score: number to evm: string
}

export interface VitalEntry {
  id: string;
  date: string;
  hr: string;
  bp: string;
  rr: string;
}

export interface MusclePower {
  upperRight: string;
  lowerRight: string;
  upperLeft: string;
  lowerLeft: string;
}

export interface PatientRecord {
  id: string;
  patientName: string;
  age: string;
  bedNo: string;
  physioName: string;
  diagnosis: string;
  physioDiagnosis: string;
  dateOfAdmission: string;
  status: PatientStatus; // Added status field
  gcsScores: GCSScore[];
  musclePower: MusclePower;
  chestAuscultation: string;
  dvtScreening: string;
  bedSore: {
    status: BedSoreStatus;
    location: string;
  };
  otherScale: string;
  complications: string;
  vitals: VitalEntry[];
  radiologicalFindings: string;
  radiologicalImages: string[]; // Base64 strings
  otherNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  username: string;
  token: string;
}
