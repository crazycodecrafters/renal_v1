'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HeartPulse, PlusCircle, Thermometer, Wind, Brain, Activity, Droplet, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { logSymptom } from "@/firebase/firestore/writes";

const commonSymptoms = [
    { id: 'dizziness', label: 'Dizziness', icon: Wind },
    { id: 'nausea', label: 'Nausea', icon: Thermometer },
    { id: 'headache', label: 'Headache', icon: Brain },
    { id: 'fatigue', label: 'Fatigue', icon: Activity },
    { id: 'cramps', label: 'Muscle Cramps', icon: UserRound },
    { id: 'shortness_of_breath', label: 'Shortness of Breath', icon: Droplet },
];

export default function SymptomsPage() {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleLogSymptoms = async () => {
    if (!user || !firestore) {
      toast({ variant: "destructive", title: "Error", description: "User or database not available." });
      return;
    }
    if (selectedSymptoms.length === 0) {
      toast({ variant: "destructive", title: "No Symptoms Selected", description: "Please select at least one symptom to log." });
      return;
    }

    setIsSubmitting(true);
    try {
      await logSymptom(firestore, user.uid, {
        symptoms: selectedSymptoms,
        severity,
        notes,
      });
      toast({ title: "Symptoms Logged", description: "Your symptoms have been recorded and shared with your care team." });
      setSelectedSymptoms([]);
      setSeverity(3);
      setNotes("");
    } catch (error) {
      toast({ variant: "destructive", title: "Logging Failed", description: "Could not log your symptoms." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><HeartPulse /> Symptom Logging</CardTitle>
            <CardDescription>Track your symptoms over time and share detailed reports with your care team.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-4">
                    <h3 className="font-semibold">Select symptoms you are experiencing:</h3>
                    <ToggleGroup
                        type="multiple"
                        variant="outline"
                        className="grid grid-cols-2 gap-4"
                        value={selectedSymptoms}
                        onValueChange={setSelectedSymptoms}
                    >
                        {commonSymptoms.map(symptom => (
                            <ToggleGroupItem key={symptom.id} value={symptom.id} aria-label={`Toggle ${symptom.label}`} className="h-auto py-3">
                                <symptom.icon className="h-5 w-5 mr-2 text-muted-foreground" />
                                {symptom.label}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
                 <div className="space-y-6">
                     <div>
                        <Label htmlFor="severity" className="mb-2 block">Overall Severity: <span className="font-bold text-primary">{severity}</span></Label>
                        <div className="flex items-center gap-4 mt-2">
                            <span className="text-sm text-muted-foreground">Mild</span>
                            <Slider id="severity" value={[severity]} onValueChange={(val) => setSeverity(val[0])} max={10} step={1} />
                            <span className="text-sm text-muted-foreground">Severe</span>
                        </div>
                     </div>
                     <div>
                        <Label htmlFor="notes">Additional Notes</Label>
                        <Textarea id="notes" placeholder="e.g., 'The dizziness started after standing up too quickly...'" className="mt-2" value={notes} onChange={(e) => setNotes(e.target.value)} />
                     </div>
                      <Button className="w-full" size="lg" onClick={handleLogSymptoms} disabled={isSubmitting}>
                        {isSubmitting ? "Logging..." : <><PlusCircle className="mr-2 h-4 w-4" /> Log Symptoms</>}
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
