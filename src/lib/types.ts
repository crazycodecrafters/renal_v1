
export type UserRole = 'patient' | 'nurse' | 'doctor' | 'admin';

export interface Address {
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface UserProfile {
  // Personal Info
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string; // ISO String
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  preferredPronouns?: string;
  preferredName?: string;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  ssnLastFour?: string;
  uniquePatientId?: string; // System-generated

  // Contact Info
  primaryEmail: string;
  secondaryEmail?: string;
  primaryPhone?: string;
  secondaryPhone?: string;
  address?: Address;
  preferredContactMethod?: 'SMS' | 'Email' | 'Phone Call';
  languagePreference?: string;

  // Medical History
  bloodType?: string;
  allergies?: {
    allergen: string;
    reaction: string;
    severity: 'Mild' | 'Moderate' | 'Severe';
  }[];
  comorbidities?: {
    condition: string;
    diagnosedYear?: string;
  }[];
  surgeries?: {
    procedure: string;
    date: string;
  }[];
  primaryDiagnosis?: string;
  
  // Dialysis Info (for patients)
  dialysisStartDate?: string;
  dialysisType?: 'Hemodialysis' | 'Peritoneal';
  accessType?: 'AVF' | 'AVG' | 'Catheter';
  currentDryWeight?: number;

  profileImageUrl: string;
}

export interface User {
  id: string; // Add id to make it compatible with useCollection
  uid: string;
  email: string;
  role: UserRole;
  profile: UserProfile;
  clinic: { clinicId: string; clinicName: string };
  consents?: {
    imageAnalysis: boolean;
    aiUse: boolean;
    dataSharing: boolean;
    telemedicine: boolean;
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
  id: string; // Add id to make it compatible with useCollection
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
  id: string; // Add id to make it compatible with useCollection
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

export interface MedicationLog {
    id: string;
    logId: string;
    patientId: string;
    medicationId: string;
    medicationName: string;
    takenAt: string; // ISO String for when it was logged
    status: 'taken';
}


export interface FluidIntake {
  id: string; // Add id to make it compatible with useCollection
  entryId: string;
  patientId: string;
  date: string; // ISO String
  items: { type: 'water' | 'juice' | 'food' | 'other'; quantity: number; unit: 'ml'; time: string }[];
  totalMl: number;
  createdAt: string; // ISO String
}

export interface FoodLog {
    id: string;
    logId: string;
    patientId: string;
    date: string; // ISO String
    mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
    description: string;
    nutrients?: {
        sodiumMg: number;
        potassiumMg: number;
        phosphorusMg: number;
    };
    createdAt: string; // ISO String
}

export interface SymptomLog {
  id: string; // Add id to make it compatible with useCollection
  entryId: string;
  patientId: string;
  date: string; // ISO String
  symptoms: string[];
  severity: number; // 1-10
  notes?: string;
  createdAt: string; // ISO String
}

export interface Alert {
  id: string; // Add id to make it compatible with useCollection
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
  id: string; // Add id to make it compatible with useCollection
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
    topContributors: string[];
    recommendations: string[];
    confidence: number;
    escalateToClinician: boolean;
    nextCheckHours?: number;
    explanation?: string;
  };
  status: 'pending_review' | 'approved' | 'rejected' | 'actioned';
  reviewedBy?: string;
  reviewedAt?: string; // ISO String
  reviewNotes?: string;
  createdAt: string; // ISO String
  createdBy: 'system' | string;
}

export interface RealtimeMetric {
    id: string;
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
    id: string;
    patientId: string;
    baseline: any;
    embedding: number[];
    trends: any;
    lastUpdated: string; // ISO String
    modelVersion: string;
}

export interface ComplianceLog {
    id: string;
    logId: string;
    type: string;
    actor: string;
    userId?: string;
    patientId?: string;
    action: string;
    targetId?: string;
    details?: any;
    timestamp: string; // ISO String
    complianceStatus: 'compliant' | 'violation' | 'review_needed';
    status: 'success' | 'failure';
    reviewedBy?: string;
    reviewedAt?: string; // ISO String
}

export interface DataExport {
    id: string;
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
    id: string;
    patientId: string;
    startTime: string; // ISO String
    endTime: string; // ISO String
}
