'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { useUser, useDoc, useFirestore, useMemoFirebase, useAuth, useCollection } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createTreatmentSession, saveAiInference, createAlert } from "@/firebase/firestore/writes";
import type { User, Vitals, TreatmentSession, Medication } from "@/lib/types";
import { doc, collection, query, where, orderBy, limit } from "firebase/firestore";
import { aiPoweredRiskAssessment, AIPoweredRiskAssessmentInput } from "@/ai/flows/ai-powered-risk-assessment";
import { v4 as uuidv4 } from 'uuid';

const sessionFormSchema = z.object({
  durationMinutes: z.coerce.number({ required_error: "Please enter a duration." }).positive("Duration must be positive."),
  preWeight: z.coerce.number({ required_error: "Please enter a weight." }).positive("Weight must be positive."),
  preSystolic: z.coerce.number({ required_error: "Please enter a value." }).positive("BP must be positive."),
  preDiastolic: z.coerce.number({ required_error: "Please enter a value." }).positive("BP must be positive."),
  postWeight: z.coerce.number({ required_error: "Please enter a weight." }).positive("Weight must be positive."),
  postSystolic: z.coerce.number({ required_error: "Please enter a value." }).positive("BP must be positive."),
  postDiastolic: z.coerce.number({ required_error: "Please enter a value." }).positive("BP must be positive."),
  fluidRemoved: z.coerce.number({ required_error: "Please enter fluid amount." }).min(0, "Fluid removed cannot be negative."),
  accessSiteNotes: z.string().optional(),
  complications: z.string().optional(),
});

type SessionFormValues = z.infer<typeof sessionFormSchema>;

const FormFieldCard = ({ title, description, children, delay }: { title: string, description: string, children: React.ReactNode, delay: number }) => (
    <Card className="animate-in fade-in-0 slide-in-from-bottom-4" style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards', animationDuration: '500ms' }}>
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
            {children}
        </CardContent>
    </Card>
);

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

