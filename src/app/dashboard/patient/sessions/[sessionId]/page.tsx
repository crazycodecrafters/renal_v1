'use client';

import { notFound, useParams } from 'next/navigation';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import type { TreatmentSession, AIInference } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ArrowLeft, Clock, Droplets, Weight, HeartPulse, Bot, Brain, FileText, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const VitalsCard = ({ title, vitals }: { title: string; vitals?: TreatmentSession['pre'] }) => {
    if (!vitals) return null;
    return (
        <Card>
            <CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2"><Weight className="h-4 w-4 text-muted-foreground" /> Weight: <span className="font-semibold">{vitals.weightKg} kg</span></div>
                <div className="flex items-center gap-2"><HeartPulse className="h-4 w-4 text-muted-foreground" /> BP: <span className="font-semibold">{vitals.bp.systolic}/{vitals.bp.diastolic}</span></div>
            </CardContent>
        </Card>
    );
};

const RiskIndicator = ({ level }: { level: string }) => {
    const levelMap = {
        low: { color: 'bg-green-500', text: 'Low' },
        medium: { color: 'bg-yellow-500', text: 'Medium' },
        high: { color: 'bg-orange-500', text: 'High' },
        critical: { color: 'bg-red-500', text: 'Critical' },
    }
    const { color, text } = levelMap[level as keyof typeof levelMap] || { color: 'bg-gray-500', text: 'Unknown' };
    return (
        <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${color}`} />
            <span className="capitalize font-medium">{text}</span>
        </div>
    )
}

export default function SessionDetailPage() {
    const params = useParams();
    const sessionId = params.sessionId as string;
    const firestore = useFirestore();

    const sessionDocRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return doc(firestore, 'treatment_sessions', sessionId);
    }, [firestore, sessionId]);

    const inferenceQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'ai_inferences'), where('sessionId', '==', sessionId));
    }, [firestore, sessionId]);

    const { data: session, isLoading: sessionLoading } = useDoc<TreatmentSession>(sessionDocRef);
    const { data: inferences, isLoading: inferencesLoading } = useCollection<AIInference>(inferenceQuery);
    const inference = inferences?.[0];

    const isLoading = sessionLoading || inferencesLoading;

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-40" />
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Skeleton className="h-48 lg:col-span-3" />
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                </div>
            </div>
        );
    }

    if (!session) {
        return notFound();
    }

    return (
        <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
            <div>
                <Button asChild variant="outline" size="sm">
                    <Link href="/dashboard/patient/sessions"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Sessions</Link>
                </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-2xl">Session on {format(new Date(session.date), 'PPP')}</CardTitle>
                            <CardDescription>A detailed summary of your treatment session.</CardDescription>
                        </div>
                        <Badge variant={session.status === 'completed' || session.status === 'approved' ? 'default' : 'secondary'} className="capitalize">{session.status.replace('_', ' ')}</Badge>
                    </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-muted/50 rounded-lg">
                        <Clock className="mx-auto h-6 w-6 text-muted-foreground" />
                        <p className="mt-1 text-2xl font-bold">{session.durationMinutes} min</p>
                        <p className="text-xs text-muted-foreground">Duration</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                        <Droplets className="mx-auto h-6 w-6 text-muted-foreground" />
                        <p className="mt-1 text-2xl font-bold">{session.fluidRemoved} mL</p>
                        <p className="text-xs text-muted-foreground">Fluid Removed</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                        <Weight className="mx-auto h-6 w-6 text-muted-foreground" />
                        <p className="mt-1 text-2xl font-bold">{(session.pre.weightKg - session.post.weightKg).toFixed(1)} kg</p>
                        <p className="text-xs text-muted-foreground">Weight Loss</p>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <VitalsCard title="Pre-Session Vitals" vitals={session.pre} />
                <VitalsCard title="Post-Session Vitals" vitals={session.post} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg"><FileText /> Notes & Observations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div>
                            <h4 className="font-semibold">Access Site Notes</h4>
                            <p className="text-muted-foreground">{session.accessSite?.notes || 'No notes provided.'}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold">Complications / Symptoms</h4>
                            <p className="text-muted-foreground">{session.complications?.join(', ') || 'No complications reported.'}</p>
                        </div>
                    </CardContent>
                </Card>

                 {inference && (
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg"><Bot /> AI Risk Assessment</CardTitle>
                             <CardDescription>Generated on {format(new Date(inference.createdAt), 'PPp')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                             <div className="flex justify-between items-center"><span>Risk Level</span> <RiskIndicator level={inference.output.riskLevel} /></div>
                             <div className="flex justify-between items-center"><span>Confidence</span> <strong>{(inference.output.confidence * 100).toFixed(0)}%</strong></div>
                             <div>
                                <h4 className="font-semibold mt-2 mb-1 flex items-center gap-2"><AlertTriangle className="text-orange-500"/> Top Risk Factors</h4>
                                <ul className="list-disc list-inside text-muted-foreground text-xs">
                                    {inference.output.topContributors.map((c, i) => <li key={i}>{c}</li>)}
                                </ul>
                            </div>
                             <div>
                                <h4 className="font-semibold mt-2 mb-1 flex items-center gap-2"><Brain /> Recommendations</h4>
                                <ul className="list-disc list-inside text-muted-foreground text-xs">
                                     {inference.output.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                )}
                {!inference && !isLoading && (
                     <Card>
                         <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg"><Bot /> AI Risk Assessment</CardTitle>
                         </CardHeader>
                         <CardContent className="text-center py-10">
                            <p className="text-muted-foreground">No AI assessment was run for this session.</p>
                         </CardContent>
                     </Card>
                )}
            </div>
        </div>
    );
}
