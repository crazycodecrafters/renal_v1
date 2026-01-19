'use client';

import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User as UserIcon, Cake, BriefcaseMedical, HeartPulse } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RiskAssessmentCard from "@/components/dashboard/risk-assessment-card";
import { useDoc, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where, orderBy } from 'firebase/firestore';
import type { User, TreatmentSession, Alert } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function PatientDetailPage({ params }: { params: { patientId: string } }) {
  const { patientId } = params;
  const firestore = useFirestore();

  const patientDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'users', patientId);
  }, [firestore, patientId]);

  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'treatment_sessions'), where('patientId', '==', patientId), orderBy('date', 'desc'));
  }, [firestore, patientId]);

  const alertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'alerts'), where('patientId', '==', patientId), where('status', '==', 'open'));
  }, [firestore, patientId]);

  const { data: patient, isLoading: patientLoading } = useDoc<User>(patientDocRef);
  const { data: sessions, isLoading: sessionsLoading } = useCollection<TreatmentSession>(sessionsQuery);
  const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);

  const isLoading = patientLoading || sessionsLoading || alertsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card><CardHeader><Skeleton className="h-6 w-48" /></CardHeader><CardContent><Skeleton className="h-40 w-full" /></CardContent></Card>
          </div>
          <div className="space-y-6">
            <Card><CardHeader><Skeleton className="h-6 w-40" /></CardHeader><CardContent><Skeleton className="h-24 w-full" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-6 w-32" /></CardHeader><CardContent><Skeleton className="h-20 w-full" /></CardContent></Card>
          </div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return notFound();
  }
  
  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
  };

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-2 border-primary">
            <AvatarImage src={patient.profile.profileImageUrl} alt="Patient Avatar" />
            <AvatarFallback>{patient.profile.firstName[0]}{patient.profile.lastName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">{patient.profile.firstName} {patient.profile.lastName}</h1>
            <p className="text-muted-foreground flex items-center gap-4 flex-wrap">
              <span><UserIcon className="inline h-4 w-4 mr-1" />{patient.profile.gender}</span>
              <span><Cake className="inline h-4 w-4 mr-1" />{calculateAge(patient.profile.dateOfBirth)} years old</span>
              <span><BriefcaseMedical className="inline h-4 w-4 mr-1" />{patient.clinic.clinicName}</span>
            </p>
          </div>
        </div>
        <Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className={`capitalize text-base ${patient.status === 'active' ? 'bg-green-100 text-green-800' : ''}`}>{patient.status}</Badge>
      </div>
      
      {patient.profile.comorbidities && patient.profile.comorbidities.length > 0 && (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><HeartPulse/> Comorbidities</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {patient.profile.comorbidities.map(c => <Badge key={c.condition} variant="secondary">{c.condition}</Badge>)}
                </div>
            </CardContent>
        </Card>
      )}
        
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Treatment Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead>Fluid Removed</TableHead>
                                <TableHead>Post-BP</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sessions?.map(s => (
                                <TableRow key={s.id}>
                                    <TableCell>{format(new Date(s.date), 'PP')}</TableCell>
                                    <TableCell>{s.durationMinutes} min</TableCell>
                                    <TableCell>{s.fluidRemoved} ml</TableCell>
                                    <TableCell>{s.post?.bp.systolic}/{s.post?.bp.diastolic}</TableCell>
                                    <TableCell>
                                        <Badge variant={s.status === 'completed' ? 'default' : 'secondary'} className="capitalize">{s.status.replace('_', ' ')}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {sessions?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">No treatment sessions found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <RiskAssessmentCard patient={patient} session={sessions?.[0]} />
            <Card>
                <CardHeader>
                    <CardTitle>Active Alerts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {alerts?.map(a => (
                         <div key={a.id} className="flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                            <div>
                                <p className="font-semibold text-destructive">{a.code.replace(/_/g, ' ')}</p>
                                <p className="text-sm text-muted-foreground">{a.message}</p>
                            </div>
                        </div>
                    ))}
                    {alerts?.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No active alerts.</p>}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