export default function NewSessionPage() {
    const firestore = useFirestore();
    const auth = useAuth();
    const { user } = useUser();
    const { toast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);
    const { data: userProfile } = useDoc<User>(userDocRef);
    
    const medicationsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'medications'), where('patientId', '==', user.uid));
    }, [firestore, user]);

    const previousSessionsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(
            collection(firestore, 'treatment_sessions'),
            where('patientId', '==', user.uid),
            orderBy('date', 'desc'),
            limit(5)
        );
    }, [firestore, user]);

    const { data: medications } = useCollection<Medication>(medicationsQuery);
    const { data: previousSessions } = useCollection<TreatmentSession>(previousSessionsQuery);

    const form = useForm<SessionFormValues>({
        resolver: zodResolver(sessionFormSchema),
        defaultValues: {
            durationMinutes: undefined,
            preWeight: undefined,
            preSystolic: undefined,
            preDiastolic: undefined,
            postWeight: undefined,
            postSystolic: undefined,
            postDiastolic: undefined,
            fluidRemoved: undefined,
            accessSiteNotes: "",
            complications: "",
        }
    });

    async function onSubmit(data: SessionFormValues) {
        if (!firestore || !user || !userProfile || !auth?.currentUser) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not submit session. User or database not available.' });
            return;
        }

        setIsLoading(true);

        const preVitals: Vitals = {
            weightKg: data.preWeight,
            bp: { systolic: data.preSystolic, diastolic: data.preDiastolic },
            pulse: 0, // Default value, can be expanded later
            temperature: 0, // Default value
        };
        const postVitals: Vitals = {
            weightKg: data.postWeight,
            bp: { systolic: data.postSystolic, diastolic: data.postDiastolic },
            pulse: 0, // Default value
            temperature: 0, // Default value
        };

        try {
            const newSession = await createTreatmentSession(firestore, user.uid, {
                clinicId: userProfile.clinic.clinicId,
                date: new Date().toISOString(),
                durationMinutes: data.durationMinutes,
                pre: preVitals,
                post: postVitals,
                fluidRemoved: data.fluidRemoved,
                accessSite: data.accessSiteNotes ? { type: 'Catheter', notes: data.accessSiteNotes } : undefined,
                complications: data.complications ? data.complications.split(',').map(s => s.trim()) : [],
                bloodFlowRate: 0, // Defaulted for patient entry
                ultrafiltrationRate: 0, // Defaulted for patient entry
                dialysateTemperature: 0, // Defaulted for patient entry
            });
            
            toast({ title: 'Session Logged', description: 'Your session is submitted for review. Running AI analysis...' });

            const aiInput: AIPoweredRiskAssessmentInput = {
                patientId: user.uid,
                sessionId: newSession.sessionId,
                patientAge: calculateAge(userProfile.profile.dateOfBirth),
                patientGender: userProfile.profile.gender,
                
                // Current Session
                preWeightKg: newSession.pre.weightKg,
                postWeightKg: newSession.post.weightKg,
                durationMinutes: newSession.durationMinutes,
                ultrafiltrationRate: newSession.ultrafiltrationRate,
                fluidRemoved: newSession.fluidRemoved,
                accessSiteNotes: newSession.accessSite?.notes,
                sessionComplications: newSession.complications?.join(', '),
            
                // Historical and Profile Data
                comorbidities: userProfile.profile.comorbidities?.map(c => c.condition),
                medications: medications?.map(m => ({ name: m.name, dose: m.dose })) || [],
                previousSessions: previousSessions?.map(s => ({
                    date: new Date(s.date).toLocaleDateString(),
                    fluidRemoved: s.fluidRemoved,
                    postWeightKg: s.post.weightKg,
                    complications: s.complications || [],
                })) || [],
                labs: [ // Using more realistic mock labs until a lab feature is built
                    { type: 'Potassium', value: 5.2, unit: 'mEq/L' },
                    { type: 'Hemoglobin', value: 10.1, unit: 'g/dL' },
                    { type: 'Phosphorus', value: 4.8, unit: 'mg/dL' },
                    { type: 'Albumin', value: 3.9, unit: 'g/dL' },
                ],
            };

            const result = await aiPoweredRiskAssessment(aiInput);

            await saveAiInference(firestore, {
                patientId: user.uid,
                sessionId: newSession.sessionId,
                model: 'gemini-2.5-flash',
                modelVersion: '1.0',
                inferenceType: 'risk_assessment',
                input: aiInput,
                output: result,
                status: result.escalateToClinician ? 'pending_review' : 'approved',
                createdBy: auth.currentUser.uid,
            });

            if (result.escalateToClinician) {
                await createAlert(firestore, {
                    patientId: user.uid,
                    severity: 'medium',
                    code: 'AI_ESCALATION',
                    message: `AI assessment for session on ${new Date(newSession.date).toLocaleDateString()} requires review. Risk level: ${result.riskLevel}.`,
                    status: 'open',
                });
                toast({
                    title: 'Analysis Complete: Action Required',
                    description: 'The AI assessment requires clinician review and has been added to their queue.',
                });
            } else {
                toast({
                    title: 'Analysis Complete',
                    description: 'AI risk assessment finished. No immediate concerns found.',
                });
            }

            router.push('/dashboard/patient/sessions');

        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Submission Failed', description: 'An error occurred while logging your session.' });
            setIsLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="animate-in fade-in-0" style={{ animationDelay: '100ms', animationFillMode: 'backwards' }}>
                <Button asChild variant="outline" size="sm" className="mb-4">
                    <Link href="/dashboard/patient"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
                </Button>
                <CardHeader className="p-0">
                    <CardTitle className="text-3xl font-bold">Log New Treatment Session</CardTitle>
                    <CardDescription>Fill in the details of your recent dialysis session. This will be sent to your care team for review.</CardDescription>
                </CardHeader>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormFieldCard title="Pre-Session Vitals" description="Your measurements before the session started." delay={200}>
                        <FormField control={form.control} name="preWeight" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Weight (kg)</FormLabel>
                                <FormControl><Input type="number" placeholder="e.g., 70.5" {...field} value={field.value ?? ''} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="preSystolic" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>BP Systolic</FormLabel>
                                    <FormControl><Input type="number" placeholder="e.g., 140" {...field} value={field.value ?? ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="preDiastolic" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>BP Diastolic</FormLabel>
                                    <FormControl><Input type="number" placeholder="e.g., 90" {...field} value={field.value ?? ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                    </FormFieldCard>

                    <FormFieldCard title="Post-Session Vitals" description="Your measurements after the session ended." delay={300}>
                        <FormField control={form.control} name="postWeight" render={({ field }) => (
                             <FormItem>
                                <FormLabel>Weight (kg)</FormLabel>
                                <FormControl><Input type="number" placeholder="e.g., 68.0" {...field} value={field.value ?? ''} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="postSystolic" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>BP Systolic</FormLabel>
                                    <FormControl><Input type="number" placeholder="e.g., 120" {...field} value={field.value ?? ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="postDiastolic" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>BP Diastolic</FormLabel>
                                    <FormControl><Input type="number" placeholder="e.g., 80" {...field} value={field.value ?? ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                    </FormFieldCard>
                    
                    <FormFieldCard title="Session Details" description="Information about the treatment itself." delay={400}>
                         <FormField control={form.control} name="durationMinutes" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Session Duration (minutes)</FormLabel>
                                <FormControl><Input type="number" placeholder="e.g., 240" {...field} value={field.value ?? ''} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="fluidRemoved" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fluid Removed (mL)</FormLabel>
                                <FormControl><Input type="number" placeholder="e.g., 3500" {...field} value={field.value ?? ''} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </FormFieldCard>
                    
                    <FormFieldCard title="Observations" description="Any additional symptoms, issues, or notes." delay={500}>
                         <FormField control={form.control} name="accessSiteNotes" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Access Site Notes</FormLabel>
                                <FormControl><Textarea placeholder="e.g., 'A little red around the catheter site today.'" {...field} /></FormControl>
                                <FormDescription>Note any redness, swelling, pain, or other issues with your fistula, graft, or catheter.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="complications" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Complications or Symptoms</FormLabel>
                                <FormControl><Textarea placeholder="e.g., 'Felt dizzy in the last hour, had some cramping in my left leg.'" {...field} /></FormControl>
                                 <FormDescription>Note any cramping, nausea, headaches, or other problems during the session. Separate with commas.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </FormFieldCard>
                    
                    <div className="flex justify-end pt-4 animate-in fade-in-0" style={{ animationDelay: '600ms' }}>
                        <Button type="submit" size="lg" disabled={isLoading}>
                            {isLoading ? 'Submitting...' : <><Send className="mr-2" /> Submit Session for Review</>}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
