'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/lib/types';

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem('userRole') as UserRole;
    if (role) {
      router.replace(`/dashboard/${role}`);
    } else {
      router.replace('/');
    }
  }, [router]);

  // Keep loading screen until redirect happens
  useEffect(() => {
    const timer = setTimeout(() => {
        setIsLoading(false);
        // If still here after timeout, redirect to login
        if (!localStorage.getItem('userRole')) {
            router.replace('/');
        }
    }, 5000); // 5 second timeout as a fallback

    return () => clearTimeout(timer);
  }, [router]);


  return (
     <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
    </div>
  );
}
