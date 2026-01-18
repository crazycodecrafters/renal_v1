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
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Users, AlertCircle, CheckCircle2 } from "lucide-react";
import { alerts, patients } from "@/lib/mock-data";
import { Alert, User } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/dashboard/stat-card";

const getAlertVariant = (severity: Alert['severity']) => {
  switch (severity) {
    case 'critical':
    case 'high':
      return 'destructive';
    case 'medium':
      return 'secondary';
    default:
      return 'default';
  }
};

const getAlertIconColor = (severity: Alert['severity']) => {
    switch (severity) {
        case 'critical':
        case 'high':
          return 'text-red-500';
        case 'medium':
          return 'text-yellow-500';
        default:
          return 'text-blue-500';
      }
}

export default function NurseDashboard() {
  const openAlerts = alerts.filter(a => a.status === 'open');

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Nurse Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Active Patients" value={patients.filter(p => p.status === 'active').length.toString()} icon={Users} description="Patients currently in care" />
        <StatCard title="Open Alerts" value={openAlerts.length.toString()} icon={AlertCircle} description="Requires immediate attention" />
        <StatCard title="Sessions Today" value="8" icon={CheckCircle2} description="Completed or ongoing" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
            <CardDescription>Overview of patients you are monitoring.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Session</TableHead>
                   <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient.uid}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={patient.profile.profileImageUrl} alt="Avatar" />
                          <AvatarFallback>{patient.profile.firstName[0]}{patient.profile.lastName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-medium">{patient.profile.firstName} {patient.profile.lastName}</p>
                            <p className="text-xs text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                    </TableCell>
                     <TableCell>
                      <Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className={patient.status === 'active' ? 'bg-green-100 text-green-800' : ''}>
                        {patient.status}
                      </Badge>
                    </TableCell>
                     <TableCell>
                        {new Date().toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                        <Button variant="outline" size="sm">View</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Alerts</CardTitle>
            <CardDescription>Alerts that need acknowledgment or action.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {openAlerts.length > 0 ? openAlerts.map((alert) => (
              <div key={alert.alertId} className="flex items-start gap-4">
                 <AlertCircle className={`h-5 w-5 mt-1 flex-shrink-0 ${getAlertIconColor(alert.severity)}`} />
                <div className="flex-1">
                  <p className="font-medium text-sm">{alert.message}</p>
                  <p className="text-xs text-muted-foreground">
                    {alert.patient?.profile.firstName} {alert.patient?.profile.lastName} - <span className="capitalize">{alert.severity}</span>
                  </p>
                </div>
                <Button variant="ghost" size="sm">Ack</Button>
              </div>
            )) : <p className="text-sm text-muted-foreground text-center py-8">No open alerts.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
