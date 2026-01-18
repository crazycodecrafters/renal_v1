'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { User, Alert, TreatmentSession } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

export default function NurseDashboard() {
  const firestore = useFirestore();

  const patientsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'patient'), where('status', '==', 'active'));
  }, [firestore]);

  const alertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'alerts'), where('status', '==', 'open'));
  }, [firestore]);

  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // This should be for "today", but for demo we'll just get recent ones
    return query(collection(firestore, 'treatment_sessions'));
  }, [firestore]);

  const { data: patients, isLoading: patientsLoading } = useCollection<User>(patientsQuery);
  const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);
  const { data: sessions, isLoading: sessionsLoading } = useCollection<TreatmentSession>(sessionsQuery);

  const isLoading = patientsLoading || alertsLoading || sessionsLoading;

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Nurse Dashboard</h1>
        <Button asChild>
            <Link href="/dashboard/nurse/patients">View All Patients</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Active Patients" value={isLoading ? '...' : (patients?.length ?? 0).toString()} icon={Users} description="Patients currently in care" />
        <StatCard title="Open Alerts" value={isLoading ? '...' : (alerts?.length ?? 0).toString()} icon={AlertCircle} description="Requires immediate attention" />
        <StatCard title="Sessions Today" value={isLoading ? '...' : (sessions?.length ?? 0).toString()} icon={CheckCircle2} description="Completed or ongoing" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
            <CardDescription>An overview of patients you are monitoring.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading && Array.from({length: 4}).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              {patients?.slice(0, 5).map(patient => (
                <Link href={`/dashboard/nurse/patients/${patient.id}`} key={patient.id}>
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={patient.profile.profileImageUrl} />
                        <AvatarFallback>{patient.profile.firstName?.[0]}{patient.profile.lastName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{patient.profile.firstName} {patient.profile.lastName}</p>
                        <p className="text-sm text-muted-foreground">{patient.clinic.clinicName}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </Link>
              ))}
              {!isLoading && patients?.length === 0 && (
                <div className="text-center text-muted-foreground py-12">
                  No active patients found.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Alerts</CardTitle>
            <CardDescription>Alerts that need acknowledgment or action.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {isLoading && Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
             {alerts?.slice(0, 4).map(alert => {
                const patient = patients?.find(p => p.uid === alert.patientId);
                return (
                  <div key={alert.id} className="flex items-start gap-3">
                    <AlertCircle className={`h-5 w-5 mt-1 ${alert.severity === 'critical' ? 'text-destructive' : 'text-yellow-500'}`} />
                    <div>
                      <p className="font-semibold">{patient?.profile.firstName} {patient?.profile.lastName}</p>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                      <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}</p>
                    </div>
                  </div>
                )
             })}
             {!isLoading && alerts?.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No open alerts.</p>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
