'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      // Defensive check in case a malformed error is emitted.
      const context = error?.toContextObject ? error.toContextObject() : {};
      
      const operation = context.operation || 'perform an operation';
      const path = context.path || 'an unknown location';
      const description = `You do not have permission to ${operation} on '${path}'. Please check security rules and user permissions.`;

      toast({
        variant: 'destructive',
        title: 'Firestore Permission Denied',
        description: description,
        duration: 10000,
      });
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [toast]);

  return null;
}
