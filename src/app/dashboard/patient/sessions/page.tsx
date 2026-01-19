'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HeartPulse, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import type { TreatmentSession } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionHistoryItem } from "@/components/dashboard/patient/session-history-item";

export default function SessionsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const sessionsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
        collection(firestore, 'treatment_sessions'),
        where('patientId', '==', user.uid),
        orderBy('date', 'desc')
    );
  }, [user, firestore]);

  const { data: sessions, isLoading } = useCollection<TreatmentSession>(sessionsQuery);

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2"><HeartPulse /> Treatment Sessions</h1>
                <p className="text-muted-foreground">View your full history of treatment sessions and detailed reports.</p>
            </div>
            <Button asChild>
                <Link href="/dashboard/patient/sessions/new"><Plus className="mr-2 h-4 w-4" /> Log New Session</Link>
            </Button>
        </div>
      <Card>
        <CardHeader>
            <CardTitle>Session History</CardTitle>
            <CardDescription>Your complete record of past dialysis treatments.</CardDescription>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
            {isLoading && Array.from({length: 4}).map((_, i) => (
                 <Card key={i} className="p-4"><Skeleton className="h-16 w-full" /></Card>
            ))}
            {sessions?.map(session => (
                <SessionHistoryItem key={session.id} session={session} />
            ))}
            {!isLoading && sessions?.length === 0 && (
                 <div className="text-center text-muted-foreground py-16">
                    <p className="mb-2">No sessions have been logged yet.</p>
                     <Button asChild variant="link">
                        <Link href="/dashboard/patient/sessions/new">Log your first session</Link>
                    </Button>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
