import { users, treatmentSessions, alerts } from "@/lib/mock-data";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Cake, BriefcaseMedical, Phone } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RiskAssessmentCard from "@/components/dashboard/risk-assessment-card";

export default function PatientDetailPage({ params }: { params: { patientId: string } }) {
  const patient = users.find(u => u.uid === params.patientId);

  if (!patient || patient.role !== 'patient') {
    notFound();
  }

  const sessions = treatmentSessions.filter(s => s.patientId === patient.uid);
  const patientAlerts = alerts.filter(a => a.patientId === patient.uid);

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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-2 border-primary">
            <AvatarImage src={patient.profile.profileImageUrl} alt="Patient Avatar" />
            <AvatarFallback>{patient.profile.firstName[0]}{patient.profile.lastName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">{patient.profile.firstName} {patient.profile.lastName}</h1>
            <p className="text-muted-foreground">{patient.email}</p>
          </div>
        </div>
        <Badge variant="outline" className="text-base py-1 px-3">
          Risk Score: <span className="font-bold ml-2 text-yellow-600">55%</span>
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex items-center gap-3 rounded-lg border p-3">
            <User className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm">{patient.profile.gender === 'M' ? 'Male' : 'Female'}</span>
        </div>
         <div className="flex items-center gap-3 rounded-lg border p-3">
            <Cake className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm">{calculateAge(patient.profile.dateOfBirth)} years old</span>
        </div>
         <div className="flex items-center gap-3 rounded-lg border p-3">
            <BriefcaseMedical className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm">{patient.clinic.clinicName}</span>
        </div>
         <div className="flex items-center gap-3 rounded-lg border p-3">
            <Phone className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm">+1 123-456-7890</span>
        </div>
      </div>
      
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
                                <TableHead>Status</TableHead>
                                <TableHead>Fluid Removed</TableHead>
                                <TableHead>Post-Weight</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sessions.map(s => (
                                <TableRow key={s.sessionId}>
                                    <TableCell>{new Date(s.date).toLocaleDateString()}</TableCell>
                                    <TableCell><Badge variant={s.status === 'completed' ? 'default' : 'secondary'} className={`capitalize ${s.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>{s.status}</Badge></TableCell>
                                    <TableCell>{s.fluidRemoved} ml</TableCell>
                                    <TableCell>{s.post.weightKg} kg</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                     </Table>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <RiskAssessmentCard patientId={patient.uid} session={sessions.find(s => s.status === 'pending_review')!} />
             <Card>
                <CardHeader>
                    <CardTitle>Active Alerts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {patientAlerts.filter(a => a.status === 'open').map(a => (
                        <div key={a.alertId} className="text-sm p-2 rounded-md border border-yellow-200 bg-yellow-50 text-yellow-800">
                           <p><span className="font-medium capitalize">{a.severity} risk:</span> {a.message}</p>
                        </div>
                    ))}
                    {patientAlerts.filter(a => a.status === 'open').length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">No active alerts.</p>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>

    </div>
  );
}
