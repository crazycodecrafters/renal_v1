'use client';

import { StatCard } from "@/components/dashboard/stat-card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { User, Alert, TreatmentSession } from "@/lib/types";
import { BriefcaseMedical, Users, Bot, ShieldCheck, Activity } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format, formatDistanceToNow } from 'date-fns';


export default function AdminDashboard() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const alertsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'alerts') : null, [firestore]);
  const sessionsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'treatment_sessions') : null, [firestore]);
  const inferencesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'ai_inferences') : null, [firestore]);
  

  const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);
  const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);
  const { data: sessions, isLoading: sessionsLoading } = useCollection<TreatmentSession>(sessionsQuery);
  const { data: inferences, isLoading: inferencesLoading } = useCollection<any>(inferencesQuery);

  const patientCount = users?.filter(u => u.role === 'patient').length || 0;
  const clinicianCount = users?.filter(u => u.role === 'doctor' || u.role === 'nurse').length || 0;
  const openAlerts = alerts?.filter(a => a.status === 'open').length || 0;
  const pendingReviews = inferences?.filter((i: any) => i.status === 'pending_review').length || 0;
  
  const isLoading = usersLoading || alertsLoading || sessionsLoading || inferencesLoading;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Patients" value={isLoading ? '...' : patientCount.toString()} icon={Users} description="All enrolled patients" />
        <StatCard title="Total Clinicians" value={isLoading ? '...' : clinicianCount.toString()} icon={BriefcaseMedical} description="Doctors and Nurses" />
        <StatCard title="Open Alerts" value={isLoading ? '...' : openAlerts.toString()} icon={ShieldCheck} description="Alerts needing attention" />
        <StatCard title="Pending AI Reviews" value={isLoading ? '...' : pendingReviews.toString()} icon={Bot} description="AI insights to be approved" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>System Activity</CardTitle>
                    <CardDescription>Recent events across the platform.</CardDescription>
                </div>
                 <Button asChild variant="outline">
                    <Link href="/dashboard/admin/compliance">View Audit Logs</Link>
                </Button>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Time</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {/* This would be populated by an `audit_logs` collection */}
                        <TableRow>
                            <TableCell><Badge variant="secondary">SESSION</Badge></TableCell>
                            <TableCell className="font-medium">Session Completed</TableCell>
                            <TableCell className="text-muted-foreground">Dr. Alan Grant</TableCell>
                            <TableCell className="text-muted-foreground">5m ago</TableCell>
                        </TableRow>
                         <TableRow>
                            <TableCell><Badge variant="destructive">ALERT</Badge></TableCell>
                            <TableCell className="font-medium">Critical Alert Triggered</TableCell>
                            <TableCell className="text-muted-foreground">System</TableCell>
                            <TableCell className="text-muted-foreground">12m ago</TableCell>
                        </TableRow>
                         <TableRow>
                            <TableCell><Badge color="blue">USER</Badge></TableCell>
                            <TableCell className="font-medium">User Suspended</TableCell>
                            <TableCell className="text-muted-foreground">admin@apollo.com</TableCell>
                            <TableCell className="text-muted-foreground">1h ago</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Real-time service status.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        <span className="font-medium">Firebase Auth</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <div className="h-2 w-2 rounded-full bg-green-500" />
                        <span className="text-sm text-muted-foreground">Operational</span>
                    </div>
                </div>
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        <span className="font-medium">Firestore</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <div className="h-2 w-2 rounded-full bg-green-500" />
                        <span className="text-sm text-muted-foreground">Operational</span>
                    </div>
                </div>
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        <span className="font-medium">Cloud Functions</span>
                    </div>
                     <div className="flex items-center gap-2">
                         <div className="h-2 w-2 rounded-full bg-green-500" />
                        <span className="text-sm text-muted-foreground">Operational</span>
                    </div>
                </div>
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        <span className="font-medium">Gemini API</span>
                    </div>
                     <div className="flex items-center gap-2">
                         <div className="h-2 w-2 rounded-full bg-orange-500" />
                        <span className="text-sm text-muted-foreground">Degraded</span>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
