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
import { FileDown } from "lucide-react";

const mockAuditLogs = [
    { id: 'log_1', actor: 'Dr. Ellie Sattler', action: 'approve_inference', target: 'inf_123', timestamp: '2m ago', status: 'success'},
    { id: 'log_2', actor: 'System', action: 'create_alert', target: 'alert_456', timestamp: '15m ago', status: 'success'},
    { id: 'log_3', actor: 'Nurse John Hammond', action: 'update_session', target: 'sess_789', timestamp: '45m ago', status: 'success'},
    { id: 'log_4', actor: 'patient@apollo.com', action: 'create_session', target: 'sess_101', timestamp: '1h ago', status: 'success'},
    { id: 'log_5', actor: 'admin@apollo.com', action: 'suspend_user', target: 'user_xyz', timestamp: '3h ago', status: 'success'},
    { id: 'log_6', actor: 'Dr. Ian Malcolm', action: 'call_gemini_risk_assessment', target: 'sess_abc', timestamp: '5h ago', status: 'failure'},
];


export default function CompliancePage() {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
       <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle className="text-3xl font-bold">Compliance Dashboard</CardTitle>
                <CardDescription>
                    A comprehensive dashboard for audit logs, data retention policies, and HIPAA compliance.
                </CardDescription>
            </div>
            <Button variant="outline">
                <FileDown className="mr-2 h-4 w-4" />
                Export Audit Log
            </Button>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Actor</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Target ID</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockAuditLogs.map(log => (
                        <TableRow key={log.id}>
                            <TableCell className="text-muted-foreground">{log.timestamp}</TableCell>
                            <TableCell className="font-medium">{log.actor}</TableCell>
                            <TableCell>
                                <Badge variant="secondary">{log.action}</Badge>
                            </TableCell>
                             <TableCell className="font-mono text-xs">{log.target}</TableCell>
                            <TableCell>
                                 <Badge variant={log.status === 'success' ? 'default' : 'destructive'} className={log.status === 'success' ? 'bg-green-100 text-green-800' : ''}>
                                    {log.status}
                                 </Badge>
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
