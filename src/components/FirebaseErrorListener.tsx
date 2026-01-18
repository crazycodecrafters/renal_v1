'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      const context = error.toContextObject();
      console.error('Firestore Permission Error Context:', context);
      
      const description = `You do not have permission to ${context.operation} the document at '${context.path}'. Please check security rules and user permissions.`;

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
