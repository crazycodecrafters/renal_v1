'use client';

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useFirestore, useMemoFirebase, useAuth } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { Alert, User } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { updateAlertStatus } from "@/firebase/firestore/writes";
import { useToast } from "@/hooks/use-toast";

type StatusFilter = "all" | "open" | "acknowledged" | "resolved";
type SeverityFilter = "all" | "critical" | "high" | "medium" | "low";

export default function NurseAlertsPage() {
    const firestore = useFirestore();
    const { user: currentUser } = useAuth();
    const { toast } = useToast();

    const [statusFilter, setStatusFilter] = useState<StatusFilter>('open');
    const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
    const [loadingAlertId, setLoadingAlertId] = useState<string | null>(null);

    const alertsQuery = useMemoFirebase(() => 
        firestore ? query(collection(firestore, 'alerts'), orderBy('createdAt', 'desc')) : null, 
    [firestore]);
    const usersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);

    const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);
    const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);

    const isLoading = alertsLoading || usersLoading;

    const userMap = useMemo(() => {
        if (!users) return new Map();
        return new Map(users.map(u => [u.uid, `${u.profile.firstName} ${u.profile.lastName}`]));
    }, [users]);

    const filteredAlerts = useMemo(() => {
        return alerts?.filter(alert => {
            const statusMatch = statusFilter === 'all' || alert.status === statusFilter;
            const severityMatch = severityFilter === 'all' || alert.severity === severityFilter;
            return statusMatch && severityMatch;
        })
    }, [alerts, statusFilter, severityFilter]);

    const handleUpdateStatus = async (alert: Alert, newStatus: "acknowledged" | "resolved") => {
        if (!firestore || !currentUser) return;
        setLoadingAlertId(alert.id);
        try {
            await updateAlertStatus(firestore, alert.id, newStatus, currentUser.uid);
            toast({
                title: "Alert Updated",
                description: `Alert for ${userMap.get(alert.patientId)} has been ${newStatus}.`
            });
        } catch (error) {
            toast({ variant: 'destructive', title: "Update Failed" });
        } finally {
            setLoadingAlertId(null);
        }
    }

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><ShieldCheck /> Alert Management</CardTitle>
            <CardDescription>A centralized dashboard to manage, acknowledge, and resolve all patient alerts.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Select value={statusFilter} onValueChange={(v: StatusFilter) => setStatusFilter(v)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="acknowledged">Acknowledged</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select value={severityFilter} onValueChange={(v: SeverityFilter) => setSeverityFilter(v)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by severity" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Severities</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
          <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Alert Details</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {isLoading && Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-28 ml-auto" /></TableCell>
                    </TableRow>
                ))}
                {filteredAlerts?.map(alert => (
                     <TableRow key={alert.id} className={alert.severity === 'critical' ? 'bg-destructive/10 hover:bg-destructive/20' : ''}>
                        <TableCell className="font-medium">{userMap.get(alert.patientId) || 'Unknown Patient'}</TableCell>
                        <TableCell>
                            <Badge variant={alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'secondary'} className="capitalize">{alert.severity}</Badge>
                        </TableCell>
                        <TableCell>
                            <p className="font-semibold">{alert.code.replace(/_/g, ' ')}</p>
                            <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </TableCell>
                        <TableCell>
                            <Badge variant={alert.status === 'open' ? 'outline' : 'default'} className="capitalize">{alert.status}</Badge>
                        </TableCell>
                         <TableCell className="text-muted-foreground">{formatDistanceToNow(new Date(alert.createdAt), {addSuffix: true})}</TableCell>
                         <TableCell className="text-right">
                             {alert.status === 'open' && (
                                <Button variant="default" size="sm" onClick={() => handleUpdateStatus(alert, 'acknowledged')} disabled={loadingAlertId === alert.id}>
                                    {loadingAlertId === alert.id ? '...' : 'Acknowledge'}
                                </Button>
                             )}
                              {alert.status === 'acknowledged' && (
                                <Button variant="outline" size="sm" onClick={() => handleUpdateStatus(alert, 'resolved')} disabled={loadingAlertId === alert.id}>
                                     {loadingAlertId === alert.id ? '...' : 'Resolve'}
                                </Button>
                             )}
                         </TableCell>
                     </TableRow>
                ))}
                {!isLoading && filteredAlerts?.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            No alerts match the current filters.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
