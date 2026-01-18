'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Pill, History, CheckCircle, XCircle, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const mockMedications = [
    { id: 'med1', name: 'Epoetin alfa', dose: '10,000 units', frequency: '3x a week', status: 'taken' },
    { id: 'med2', name: 'Venofer (iron sucrose)', dose: '100 mg', frequency: 'Weekly', status: 'taken' },
    { id: 'med3', name: 'Renvela (sevelamer)', dose: '800 mg', frequency: 'With meals', status: 'missed' },
    { id: 'med4', name: 'Lisinopril', dose: '10 mg', frequency: 'Daily', status: 'due' },
    { id: 'med5', name: 'Calcitriol', dose: '0.25 mcg', frequency: 'Daily', status: 'due' },
];

export default function MedicationsPage() {
  const takenCount = mockMedications.filter(m => m.status === 'taken').length;
  const totalCount = mockMedications.length;
  const adherence = totalCount > 0 ? (takenCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><Pill /> Medication Management</CardTitle>
            <CardDescription>A detailed view of your medication schedule, adherence history, and educational resources.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Today's Adherence</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        <div className="text-5xl font-bold">{adherence.toFixed(0)}%</div>
                        <Progress value={adherence} className="mt-2 h-2" />
                        <p className="text-sm text-muted-foreground mt-2">{takenCount} of {totalCount} doses taken today.</p>
                    </CardContent>
                </Card>
                <div className="md:col-span-2 space-y-4">
                    {mockMedications.map(med => (
                        <Card key={med.id} className={`flex items-center justify-between p-4 ${med.status === 'taken' ? 'bg-green-50/50' : med.status === 'missed' ? 'bg-red-50/50' : ''}`}>
                            <div className="flex items-center gap-4">
                                {med.status === 'taken' && <CheckCircle className="h-8 w-8 text-green-500" />}
                                {med.status === 'missed' && <XCircle className="h-8 w-8 text-destructive" />}
                                {med.status === 'due' && <Bell className="h-8 w-8 text-yellow-500" />}
                                <div>
                                    <p className="font-semibold">{med.name} - {med.dose}</p>
                                    <p className="text-sm text-muted-foreground">{med.frequency}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant={
                                    med.status === 'taken' ? 'default' : 
                                    med.status === 'missed' ? 'destructive' : 'secondary'
                                } className={`capitalize ${med.status === 'taken' ? 'bg-green-600' : ''}`}>{med.status}</Badge>
                                {med.status === 'due' && <Button size="sm">Take Now</Button>}
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </CardContent>
      </Card>
       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><History /> Adherence History</CardTitle>
            <CardDescription>Your medication adherence over the past 30 days.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Chart displaying adherence history will be here.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
