'use client';

import { doc, addDoc, updateDoc, collection, Firestore, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { AIInference, Alert } from '@/lib/types';

/**
 * Saves an AI inference result to Firestore.
 */
export function saveAiInference(firestore: Firestore, inferenceData: Omit<AIInference, 'id'>) {
  const collectionRef = collection(firestore, 'ai_inferences');
  
  const dataToSave = {
    ...inferenceData,
    createdAt: serverTimestamp(),
  };

  addDoc(collectionRef, dataToSave)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'create',
        requestResourceData: dataToSave,
      });
      errorEmitter.emit('permission-error', permissionError);
      // Re-throw the original error to allow the caller to handle it
      throw serverError;
    });
}

/**
 * Creates a new alert in Firestore.
 */
export function createAlert(firestore: Firestore, alertData: Omit<Alert, 'id'>) {
  const collectionRef = collection(firestore, 'alerts');

  const dataToSave = {
    ...alertData,
    createdAt: serverTimestamp(),
  };

  addDoc(collectionRef, dataToSave)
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
    reviewedAt: serverTimestamp(),
  };

  if (reviewNotes) {
    dataToUpdate.reviewNotes = reviewNotes;
  }

  updateDoc(docRef, dataToUpdate)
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
