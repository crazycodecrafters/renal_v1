'use client';

import { useState, useEffect } from 'react';
import {
  onSnapshot,
  Query,
  DocumentData,
  SnapshotOptions,
  FirestoreError,
  QuerySnapshot,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// A modified version of the default useCollection hook to include document IDs
export function useCollection<T>(
  query: Query<T> | null,
  options?: SnapshotOptions
) {
  const firestore = useFirestore();
  const [data, setData] = useState<(T & { id: string })[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!firestore || !query) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const unsubscribe = onSnapshot(
      query,
      (snapshot: QuerySnapshot<T>) => {
        const result: (T & { id: string })[] = [];
        snapshot.forEach((doc) => {
          result.push({ ...doc.data(options), id: doc.id });
        });
        setData(result);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        if (err.code === 'permission-denied') {
          let path = 'unknown collection';
          try {
            // This is an unsafe access to an internal property, but it's often the only way to get the path from a Query object.
            if (query && (query as any)._query && (query as any)._query.path && (query as any)._query.path.segments) {
              path = (query as any)._query.path.segments.join('/');
            }
          } catch (e) {
            console.warn("Could not determine path for Firestore permission error on a collection query.", e);
          }
          const permissionError = new FirestorePermissionError({
            path: path,
            operation: 'list',
          });
          errorEmitter.emit('permission-error', permissionError);
        }
        setError(err);
        setIsLoading(false);
        console.error(`Error fetching collection:`, err);
      }
    );

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore, query]); // options is intentionally left out, as it's not stable

  return { data, isLoading, error };
}
