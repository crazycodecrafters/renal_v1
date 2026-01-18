'use client';

import { doc, addDoc, updateDoc, collection, Firestore, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { AIInference, Alert, User, UserRole, TreatmentSession, FluidIntake, SymptomLog } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Saves an AI inference result to Firestore.
 */
export function saveAiInference(firestore: Firestore, inferenceData: Omit<AIInference, 'id' | 'inferenceId' | 'createdAt'>) {
  const collectionRef = collection(firestore, 'ai_inferences');
  
  const dataToSave = {
    ...inferenceData,
    inferenceId: uuidv4(),
    createdAt: new Date().toISOString(),
  };

  return addDoc(collectionRef, dataToSave)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'create',
        requestResourceData: dataToSave,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}

/**
 * Creates a new alert in Firestore.
 */
export function createAlert(firestore: Firestore, alertData: Omit<Alert, 'id' | 'alertId' | 'createdAt' | 'createdBy'>) {
  const collectionRef = collection(firestore, 'alerts');

  const dataToSave = {
    ...alertData,
    alertId: uuidv4(),
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  };

  return addDoc(collectionRef, dataToSave)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'create',
        requestResourceData: dataToSave,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}

/**
 * Updates the status of an AI inference document.
 */
export function updateInferenceStatus(
    firestore: Firestore, 
    inferenceId: string, 
    status: 'approved' | 'rejected',
    reviewedBy: string,
    reviewNotes?: string
) {
  const docRef = doc(firestore, 'ai_inferences', inferenceId);
  
  const dataToUpdate: any = {
    status,
    reviewedBy,
    reviewedAt: new Date().toISOString(),
  };

  if (reviewNotes) {
    dataToUpdate.reviewNotes = reviewNotes;
  }

  return updateDoc(docRef, dataToUpdate)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: dataToUpdate,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}


/**
 * Creates a user profile document in Firestore.
 * This should be called right after a user is created in Firebase Auth.
 */
export function createUserProfile(
  firestore: Firestore,
  userAuth: { uid: string; email: string | null },
  additionalData: { 
    firstName: string; 
    lastName: string; 
    role: UserRole;
    dateOfBirth: string;
    gender: 'M' | 'F' | 'Other';
    phone: string;
    comorbidities: string[];
  }
) {
  const userRef = doc(firestore, 'users', userAuth.uid);

  const newUser: Omit<User, 'id'> = {
    uid: userAuth.uid,
    email: userAuth.email || '',
    role: additionalData.role,
    profile: {
      firstName: additionalData.firstName,
      lastName: additionalData.lastName,
      dateOfBirth: additionalData.dateOfBirth,
      gender: additionalData.gender,
      phone: additionalData.phone,
      profileImageUrl: `https://i.pravatar.cc/150?u=${userAuth.uid}`,
      comorbidities: additionalData.comorbidities,
    },
    clinic: {
      clinicId: 'apollo-main',
      clinicName: 'Apollo Main Clinic'
    },
    consents: {
      imageAnalysis: true,
      aiUse: true,
      dataSharing: false,
    },
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  return setDoc(userRef, newUser)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: userRef.path,
        operation: 'create',
        requestResourceData: newUser,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}


/**
 * Logs that a patient has taken a medication.
 */
export function logMedication(firestore: Firestore, patientId: string, medicationId: string, medicationName: string) {
    const logId = uuidv4();
    const docRef = doc(firestore, 'medication_logs', logId);
    
    const dataToSave = {
        logId: logId,
        patientId,
        medicationId,
        medicationName,
        takenAt: new Date().toISOString(),
        status: 'taken' as const,
    };

    return setDoc(docRef, dataToSave)
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        });
}

/**
 * Creates a new treatment session document logged by a patient.
 */
export async function createTreatmentSession(firestore: Firestore, patientId: string, sessionData: Omit<TreatmentSession, 'id' | 'sessionId' | 'patientId' | 'status' | 'createdAt' | 'createdBy' | 'approvedBy'>): Promise<TreatmentSession> {
  const sessionId = uuidv4();
  const docRef = doc(firestore, 'treatment_sessions', sessionId);
  
  const dataToSave: Omit<TreatmentSession, 'id' | 'approvedBy'> = {
    ...sessionData,
    sessionId: sessionId,
    patientId: patientId,
    status: 'pending_review',
    createdBy: patientId,
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(docRef, dataToSave as any);
    return { ...dataToSave, id: sessionId };
  } catch (serverError: any) {
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  }
}


/**
 * Logs a patient's fluid intake.
 */
export function logFluidIntake(firestore: Firestore, patientId: string, quantity: number, type: 'water' | 'juice' | 'food' | 'other') {
    const entryId = uuidv4();
    const docRef = doc(firestore, 'fluid_intake', entryId);

    const dataToSave: Omit<FluidIntake, 'id'> = {
        entryId: entryId,
        patientId,
        date: new Date().toISOString(),
        items: [{
            type,
            quantity,
            unit: 'ml',
            time: new Date().toISOString(),
        }],
        totalMl: quantity,
        createdAt: new Date().toISOString(),
    };

    return setDoc(docRef, dataToSave as any)
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        });
}


/**
 * Logs a patient's symptoms.
 */
export function logSymptom(firestore: Firestore, patientId: string, symptomData: { symptoms: string[], severity: number, notes?: string }) {
    const entryId = uuidv4();
    const docRef = doc(firestore, 'symptoms', entryId);

    const dataToSave: Omit<SymptomLog, 'id'> = {
        entryId: entryId,
        patientId,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        ...symptomData,
    };

    return setDoc(docRef, dataToSave as any)
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'create',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        });
}


/**
 * Updates a user's status.
 */
export function updateUserStatus(firestore: Firestore, userId: string, status: 'active' | 'inactive' | 'suspended') {
  const docRef = doc(firestore, 'users', userId);
  const dataToUpdate = { status };

  return updateDoc(docRef, dataToUpdate)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: dataToUpdate,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}

/**
 * Updates an alert's status.
 */
export function updateAlertStatus(firestore: Firestore, alertId: string, status: 'acknowledged' | 'resolved', userId: string) {
  const docRef = doc(firestore, 'alerts', alertId);
  const dataToUpdate: any = { status };

  if (status === 'acknowledged') {
    dataToUpdate.acknowledgedBy = userId;
    dataToUpdate.acknowledgedAt = new Date().toISOString();
  }

  return updateDoc(docRef, dataToUpdate)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: dataToUpdate,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}

/**
 * Updates a treatment session's status.
 */
export function updateSessionStatus(firestore: Firestore, sessionId: string, status: 'approved' | 'rejected', reviewedBy: string) {
  const docRef = doc(firestore, 'treatment_sessions', sessionId);
  
  const dataToUpdate: any = {
    status,
    approvedBy: reviewedBy, // Using 'approvedBy' for simplicity to track who reviewed it
  };

  return updateDoc(docRef, dataToUpdate)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: dataToUpdate,
      });
      errorEmitter.emit('permission-error', permissionError);
      throw serverError;
    });
}
