'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Video, UserCheck, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// In a real app, this data would come from a Firestore collection.
const upcomingAppointments = [
    { id: 1, type: 'Dialysis Session', with: 'Apollo Main Clinic', date: 'Tomorrow, 2:00 PM', method: 'In-Person' },
    { id: 2, type: 'Checkup', with: 'Dr. Alan Grant', date: 'In 3 days', method: 'Video Call' },
];

const pastAppointments = [
    { id: 3, type: 'Dietary Consultation', with: 'Nutritionist', date: 'Last week', status: 'Completed' },
    { id: 4, type: 'Dialysis Session', with: 'Apollo Main Clinic', date: 'May 15, 2024', status: 'Completed' },
];

const AppointmentCard = ({ appt }: { appt: typeof upcomingAppointments[0] | typeof pastAppointments[0] }) => {
    const isUpcoming = 'method' in appt;
    const Icon = isUpcoming && appt.method === 'Video Call' ? Video : UserCheck;

    return (
        <Card className={`p-4 flex items-center justify-between ${!isUpcoming ? 'opacity-70' : ''}`}>
            <div className="flex items-center gap-4">
                <Icon className={`h-8 w-8 ${isUpcoming ? 'text-primary' : 'text-muted-foreground'}`} />
                <div>
                    <p className="font-semibold">{appt.type}</p>
                    <p className="text-sm text-muted-foreground">With {appt.with} • {appt.date}</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                {isUpcoming ? (
                    <>
                        <Badge variant="secondary">{appt.method}</Badge>
                        <Button variant="outline" size="sm">Details</Button>
                    </>
                ) : (
                    <Badge variant="outline">{'status' in appt ? appt.status : ''}</Badge>
                )}
            </div>
        </Card>
    );
};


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
           {upcomingAppointments.length > 0 ? (
                upcomingAppointments.map(appt => <AppointmentCard key={appt.id} appt={appt} />)
           ) : (
                <p className="text-muted-foreground text-center py-8">No upcoming appointments.</p>
           )}
        </CardContent>
      </Card>
       <Card>
        <CardHeader>
            <CardTitle>Past Appointments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           {pastAppointments.length > 0 ? (
                pastAppointments.map(appt => <AppointmentCard key={appt.id} appt={appt} />)
            ) : (
                 <p className="text-muted-foreground text-center py-8">No past appointments found.</p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
