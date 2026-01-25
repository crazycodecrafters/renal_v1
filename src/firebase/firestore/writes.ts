'use client';

import { doc, addDoc, updateDoc, collection, Firestore, setDoc, getDocs, query, where } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { AIInference, Alert, User, UserRole, TreatmentSession, FluidIntake, SymptomLog, ComplianceLog, UserProfile, FoodLog } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { startOfDay, endOfDay } from 'date-fns';
import { nutritionalAnalysis } from '@/ai/flows/nutritional-analysis';

/**
 * Creates an audit log entry. This is a critical function for compliance.
 */
async function createAuditLog(
    firestore: Firestore,
    actorId: string,
    action: string,
    target: { id: string, type: string },
    details: Record<string, any> = {}
) {
    const logId = uuidv4();
    const collectionRef = collection(firestore, 'audit_logs');
    
    const logEntry: Omit<ComplianceLog, 'id'> = {
        logId,
        type: 'clinical_action',
        actor: actorId,
        action,
        targetId: target.id,
        details,
        timestamp: new Date().toISOString(),
        complianceStatus: 'compliant', // Default status, can be changed by auditors
        status: 'success', // Assuming the action succeeded to get to this point
    };

    try {
        await setDoc(doc(firestore, 'audit_logs', logId), logEntry as any);
    } catch (error) {
        console.error("Failed to create audit log:", error);
        // We typically don't want to fail the primary operation if logging fails,
        // but we should report this to a monitoring service.
    }
}


/**
 * Saves an AI inference result to Firestore.
 */
