export type UserRole = 'patient' | 'nurse' | 'doctor' | 'admin';

export interface UserProfile {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // Using string for simplicity, can be Date object
  gender: 'M' | 'F' | 'Other';
  profileImageUrl: string;
}

export interface User {
  uid: string;
  email: string;
  phone?: string;
  role: UserRole;
  profile: UserProfile;
  clinic: { clinicId: string; clinicName: string };
  consents?: {
    imageAnalysis: boolean;
    aiUse: boolean;
    dataSharing: boolean;
    grantedAt: string;
    grantedBy: string;
  };
  mfaEnabled?: boolean;
  createdAt: string;
  lastLogin?: string;
  status: 'active' | 'inactive' | 'suspended';
}

export interface BloodPressure {
  systolic: number;
  diastolic: number;
}

export interface Vitals {
  weightKg: number;
  bp: BloodPressure;
  pulse: number;
  temperature: number;
}

export interface TreatmentSession {
  sessionId: string;
  patientId: string;
  clinicId: string;
  date: string;
  durationMinutes: number;
  bloodFlowRate: number;
  ultrafiltrationRate: number;
  dialysateTemperature: number;
  pre: Vitals;
  post: Vitals;
  accessSite?: {
    type: 'AVF' | 'AVG' | 'Catheter';
    symptoms?: string[];
    imageUrls?: string[];
    notes?: string;
  };
  complications?: string[];
  medications?: { name: string; dose: string; time: string }[];
  fluidRemoved: number;
  createdBy: string;
  approvedBy?: string;
  status: 'draft' | 'pending_review' | 'approved' | 'completed';
  createdAt: string;
}

export interface Medication {
  medicationId: string;
  patientId: string;
  name: string;
  dose: string;
  frequency: 'daily' | 'weekly' | 'as_needed';
  prescribedBy: string;
  startDate: string;
  endDate?: string;
  sideEffects?: string[];
  adherenceRate?: number;
  createdAt: string;
}

export interface FluidIntake {
  entryId: string;
  patientId: string;
  date: string;
  items: { type: 'water' | 'juice' | 'food'; quantity: number; unit: 'ml'; time: string }[];
  totalMl: number;
  createdAt: string;
}

export interface SymptomLog {
  entryId: string;
  patientId: string;
  date: string;
  symptoms: string[];
  severity: number; // 1-10
  notes?: string;
  createdAt: string;
}

export interface Alert {
  alertId: string;
  patientId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  code: 'WEIGHT_GAIN' | 'HYPERKALEMIA' | 'HYPOTENSION' | 'MISSED_MED' | 'BP_ABNORMAL';
  message: string;
  status: 'open' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  createdAt: string;
  createdBy: 'system' | string;
  patient?: User;
}

export interface AIInference {
  inferenceId: string;
  patientId: string;
  sessionId: string;
  model: string;
  modelVersion: string;
  inferenceType: 'risk_assessment' | 'medication' | 'image_analysis' | 'chat';
  input: any;
  output: {
    riskScore: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    recommendations: string[];
    confidence: number;
    escalateToClinician: boolean;
    explanation?: string;
    topConcerns?: string[];
    nextCheckHours?: number;
  };
  status: 'pending_review' | 'approved' | 'rejected' | 'actioned';
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
  createdBy: 'system' | string;
}
