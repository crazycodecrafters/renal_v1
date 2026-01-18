'use client';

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
} from "@/components/ui/select"

const mockAlerts = [
    { id: 'al_1', patientName: 'John Doe', patientId: 'p1', severity: 'critical', code: 'IDH_RISK', message: 'High risk of hypotension detected.', status: 'open', createdAt: '2m ago' },
    { id: 'al_2', patientName: 'Jane Smith', patientId: 'p2', severity: 'high', code: 'WEIGHT_GAIN', message: 'Weight gain of 5.2kg detected.', status: 'open', createdAt: '15m ago' },
    { id: 'al_3', patientName: 'Peter Jones', patientId: 'p3', severity: 'medium', code: 'BP_ABNORMAL', message: 'Abnormal BP: 175/95', status: 'acknowledged', createdAt: '1h ago' },
    { id: 'al_4', patientName: 'Mary Williams', patientId: 'p4', severity: 'low', code: 'MISSED_MED', message: 'Missed morning Epoetin alfa dose.', status: 'open', createdAt: '2h ago' },
    { id: 'al_5', patientName: 'David Brown', patientId: 'p5', severity: 'high', code: 'HYPERKALEMIA', message: 'Potassium level at 6.8 mmol/L.', status: 'acknowledged', createdAt: '4h ago' },
];

export default function NurseAlertsPage() {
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
                    <Select defaultValue="open">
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
                     <Select defaultValue="all">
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
                {mockAlerts.map(alert => (
                     <TableRow key={alert.id} className={alert.severity === 'critical' ? 'bg-destructive/10 hover:bg-destructive/20' : ''}>
                        <TableCell className="font-medium">{alert.patientName}</TableCell>
                        <TableCell>
                            <Badge variant={alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'secondary'}>{alert.severity}</Badge>
                        </TableCell>
                        <TableCell>
                            <p className="font-semibold">{alert.code.replace(/_/g, ' ')}</p>
                            <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </TableCell>
                        <TableCell>
                            <Badge variant={alert.status === 'open' ? 'outline' : 'default'} className="capitalize">{alert.status}</Badge>
                        </TableCell>
                         <TableCell className="text-muted-foreground">{alert.createdAt}</TableCell>
                         <TableCell className="text-right">
                             {alert.status === 'open' && (
                                <Button variant="default" size="sm">Acknowledge</Button>
                             )}
                              {alert.status === 'acknowledged' && (
                                <Button variant="outline" size="sm">Resolve</Button>
                             )}
                         </TableCell>
                     </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
