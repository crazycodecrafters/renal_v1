'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/dashboard/stat-card";
import { Users, Bot, AlertTriangle, ChevronRight } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { User, Alert, AIInference } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function DoctorDashboard() {
  const firestore = useFirestore();

  // In a real app, patients would be assigned to a doctor.
  // For now, we'll query all patients.
  const patientsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'patient'));
  }, [firestore]);
  
  const alertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'alerts'), where('severity', 'in', ['high', 'critical']));
  }, [firestore]);
  
  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'ai_inferences'), where('status', '==', 'pending_review'));
  }, [firestore]);

  const { data: patients, isLoading: patientsLoading } = useCollection<User>(patientsQuery);
  const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);
  const { data: reviews, isLoading: reviewsLoading } = useCollection<AIInference>(reviewsQuery);
  
  const isLoading = patientsLoading || alertsLoading || reviewsLoading;

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Doctor's Dashboard</h1>
        <Button asChild>
            <Link href="/dashboard/doctor/patients">View All Patients</Link>
        </Button>
      </div>
      
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Patients" value={isLoading ? '...' : (patients?.length ?? 0).toString()} icon={Users} description="All patients in the clinic" />
        <StatCard title="High-Risk Patients" value={isLoading ? '...' : (alerts?.length ?? 0).toString()} icon={AlertTriangle} description="Patients with high/critical alerts" />
        <StatCard title="Pending AI Reviews" value={isLoading ? '...' : (reviews?.length ?? 0).toString()} icon={Bot} description="AI assessments needing approval" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>High-Risk Patients</CardTitle>
            <CardDescription>Patients with recent high or critical alerts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Patient</TableHead>
                        <TableHead>Alert</TableHead>
                        <TableHead>Severity</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && Array.from({length: 3}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        </TableRow>
                    ))}
                    {alerts?.slice(0, 5).map(alert => {
                        const patient = patients?.find(p => p.uid === alert.patientId);
                        return (
                             <TableRow key={alert.id} className="cursor-pointer">
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9">
                                        <AvatarImage src={patient?.profile.profileImageUrl} alt="Avatar" />
                                        <AvatarFallback>{patient?.profile.firstName?.[0]}{patient?.profile.lastName?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{patient?.profile.firstName} {patient?.profile.lastName}</p>
                                        <p className="text-xs text-muted-foreground">{patient?.email}</p>
                                    </div>
                                    </div>
                                </TableCell>
                                <TableCell>{alert.message}</TableCell>
                                <TableCell>
                                    <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'} className="capitalize">{alert.severity}</Badge>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                     {!isLoading && alerts?.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className="h-24 text-center">No high-risk patients at this time.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Pending AI Reviews</CardTitle>
                    <CardDescription>AI-generated insights awaiting your approval.</CardDescription>
                </div>
                 <Button asChild variant="outline">
                    <Link href="/dashboard/doctor/ai-review">View All</Link>
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                {isLoading && Array.from({length: 2}).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                {reviews?.slice(0, 3).map(review => {
                     const patient = patients?.find(p => p.uid === review.patientId);
                     return (
                        <Link href={`/dashboard/doctor/patients/${review.patientId}?review=${review.id}`} key={review.id} className="block p-3 rounded-lg hover:bg-muted/50">
                           <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold">{patient?.profile.firstName} {patient?.profile.lastName}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {review.output.riskLevel.charAt(0).toUpperCase() + review.output.riskLevel.slice(1)} Risk Detected
                                    </p>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                           </div>
                        </Link>
                     )
                })}
                 {!isLoading && reviews?.length === 0 && (
                    <div className="text-center text-muted-foreground py-12">
                        No pending reviews.
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
