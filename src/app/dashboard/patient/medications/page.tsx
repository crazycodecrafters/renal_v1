'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Pill, History, CheckCircle, Bell, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { startOfDay, endOfDay } from "date-fns";
import type { Medication, MedicationLog } from "@/lib/types";
import { logMedication } from "@/firebase/firestore/writes";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function MedicationsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const medicationsQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      return query(
          collection(firestore, 'medications'),
          where('patientId', '==', user.uid)
      );
  }, [firestore, user]);

  const medicationLogsQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      const todayStart = startOfDay(new Date());
      const todayEnd = endOfDay(new Date());
      return query(
          collection(firestore, 'medication_logs'),
          where('patientId', '==', user.uid),
          where('takenAt', '>=', todayStart.toISOString()),
          where('takenAt', '<=', todayEnd.toISOString())
      );
  }, [firestore, user]);

  const { data: medications, isLoading: medsLoading } = useCollection<Medication>(medicationsQuery);
  const { data: medLogs, isLoading: logsLoading } = useCollection<MedicationLog>(medicationLogsQuery);

  const isLoading = medsLoading || logsLoading;

  const takenMedicationIds = new Set(medLogs?.map(log => log.medicationId) ?? []);
  
  // Note: 'missed' status logic would be more complex, involving time of day.
  // For now, we'll just show 'taken' or 'due'.
  const medicationStatuses = medications?.map(med => ({
      ...med,
      status: takenMedicationIds.has(med.medicationId) ? 'taken' : 'due',
  })) ?? [];

  const takenCount = takenMedicationIds.size;
  const totalCount = medications?.length ?? 0;
  const adherence = totalCount > 0 ? (takenCount / totalCount) * 100 : 0;

  const handleTakeMedication = async (medicationId: string, medicationName: string) => {
    if (!firestore || !user) return;
    try {
        await logMedication(firestore, user.uid, medicationId, medicationName);
        toast({
            title: "Medication Logged",
            description: `${medicationName} has been marked as taken.`,
        });
    } catch (error) {
        toast({
            variant: 'destructive',
            title: "Logging Failed",
            description: "Could not log medication. Please try again.",
        });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><Pill /> Medication Management</CardTitle>
            <CardDescription>A detailed view of your medication schedule, adherence history, and educational resources.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Today's Adherence</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        {isLoading ? <Skeleton className="h-20 w-full" /> : (
                            <>
                                <div className="text-5xl font-bold">{adherence.toFixed(0)}%</div>
                                <Progress value={adherence} className="mt-2 h-2" />
                                <p className="text-sm text-muted-foreground mt-2">{takenCount} of {totalCount} doses taken today.</p>
                            </>
                        )}
                    </CardContent>
                </Card>
                <div className="md:col-span-2 space-y-4">
                    {isLoading && Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                    {medicationStatuses.map(med => (
                        <Card key={med.id} className={`flex items-center justify-between p-4 ${med.status === 'taken' ? 'bg-green-50/50' : ''}`}>
                            <div className="flex items-center gap-4">
                                {med.status === 'taken' && <CheckCircle className="h-8 w-8 text-green-500" />}
                                {med.status === 'due' && <Bell className="h-8 w-8 text-yellow-500 animate-pulse" />}
                                <div>
                                    <p className="font-semibold">{med.name} - {med.dose}</p>
                                    <p className="text-sm text-muted-foreground capitalize">{med.frequency}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant={med.status === 'taken' ? 'default' : 'secondary'} className={`capitalize ${med.status === 'taken' ? 'bg-green-600' : ''}`}>{med.status}</Badge>
                                {med.status === 'due' && <Button size="sm" onClick={() => handleTakeMedication(med.medicationId, med.name)}>Take Now</Button>}
                            </div>
                        </Card>
                    ))}
                    {!isLoading && medicationStatuses.length === 0 && <p className="text-center text-muted-foreground py-8">No medications prescribed.</p>}
                </div>
            </div>
        </CardContent>
      </Card>
       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><History /> Adherence History</CardTitle>
            <CardDescription>Your medication adherence over the past 30 days.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Chart displaying adherence history will be here.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
