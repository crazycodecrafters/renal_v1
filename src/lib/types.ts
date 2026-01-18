export type UserRole = 'patient' | 'nurse' | 'doctor' | 'admin';

export interface UserProfile {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO String
  gender: 'M' | 'F' | 'Other';
  profileImageUrl: string;
  comorbidities?: string[];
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
  };
  mfaEnabled?: boolean;
  createdAt: string; // ISO String
  lastLogin?: string; // ISO String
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
  date: string; // ISO String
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
  createdAt: string; // ISO String
}

export interface Medication {
  medicationId: string;
  patientId: string;
  name: string;
  dose: string;
  frequency: 'daily' | 'weekly' | 'as_needed';
  prescribedBy: string;
  startDate: string; // ISO String
  endDate?: string; // ISO String
  sideEffects?: string[];
  adherenceRate?: number;
  createdAt: string; // ISO String
}

export interface FluidIntake {
  entryId: string;
  patientId: string;
  date: string; // ISO String
  items: { type: 'water' | 'juice' | 'food'; quantity: number; unit: 'ml'; time: string }[];
  totalMl: number;
  createdAt: string; // ISO String
}

export interface SymptomLog {
  entryId: string;
  patientId: string;
  date: string; // ISO String
  symptoms: string[];
  severity: number; // 1-10
  notes?: string;
  createdAt: string; // ISO String
}

export interface Alert {
  alertId: string;
  patientId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  code: 'WEIGHT_GAIN' | 'HYPERKALEMIA' | 'HYPOTENSION' | 'MISSED_MED' | 'BP_ABNORMAL' | 'IDH_RISK' | 'AI_ESCALATION';
  message: string;
  status: 'open' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string; // ISO String
  createdAt: string; // ISO String
  createdBy: 'system' | string; // user id or 'system'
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
  reviewedAt?: string; // ISO String
  reviewNotes?: string;
  createdAt: string; // ISO String
  createdBy: 'system' | string;
}

export interface RealtimeMetric {
    patientId: string;
    sessionId: string;
    timestamp: string; // ISO String
    bp: BloodPressure;
    pulse: number;
    spo2: number;
    ufRateMlPerHr: number;
    bloodFlowRate: number;
    deviceId: string;
    createdAt: string; // ISO String
}

export interface DigitalTwin {
    patientId: string;
    baseline: any;
    embedding: number[];
    trends: any;
    lastUpdated: string; // ISO String
    modelVersion: string;
}

export interface ComplianceLog {
    logId: string;
    type: string;
    userId?: string;
    patientId?: string;
    action: string;
    details?: any;
    timestamp: string; // ISO String
    complianceStatus: 'compliant' | 'violation' | 'review_needed';
    reviewedBy?: string;
    reviewedAt?: string; // ISO String
}

export interface DataExport {
    exportId: string;
    patientId?: string;
    requestedBy: string;
    requestedAt: string; // ISO String
    format: 'pdf' | 'json' | 'csv';
    dataTypes: string[];
    status: 'pending' | 'processing' | 'completed' | 'failed';
    downloadUrl?: string;
    expiresAt?: string; // ISO String
    deletedAt?: string; // ISO String
}

export interface ActiveSession {
    patientId: string;
    startTime: string; // ISO String
    endTime: string; // ISO String
}
