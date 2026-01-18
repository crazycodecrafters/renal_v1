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
import { users } from "@/lib/mock-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/dashboard/stat-card";
import { Users, Bot, AlertTriangle } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

const patients = users.filter(u => u.role === 'patient');

// Mock risk scores
const patientRisks: Record<string, number> = {
    'patient-1': 0.25,
    'patient-2': 0.82,
    'patient-3': 0.55,
    'patient-4': 0.10,
};

const getRiskBadgeVariant = (risk: number) => {
    if (risk > 0.8) return 'destructive';
    if (risk > 0.6) return 'secondary';
    return 'default';
};

const getRiskBadgeClass = (risk: number) => {
    if (risk > 0.8) return 'bg-red-100 text-red-800';
    if (risk > 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
}

export default function DoctorDashboard() {
  const highRiskPatients = Object.values(patientRisks).filter(r => r > 0.8).length;
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Doctor's Dashboard</h1>
      
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Patients" value={patients.length.toString()} icon={Users} description="All patients assigned to you" />
        <StatCard title="High-Risk Patients" value={highRiskPatients.toString()} icon={AlertTriangle} description="Patients with risk score > 0.8" />
        <StatCard title="Pending AI Reviews" value="1" icon={Bot} description="AI assessments needing approval" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
            <CardDescription>Overview of your assigned patients.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Status</TableHead>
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
                        <Badge variant={getRiskBadgeVariant(patientRisks[patient.uid])} className={getRiskBadgeClass(patientRisks[patient.uid])}>
                            {(patientRisks[patient.uid] * 100).toFixed(0)}%
                        </Badge>
                    </TableCell>
                     <TableCell>
                      <Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className={patient.status === 'active' ? 'bg-green-100 text-green-800' : ''}>
                        {patient.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/doctor/patients/${patient.uid}`}>View</Link>
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Pending AI Reviews</CardTitle>
                <CardDescription>AI-generated insights awaiting your approval.</CardDescription>
            </CardHeader>
            <CardContent>
                {/* This would be a list of pending reviews */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                        <p className="font-medium">Risk Assessment for Jane Smith</p>
                        <p className="text-sm text-muted-foreground">Session Date: {new Date().toLocaleDateString()}</p>
                    </div>
                    <Button asChild variant="secondary" size="sm">
                        <Link href="/dashboard/doctor/patients/patient-2">Review</Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
