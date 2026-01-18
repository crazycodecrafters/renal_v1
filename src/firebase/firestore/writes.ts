'use client';

import { doc, addDoc, updateDoc, collection, Firestore, serverTimestamp, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { AIInference, Alert, User, UserRole, TreatmentSession, FluidIntake, SymptomLog } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Saves an AI inference result to Firestore.
 */
export function saveAiInference(firestore: Firestore, inferenceData: Omit<AIInference, 'id'>) {
  const collectionRef = collection(firestore, 'ai_inferences');
  
  const dataToSave = {
    ...inferenceData,
    createdAt: new Date().toISOString(), // Use client time for consistency if serverTimestamp is tricky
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
  additionalData: { firstName: string; lastName: string; role: UserRole }
) {
  const userRef = doc(firestore, 'users', userAuth.uid);

  const newUser: Omit<User, 'id'> = {
    uid: userAuth.uid,
    email: userAuth.email || '',
    role: additionalData.role,
    phone: '', // Add phone number field
    profile: {
      firstName: additionalData.firstName,
      lastName: additionalData.lastName,
      dateOfBirth: '1990-01-01T00:00:00Z', // Default value
      gender: 'Other', // Default value
      profileImageUrl: `https://i.pravatar.cc/150?u=${userAuth.uid}`,
      comorbidities: [], // Add comorbidities field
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
    const collectionRef = collection(firestore, 'medication_logs');
    
    const dataToSave = {
        logId: uuidv4(),
        patientId,
        medicationId,
        medicationName,
        takenAt: new Date().toISOString(),
        status: 'taken' as const,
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
 * Creates a new treatment session document logged by a patient.
 */
export function createTreatmentSession(firestore: Firestore, patientId: string, sessionData: Omit<TreatmentSession, 'id' | 'sessionId' | 'patientId' | 'status' | 'createdAt' | 'createdBy' | 'approvedBy'>) {
  const collectionRef = collection(firestore, 'treatment_sessions');
  
  const dataToSave: Omit<TreatmentSession, 'id'> = {
    ...sessionData,
    sessionId: uuidv4(),
    patientId: patientId,
    status: 'pending_review',
    createdBy: patientId,
    createdAt: new Date().toISOString(),
  };

  return addDoc(collectionRef, dataToSave as any) // `any` cast to handle flexible schema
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
 * Logs a patient's fluid intake.
 */
export function logFluidIntake(firestore: Firestore, patientId: string, quantity: number, type: 'water' | 'juice' | 'food' | 'other') {
    const collectionRef = collection(firestore, 'fluid_intake');

    const dataToSave: Omit<FluidIntake, 'id'> = {
        entryId: uuidv4(),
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

    return addDoc(collectionRef, dataToSave as any)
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
 * Logs a patient's symptoms.
 */
export function logSymptom(firestore: Firestore, patientId: string, symptomData: { symptoms: string[], severity: number, notes?: string }) {
    const collectionRef = collection(firestore, 'symptoms');

    const dataToSave: Omit<SymptomLog, 'id'> = {
        entryId: uuidv4(),
        patientId,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        ...symptomData,
    };

    return addDoc(collectionRef, dataToSave as any)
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
