'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HeartPulse, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import type { TreatmentSession } from "@/lib/types";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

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
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Duration (min)</TableHead>
                        <TableHead>Fluid Removed (mL)</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && Array.from({length: 4}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                    {sessions?.map(session => (
                        <TableRow key={session.id}>
                            <TableCell className="font-medium">{format(new Date(session.date), "PPP")}</TableCell>
                            <TableCell>{session.durationMinutes}</TableCell>
                            <TableCell>{session.fluidRemoved}</TableCell>
                            <TableCell>
                                <Badge variant={session.status === 'completed' || session.status === 'approved' ? 'default' : 'secondary'} className="capitalize">{session.status.replace('_', ' ')}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/dashboard/patient/sessions/${session.id}`}>View Details</Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && sessions?.length === 0 && (
                         <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">No sessions have been logged yet.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
