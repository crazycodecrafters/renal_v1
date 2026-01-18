'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HeartPulse, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";

const mockSessions = [
    { id: 's1', date: '2024-07-22T14:00:00Z', duration: 240, fluidRemoved: 3.5, status: 'Completed' },
    { id: 's2', date: '2024-07-20T14:00:00Z', duration: 235, fluidRemoved: 3.2, status: 'Completed' },
    { id: 's3', date: '2024-07-18T14:00:00Z', duration: 245, fluidRemoved: 3.8, status: 'Completed' },
    { id: 's4', date: '2024-07-16T14:00:00Z', duration: 240, fluidRemoved: 3.4, status: 'Completed' },
];

export default function SessionsPage() {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2"><HeartPulse /> Treatment Sessions</h1>
                <p className="text-muted-foreground">View your full history of treatment sessions and detailed reports.</p>
            </div>
            <Button asChild>
                <Link href="/dashboard/patient/sessions/new"><Plus className="mr-2 h-4 w-4" /> Log New Session</Link>
            </Button>
        </div>
      <Card>
        <CardHeader>
            <CardTitle>Session History</CardTitle>
            <CardDescription>Your complete record of past dialysis treatments.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Duration (min)</TableHead>
                        <TableHead>Fluid Removed (L)</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockSessions.map(session => (
                        <TableRow key={session.id}>
                            <TableCell className="font-medium">{new Date(session.date).toLocaleDateString()}</TableCell>
                            <TableCell>{session.duration}</TableCell>
                            <TableCell>{session.fluidRemoved}</TableCell>
                            <TableCell>
                                <Badge>{session.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="outline" size="sm">View Details</Button>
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
