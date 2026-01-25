'use client';

import { useMemo, useState } from "react";
import { notFound, useRouter, useParams } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User as UserIcon, Cake, BriefcaseMedical, AlertTriangle, HeartPulse } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useDoc, useCollection, useFirestore, useMemoFirebase, useAuth } from "@/firebase";
import { doc, collection, query, where, orderBy, limit } from 'firebase/firestore';
import type { User, TreatmentSession, Alert } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";
import { format, formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { updateAlertStatus, updateSessionStatus } from "@/firebase/firestore/writes";
import Link from "next/link";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, ComposedChart } from 'recharts';
import { ChartContainer, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';

const chartConfig = {
  preWeight: { label: "Pre-Weight (kg)", color: "hsl(var(--chart-2))" },
  postWeight: { label: "Post-Weight (kg)", color: "hsl(var(--chart-1))" },
  fluidRemoved: { label: "Fluid Removed (mL)", color: "hsl(var(--chart-3))" },
  dryWeight: { label: "Dry Weight (kg)", color: "hsl(var(--destructive))" },
  systolic: { label: "Systolic", color: "hsl(var(--chart-4))" },
  diastolic: { label: "Diastolic", color: "hsl(var(--chart-5))" },
} satisfies ChartConfig;


export default function NursePatientDetailPage() {
  const params = useParams();
  const patientId = params.patientId as string;
  const firestore = useFirestore();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [loadingState, setLoadingState] = useState<{ [key: string]: boolean }>({});


  const patientDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'users', patientId);
  }, [firestore, patientId]);

  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'treatment_sessions'), where('patientId', '==', patientId), orderBy('date', 'desc'), limit(15));
  }, [firestore, patientId]);

  const alertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'alerts'), where('patientId', '==', patientId), where('status', '==', 'open'));
  }, [firestore, patientId]);

  const { data: patient, isLoading: patientLoading } = useDoc<User>(patientDocRef);
  const { data: sessions, isLoading: sessionsLoading } = useCollection<TreatmentSession>(sessionsQuery);
  const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);

  const isLoading = patientLoading || sessionsLoading || alertsLoading;
  
  const chartData = useMemo(() => {
    if (!sessions) return [];
    return sessions.map(s => ({
        date: format(new Date(s.date), 'MMM d'),
        preWeight: s.pre.weightKg,
        postWeight: s.post.weightKg,
        fluidRemoved: s.fluidRemoved,
        preSystolic: s.pre.bp.systolic,
        preDiastolic: s.pre.bp.diastolic,
    })).reverse();
  }, [sessions]);


  const handleUpdateSession = async (sessionId: string, status: 'approved' | 'rejected') => {
    if (!firestore || !currentUser) return;
    setLoadingState(prev => ({ ...prev, [sessionId]: true }));
    try {
        await updateSessionStatus(firestore, sessionId, status, currentUser.uid);
        toast({ title: 'Session Updated', description: `Session has been ${status}.` });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Update Failed' });
    } finally {
        setLoadingState(prev => ({ ...prev, [sessionId]: false }));
    }
  }

  const handleAcknowledgeAlert = async (alertId: string) => {
    if (!firestore || !currentUser) return;
    setLoadingState(prev => ({ ...prev, [alertId]: true }));
    try {
        await updateAlertStatus(firestore, alertId, 'acknowledged', currentUser.uid);
        toast({ title: 'Alert Acknowledged' });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Update Failed' });
    } finally {
        setLoadingState(prev => ({ ...prev, [alertId]: false }));
    }
  }


  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in-0">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
         <Card>
            <CardHeader><Skeleton className="h-6 w-1/3" /></CardHeader>
            <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                    <Skeleton className="h-[250px] w-full" />
                    <Skeleton className="h-[250px] w-full" />
                </div>
            </CardContent>
        </Card>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
              <CardContent><Skeleton className="h-40 w-full" /></CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
              <CardContent><Skeleton className="h-20 w-full" /></CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return notFound();
  }
  
  const calculateAge = (dob: string): number => {
    if (!dob) return 0;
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
            <AvatarFallback>{patient.profile.firstName?.[0]}{patient.profile.lastName?.[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">{patient.profile.firstName} {patient.profile.lastName}</h1>
            <p className="text-muted-foreground flex items-center gap-4 flex-wrap">
              <span><UserIcon className="inline h-4 w-4 mr-1" />{patient.profile.gender}</span>
              {patient.profile.dateOfBirth && <span><Cake className="inline h-4 w-4 mr-1" />{calculateAge(patient.profile.dateOfBirth)} years old</span>}
              <span><BriefcaseMedical className="inline h-4 w-4 mr-1" />{patient.clinic.clinicName}</span>
            </p>
          </div>
        </div>
         <Button asChild>
            <Link href={`/dashboard/patient/sessions/new?patientId=${patientId}`}>Start New Session</Link>
          </Button>
      </div>

       <Card>
            <CardHeader>
                <CardTitle>Health Dashboard</CardTitle>
                <CardDescription>Recent trends from the last 15 sessions.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle>Weight & Fluid Trends</CardTitle>
                    </CardHeader>
                    <ComposedChart data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis yAxisId="weight" orientation="left" />
                        <YAxis yAxisId="fluid" orientation="right" />
                        <Tooltip content={<ChartTooltipContent />} />
                        <Legend />
                        <Bar yAxisId="fluid" dataKey="fluidRemoved" fill="var(--color-fluidRemoved)" radius={4} />
                        <Line yAxisId="weight" type="monotone" dataKey="preWeight" stroke="var(--color-preWeight)" strokeWidth={2} dot={false} />
                        <Line yAxisId="weight" type="monotone" dataKey="postWeight" stroke="var(--color-postWeight)" strokeWidth={2} dot={false} />
                        {patient.profile.currentDryWeight && <ReferenceLine yAxisId="weight" y={patient.profile.currentDryWeight} label="Dry Weight" stroke="var(--color-dryWeight)" strokeDasharray="3 3" />}
                    </ComposedChart>
                </ChartContainer>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                     <CardHeader className="p-0 mb-4">
                        <CardTitle>Pre-Session Blood Pressure</CardTitle>
                    </CardHeader>
                    <LineChart data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis />
                        <Tooltip content={<ChartTooltipContent indicator="dot"/>} />
                        <Legend />
                        <Line type="monotone" dataKey="preSystolic" name="Systolic" stroke="var(--color-systolic)" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="preDiastolic" name="Diastolic" stroke="var(--color-diastolic)" strokeWidth={2} dot={false} />
                    </LineChart>
                </ChartContainer>
            </CardContent>
        </Card>
        
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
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
            <Card>
                <CardHeader>
                    <CardTitle>Recent Treatment Sessions</CardTitle>
                    <CardDescription>Review and approve patient-logged sessions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead>Fluid Removed</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sessions?.map(s => (
                                <TableRow key={s.id}>
                                    <TableCell>{format(new Date(s.date), 'PP p')}</TableCell>
                                    <TableCell>{s.durationMinutes} min</TableCell>
                                    <TableCell>{s.fluidRemoved} ml</TableCell>
                                    <TableCell>
                                        <Badge variant={s.status === 'completed' || s.status === 'approved' ? 'default' : 'secondary'} className="capitalize">{s.status.replace('_', ' ')}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {s.status === 'pending_review' ? (
                                            <div className="flex gap-2 justify-end">
                                                <Button variant="outline" size="sm" onClick={() => handleUpdateSession(s.id, 'approved')} disabled={loadingState[s.id]}>Approve</Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleUpdateSession(s.id, 'rejected')} disabled={loadingState[s.id]}>Reject</Button>
                                            </div>
                                        ) : (
                                             <Button asChild variant="ghost" size="sm">
                                                <Link href={`/dashboard/patient/sessions/${s.id}`}>View</Link>
                                             </Button>
                                        )}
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
             <Card>
                <CardHeader>
                    <CardTitle>Active Alerts</CardTitle>
                     <CardDescription>Alerts requiring acknowledgement.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {alerts?.map(a => (
                         <div key={a.id} className="flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                            <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                            <div>
                                <p className="font-semibold text-destructive">{a.code.replace(/_/g, ' ')}</p>
                                <p className="text-sm text-muted-foreground">{a.message}</p>
                                 <p className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(new Date(a.createdAt), {addSuffix: true})}</p>
                                 <Button size="sm" variant="secondary" className="mt-2 h-7" onClick={() => handleAcknowledgeAlert(a.id)} disabled={loadingState[a.id]}>
                                    {loadingState[a.id] ? '...' : 'Acknowledge'}
                                 </Button>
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
