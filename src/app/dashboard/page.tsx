'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { User } from '@/lib/types';


export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<User>(userDocRef);

  useEffect(() => {
    if (isAuthLoading || isProfileLoading) {
      return; // Wait for loading to complete
    }

    if (!user || !userProfile) {
      router.replace('/login');
    } else {
      router.replace(`/dashboard/${userProfile.role}`);
    }
  }, [user, userProfile, isAuthLoading, isProfileLoading, router]);

  return (
     <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
    </div>
  );
}
