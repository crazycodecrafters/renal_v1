'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Video, UserCheck, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const upcomingAppointments = [
    { id: 1, type: 'Dialysis Session', with: 'Apollo Main Clinic', date: 'Tomorrow, 2:00 PM', method: 'In-Person' },
    { id: 2, type: 'Checkup', with: 'Dr. Alan Grant', date: 'In 3 days', method: 'Video Call' },
];

const pastAppointments = [
    { id: 3, type: 'Dietary Consultation', with: 'Nutritionist', date: 'Last week', status: 'Completed' },
    { id: 4, type: 'Dialysis Session', with: 'Apollo Main Clinic', date: 'May 15, 2024', status: 'Completed' },
];

export default function AppointmentsPage() {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2"><Calendar /> Appointments</h1>
                <p className="text-muted-foreground">Manage your upcoming appointments and view your appointment history.</p>
            </div>
            <Button><Plus className="mr-2 h-4 w-4" /> Schedule New</Button>
        </div>
      <Card>
        <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           {upcomingAppointments.map(appt => (
                <Card key={appt.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {appt.method === 'Video Call' ? <Video className="h-8 w-8 text-primary" /> : <UserCheck className="h-8 w-8 text-primary" />}
                        <div>
                            <p className="font-semibold">{appt.type}</p>
                            <p className="text-sm text-muted-foreground">With {appt.with} • {appt.date}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary">{appt.method}</Badge>
                        <Button variant="outline" size="sm">Details</Button>
                    </div>
                </Card>
           ))}
        </CardContent>
      </Card>
       <Card>
        <CardHeader>
            <CardTitle>Past Appointments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           {pastAppointments.map(appt => (
                <Card key={appt.id} className="p-4 flex items-center justify-between opacity-70">
                    <div className="flex items-center gap-4">
                        <Calendar className="h-8 w-8 text-muted-foreground" />
                        <div>
                            <p className="font-semibold">{appt.type}</p>
                            <p className="text-sm text-muted-foreground">With {appt.with} • {appt.date}</p>
                        </div>
                    </div>
                     <Badge variant="outline">{appt.status}</Badge>
                </Card>
           ))}
        </CardContent>
      </Card>
    </div>
  );
}
