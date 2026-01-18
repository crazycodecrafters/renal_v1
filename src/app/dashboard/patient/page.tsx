import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Scale, Droplets, HeartPulse, Calendar, Pill, AlertCircle } from "lucide-react";

export default function PatientDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold">Welcome, John!</h1>
        <Button>Log Today's Session</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Last Weight" value="70.1 kg" icon={Scale} description="-2.4kg from pre-session" />
        <StatCard title="Blood Pressure" value="130/85" icon={HeartPulse} description="Post-session" />
        <StatCard title="Fluid Intake" value="850 ml" icon={Droplets} description="1150ml remaining allowance" />
        <StatCard title="Open Alerts" value="1" icon={AlertCircle} description="Medium severity" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Fluid Intake</span>
                <span>850ml / 2000ml</span>
              </div>
              <Progress value={42.5} />
              <p className="text-xs text-muted-foreground">You're on track for today!</p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-medium">Medication Reminders</h3>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div className="flex items-center gap-3">
                  <Pill className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Epoetin Alfa</p>
                    <p className="text-xs text-muted-foreground">10,000 units, after dialysis</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">Taken</Button>
              </div>
               <div className="flex items-center justify-between rounded-md border p-3">
                <div className="flex items-center gap-3">
                  <Pill className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Amlodipine</p>
                    <p className="text-xs text-muted-foreground">5mg, morning</p>
                  </div>
                </div>
                <Button variant="secondary" size="sm" disabled>Taken</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointment</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center text-center space-y-4">
            <Calendar className="h-16 w-16 text-primary" />
            <div>
              <p className="text-lg font-semibold">Tomorrow, 9:00 AM</p>
              <p className="text-muted-foreground">Dialysis Session</p>
              <p className="text-sm text-muted-foreground">with Dr. Alan Grant</p>
            </div>
            <Button variant="secondary">View Details</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