export async function saveAiInference(firestore: Firestore, inferenceData: Omit<AIInference, 'id' | 'inferenceId' | 'createdAt'>): Promise<void> {
  const inferenceId = uuidv4();
  const docRef = doc(firestore, 'ai_inferences', inferenceId);
  
  const dataToSave: Omit<AIInference, 'id'> = {
    ...inferenceData,
    inferenceId: inferenceId,
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(docRef, dataToSave as any);
    await createAuditLog(firestore, dataToSave.createdBy, 'create_ai_inference', { id: inferenceId, type: 'ai_inference' }, { patientId: dataToSave.patientId, riskLevel: dataToSave.output.riskLevel });
  } catch (serverError) {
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
 * Creates a new alert in Firestore.
 */
export async function createAlert(firestore: Firestore, alertData: Omit<Alert, 'id' | 'alertId' | 'createdAt' | 'createdBy'>): Promise<void> {
  const alertId = uuidv4();
  const docRef = doc(firestore, 'alerts', alertId);

  const dataToSave: Omit<Alert, 'id'> = {
    ...alertData,
    alertId: alertId,
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  };

  try {
    await setDoc(docRef, dataToSave as any);
    await createAuditLog(firestore, dataToSave.createdBy, 'create_alert', { id: alertId, type: 'alert' }, { patientId: dataToSave.patientId, severity: dataToSave.severity });
  } catch (serverError) {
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
 * Updates the status of an AI inference document.
 */
export async function updateInferenceStatus(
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

  try {
    await updateDoc(docRef, dataToUpdate);
    await createAuditLog(firestore, reviewedBy, 'review_ai_inference', { id: inferenceId, type: 'ai_inference' }, { newStatus: status });
  } catch (serverError) {
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  }
}


/**
 * Creates a user profile document in Firestore.
 * This should be called right after a user is created in Firebase Auth.
 */
export function createUserProfile(
  firestore: Firestore,
  userAuth: { uid: string; email: string | null },
  profileData: Omit<UserProfile, 'profileImageUrl' | 'primaryEmail'>,
  role: UserRole
) {
  const userRef = doc(firestore, 'users', userAuth.uid);

  const newUser: Omit<User, 'id'> = {
    uid: userAuth.uid,
    email: userAuth.email || '',
    role: role,
    profile: {
      ...profileData,
      primaryEmail: userAuth.email || '',
      profileImageUrl: `https://i.pravatar.cc/150?u=${userAuth.uid}`,
    },
    clinic: {
      clinicId: 'apollo-main',
      clinicName: 'Apollo Main Clinic'
    },
    consents: {
      imageAnalysis: true,
      aiUse: true,
      dataSharing: false,
      telemedicine: true,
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
export async function logMedication(firestore: Firestore, patientId: string, medicationId: string, medicationName: string) {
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

    try {
        await setDoc(docRef, dataToSave);
        await createAuditLog(firestore, patientId, 'log_medication', { id: logId, type: 'medication_log' }, { medicationName });
    } catch (serverError) {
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
    await createAuditLog(firestore, patientId, 'create_treatment_session', { id: sessionId, type: 'treatment_session' });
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
 * Logs a patient's fluid intake and creates an alert if the daily limit is exceeded.
 */
export async function logFluidIntake(firestore: Firestore, patientId: string, quantity: number, type: 'water' | 'juice' | 'food' | 'other') {
    const entryId = uuidv4();
    const docRef = doc(firestore, 'fluid_intake', entryId);

    const dataToSave: Omit<FluidIntake, 'id'> = {
        entryId,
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

    try {
        await setDoc(docRef, dataToSave as any);
        await createAuditLog(firestore, patientId, 'log_fluid_intake', { id: entryId, type: 'fluid_intake' }, { quantity, type });
        
        // Check total daily intake and create alert if necessary
        const dailyLimit = 1500;
        const todayStart = startOfDay(new Date());
        const todayEnd = endOfDay(new Date());

        const todaysIntakeQuery = query(
          collection(firestore, 'fluid_intake'),
          where('patientId', '==', patientId),
          where('date', '>=', todayStart.toISOString()),
          where('date', '<=', todayEnd.toISOString())
        );

        const querySnapshot = await getDocs(todaysIntakeQuery);
        let totalIntakeToday = 0;
        querySnapshot.forEach((doc) => {
          totalIntakeToday += doc.data().totalMl;
        });

        if (totalIntakeToday > dailyLimit) {
            const alertQuery = query(
                collection(firestore, 'alerts'),
                where('patientId', '==', patientId),
                where('code', '==', 'WEIGHT_GAIN'), // Re-using this code for fluid overload
                where('createdAt', '>=', todayStart.toISOString())
            );
            
            const existingAlertSnapshot = await getDocs(alertQuery);
            if (existingAlertSnapshot.empty) {
                // No fluid overload alert for today yet, create one
                await createAlert(firestore, {
                  patientId: patientId,
                  severity: 'medium',
                  code: 'WEIGHT_GAIN', 
                  message: `Exceeded daily fluid limit of ${dailyLimit}mL. Current intake: ${totalIntakeToday}mL.`,
                  status: 'open',
                });
            }
        }

    } catch (serverError) {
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
 * Logs a patient's meal and analyzes it for nutrients using AI.
 */
export async function logFoodDiaryEntry(firestore: Firestore, patientId: string, mealType: FoodLog['mealType'], description: string) {
    const logId = uuidv4();
    const docRef = doc(firestore, 'food_logs', logId);

    // Call AI to get nutritional info
    const nutrients = await nutritionalAnalysis({ description });

    const dataToSave: Omit<FoodLog, 'id'> = {
        logId,
        patientId,
        date: new Date().toISOString(),
        mealType,
        description,
        nutrients,
        createdAt: new Date().toISOString(),
    };

    try {
        await setDoc(docRef, dataToSave as any);
        await createAuditLog(firestore, patientId, 'log_food_diary', { id: logId, type: 'food_log' }, { mealType, description });
    } catch (serverError) {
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
 * Logs a patient's symptoms.
 */
export async function logSymptom(firestore: Firestore, patientId: string, symptomData: { symptoms: string[], severity: number, notes?: string }) {
    const entryId = uuidv4();
    const docRef = doc(firestore, 'symptoms', entryId);

    const dataToSave: Omit<SymptomLog, 'id'> = {
        entryId: entryId,
        patientId,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        ...symptomData,
    };

    try {
        await setDoc(docRef, dataToSave as any);
        await createAuditLog(firestore, patientId, 'log_symptom', { id: entryId, type: 'symptom_log' }, { symptoms: symptomData.symptoms, severity: symptomData.severity });
    } catch (serverError) {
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
 * Updates a user's status.
 */
export async function updateUserStatus(firestore: Firestore, adminId: string, userId: string, status: 'active' | 'inactive' | 'suspended') {
  const docRef = doc(firestore, 'users', userId);
  const dataToUpdate = { status };

  try {
    await updateDoc(docRef, dataToUpdate);
    await createAuditLog(firestore, adminId, 'update_user_status', { id: userId, type: 'user' }, { newStatus: status });
  } catch (serverError) {
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  }
}

/**
 * Updates an alert's status.
 */
export async function updateAlertStatus(firestore: Firestore, alertId: string, status: 'acknowledged' | 'resolved', userId: string) {
  const docRef = doc(firestore, 'alerts', alertId);
  const dataToUpdate: any = { status };

  if (status === 'acknowledged') {
    dataToUpdate.acknowledgedBy = userId;
    dataToUpdate.acknowledgedAt = new Date().toISOString();
  }

  try {
    await updateDoc(docRef, dataToUpdate);
    await createAuditLog(firestore, userId, 'update_alert_status', { id: alertId, type: 'alert' }, { newStatus: status });
  } catch (serverError) {
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  }
}

/**
 * Updates a treatment session's status.
 */
export async function updateSessionStatus(firestore: Firestore, sessionId: string, status: 'approved' | 'rejected', reviewedBy: string) {
  const docRef = doc(firestore, 'treatment_sessions', sessionId);
  
  const dataToUpdate: any = {
    status,
    approvedBy: reviewedBy, // Using 'approvedBy' for simplicity to track who reviewed it
  };

  try {
    await updateDoc(docRef, dataToUpdate);
    await createAuditLog(firestore, reviewedBy, 'review_treatment_session', { id: sessionId, type: 'treatment_session' }, { newStatus: status });
  } catch (serverError) {
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'update',
      requestResourceData: dataToUpdate,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  }
}
