import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, AlertCircle, CheckCircle2 } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";

export default function NurseDashboard() {

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Nurse Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Active Patients" value="..." icon={Users} description="Patients currently in care" />
        <StatCard title="Open Alerts" value="..." icon={AlertCircle} description="Requires immediate attention" />
        <StatCard title="Sessions Today" value="..." icon={CheckCircle2} description="Completed or ongoing" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
            <CardDescription>This will show an overview of patients you are monitoring.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="text-center text-muted-foreground py-12">
              Patient data will be loaded here from Firestore.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Alerts</CardTitle>
            <CardDescription>Alerts that need acknowledgment or action.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <p className="text-sm text-muted-foreground text-center py-8">No open alerts.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
