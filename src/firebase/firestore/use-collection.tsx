'use client';

import { useState, useEffect } from 'react';
import {
  onSnapshot,
  Query,
  DocumentData,
  SnapshotOptions,
  FirestoreError,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCollection<T>(
  query: Query<T> | null,
  options?: SnapshotOptions
) {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!firestore || !query) {
      return;
    }

    setIsLoading(true);
    const unsubscribe = onSnapshot(
      query,
      (snapshot) => {
        const result: T[] = [];
        snapshot.forEach((doc) => {
          result.push(doc.data(options));
        });
        setData(result);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        if (err.code === 'permission-denied') {
          errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({ path: query.path, operation: 'list' })
          );
        }
        setError(err);
        setIsLoading(false);
        console.error(`Error fetching collection at ${query.path}:`, err);
      }
    );

    return () => unsubscribe();
  }, [firestore, query, options]);

  return { data, isLoading, error };
}
