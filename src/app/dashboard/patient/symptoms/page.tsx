'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HeartPulse, PlusCircle, Thermometer, Wind, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const commonSymptoms = [
    { id: 'dizziness', label: 'Dizziness', icon: Wind },
    { id: 'nausea', label: 'Nausea', icon: Thermometer },
    { id: 'headache', label: 'Headache', icon: Brain },
    { id: 'fatigue', label: 'Fatigue', icon: Wind },
    { id: 'cramps', label: 'Muscle Cramps', icon: Wind },
    { id: 'shortness_of_breath', label: 'Shortness of Breath', icon: Wind },
];

export default function SymptomsPage() {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><HeartPulse /> Symptom Logging</CardTitle>
            <CardDescription>Track your symptoms over time and share detailed reports with your care team.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                    <h3 className="font-semibold">Select symptoms you are experiencing:</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {commonSymptoms.map(symptom => (
                            <div key={symptom.id} className="flex items-center space-x-2 rounded-md border p-3">
                                <Checkbox id={symptom.id} />
                                <Label htmlFor={symptom.id} className="flex items-center gap-2 cursor-pointer">
                                    <symptom.icon className="h-5 w-5 text-muted-foreground" />
                                    {symptom.label}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>
                 <div className="space-y-4">
                     <div>
                        <Label htmlFor="severity">Overall Severity</Label>
                        <div className="flex items-center gap-4 mt-2">
                            <span className="text-sm text-muted-foreground">Mild</span>
                            <Slider id="severity" defaultValue={[3]} max={10} step={1} />
                            <span className="text-sm text-muted-foreground">Severe</span>
                        </div>
                     </div>
                     <div>
                        <Label htmlFor="notes">Additional Notes</Label>
                        <Textarea id="notes" placeholder="e.g., 'The dizziness started after standing up too quickly...'" className="mt-2" />
                     </div>
                      <Button className="w-full" size="lg">
                        <PlusCircle className="mr-2 h-4 w-4" /> Log Symptoms
                      </Button>
                </div>
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Symptom History</CardTitle>
            <CardDescription>Your reported symptoms over the past month.</CardDescription>
        </CardHeader>
        <CardContent>
             <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Chart showing symptom trends will be here.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
