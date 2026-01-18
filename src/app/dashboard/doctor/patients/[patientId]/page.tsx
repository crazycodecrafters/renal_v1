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
  
  // TODO: Fetch patient data from Firestore using params.patientId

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
      <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-2 border-primary">
            {/* <AvatarImage src={patient.profile.profileImageUrl} alt="Patient Avatar" /> */}
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">Patient Details</h1>
            <p className="text-muted-foreground">Patient data will be loaded here.</p>
          </div>
        </div>
        
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Treatment Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-muted-foreground py-12">Treatment sessions will be listed here.</p>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            {/* The RiskAssessmentCard is temporarily simplified as it relies on server actions and mock data */}
            <Card>
                <CardHeader>
                    <CardTitle>AI Risk Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-muted-foreground py-12">AI Risk Assessment will be available in a future phase.</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Active Alerts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <p className="text-sm text-muted-foreground text-center py-4">No active alerts.</p>
                </CardContent>
            </Card>
        </div>
      </div>

    </div>
  );
}
