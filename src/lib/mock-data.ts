import type { User, Alert, TreatmentSession, UserRole } from './types';

const now = new Date();

const createDate = (daysAgo: number) => new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

export const users: User[] = [
  {
    uid: 'patient-1',
    email: 'john.doe@example.com',
    role: 'patient',
    profile: {
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1965-05-20',
      gender: 'M',
      profileImageUrl: 'https://picsum.photos/seed/patient1/100/100',
    },
    clinic: { clinicId: 'clinic-a', clinicName: 'Apollo North' },
    status: 'active',
    createdAt: createDate(365),
  },
  {
    uid: 'patient-2',
    email: 'jane.smith@example.com',
    role: 'patient',
    profile: {
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: '1972-11-12',
      gender: 'F',
      profileImageUrl: 'https://picsum.photos/seed/patient2/100/100',
    },
    clinic: { clinicId: 'clinic-a', clinicName: 'Apollo North' },
    status: 'active',
    createdAt: createDate(730),
  },
  {
    uid: 'patient-3',
    email: 'peter.jones@example.com',
    role: 'patient',
    profile: {
      firstName: 'Peter',
      lastName: 'Jones',
      dateOfBirth: '1958-02-01',
      gender: 'M',
      profileImageUrl: 'https://picsum.photos/seed/patient3/100/100',
    },
    clinic: { clinicId: 'clinic-b', clinicName: 'Apollo South' },
    status: 'active',
    createdAt: createDate(120),
  },
  {
    uid: 'patient-4',
    email: 'susan.miller@example.com',
    role: 'patient',
    profile: {
      firstName: 'Susan',
      lastName: 'Miller',
      dateOfBirth: '1980-07-30',
      gender: 'F',
      profileImageUrl: 'https://picsum.photos/seed/patient4/100/100',
    },
    clinic: { clinicId: 'clinic-a', clinicName: 'Apollo North' },
    status: 'inactive',
    createdAt: createDate(90),
  },
  {
    uid: 'nurse-1',
    email: 'emily.white@apollo.com',
    role: 'nurse',
    profile: {
      firstName: 'Emily',
      lastName: 'White',
      dateOfBirth: '1988-09-15',
      gender: 'F',
      profileImageUrl: 'https://picsum.photos/seed/nurse1/100/100',
    },
    clinic: { clinicId: 'clinic-a', clinicName: 'Apollo North' },
    status: 'active',
    createdAt: createDate(1095),
  },
  {
    uid: 'doctor-1',
    email: 'alan.grant@apollo.com',
    role: 'doctor',
    profile: {
      firstName: 'Alan',
      lastName: 'Grant',
      dateOfBirth: '1975-03-10',
      gender: 'M',
      profileImageUrl: 'https://picsum.photos/seed/doctor1/100/100',
    },
    clinic: { clinicId: 'clinic-a', clinicName: 'Apollo North' },
    status: 'active',
    createdAt: createDate(1825),
  },
  {
    uid: 'admin-1',
    email: 'admin@apollo.com',
    role: 'admin',
    profile: {
      firstName: 'System',
      lastName: 'Admin',
      dateOfBirth: '1990-01-01',
      gender: 'Other',
      profileImageUrl: 'https://picsum.photos/seed/admin1/100/100',
    },
    clinic: { clinicId: 'corp', clinicName: 'Corporate' },
    status: 'active',
    createdAt: createDate(2000),
  },
];

export const patients = users.filter((u) => u.role === 'patient');

export const treatmentSessions: TreatmentSession[] = [
  {
    sessionId: 'session-1',
    patientId: 'patient-1',
    clinicId: 'clinic-a',
    date: createDate(1),
    durationMinutes: 240,
    bloodFlowRate: 400,
    ultrafiltrationRate: 600,
    dialysateTemperature: 36.5,
    pre: { weightKg: 72.5, bp: { systolic: 145, diastolic: 90 }, pulse: 82, temperature: 37.0 },
    post: { weightKg: 70.1, bp: { systolic: 130, diastolic: 85 }, pulse: 75, temperature: 36.8 },
    fluidRemoved: 2400,
    createdBy: 'nurse-1',
    status: 'completed',
    createdAt: createDate(1),
  },
  {
    sessionId: 'session-2',
    patientId: 'patient-2',
    clinicId: 'clinic-a',
    date: createDate(1),
    durationMinutes: 240,
    bloodFlowRate: 350,
    ultrafiltrationRate: 500,
    dialysateTemperature: 37.0,
    pre: { weightKg: 65.0, bp: { systolic: 160, diastolic: 95 }, pulse: 88, temperature: 37.2 },
    post: { weightKg: 63.0, bp: { systolic: 140, diastolic: 88 }, pulse: 80, temperature: 37.0 },
    fluidRemoved: 2000,
    createdBy: 'nurse-1',
    status: 'pending_review',
    createdAt: createDate(1),
  },
    {
    sessionId: 'session-3',
    patientId: 'patient-3',
    clinicId: 'clinic-b',
    date: createDate(2),
    durationMinutes: 210,
    bloodFlowRate: 450,
    ultrafiltrationRate: 700,
    dialysateTemperature: 36.0,
    pre: { weightKg: 85.0, bp: { systolic: 130, diastolic: 80 }, pulse: 70, temperature: 36.9 },
    post: { weightKg: 82.5, bp: { systolic: 125, diastolic: 75 }, pulse: 65, temperature: 36.7 },
    fluidRemoved: 2500,
    createdBy: 'patient-3',
    status: 'draft',
    createdAt: createDate(2),
  },
];

export const alerts: Alert[] = [
  {
    alertId: 'alert-1',
    patientId: 'patient-2',
    severity: 'high',
    code: 'BP_ABNORMAL',
    message: 'Pre-session BP high: 160/95',
    status: 'open',
    createdAt: createDate(1),
    createdBy: 'system',
    patient: patients.find(p => p.uid === 'patient-2')
  },
  {
    alertId: 'alert-2',
    patientId: 'patient-1',
    severity: 'medium',
    code: 'WEIGHT_GAIN',
    message: 'Interdialytic weight gain of 2.4kg',
    status: 'open',
    createdAt: createDate(1),
    createdBy: 'system',
    patient: patients.find(p => p.uid === 'patient-1')
  },
  {
    alertId: 'alert-3',
    patientId: 'patient-3',
    severity: 'low',
    code: 'MISSED_MED',
    message: 'Reported missing dose of Amlodipine',
    status: 'acknowledged',
    acknowledgedBy: 'nurse-1',
    acknowledgedAt: createDate(0),
    createdAt: createDate(2),
    createdBy: 'patient-3',
    patient: patients.find(p => p.uid === 'patient-3')
  },
];

export const getMockUser = (role: UserRole) => users.find((u) => u.role === role)!;
