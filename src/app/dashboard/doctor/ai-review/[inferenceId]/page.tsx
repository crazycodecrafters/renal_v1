'use client';

import { useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AIInference, User } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ArrowLeft, Bot, Check, GitBranch, AlertTriangle, FileText, Lightbulb, Hand, X } from 'lucide-react';
import Link from 'next/link';
import { RejectInferenceDialog } from '@/components/dashboard/reject-inference-dialog';
import { updateInferenceStatus } from '@/firebase/firestore/writes';
import { useToast } from '@/hooks/use-toast';

function RiskIndicator({ level }: { level: string }) {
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

export default function AiReviewDetailPage({ params }: { params: { inferenceId: string }}) {
    const { inferenceId } = params;
    const router = useRouter();
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user: currentUser } = useAuth();
    const [isRejecting, setIsRejecting] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const inferenceDocRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return doc(firestore, 'ai_inferences', inferenceId);
    }, [firestore, inferenceId]);

    const { data: inference, isLoading: inferenceLoading } = useDoc<AIInference>(inferenceDocRef);

    const patientDocRef = useMemoFirebase(() => {
        if (!firestore || !inference) return null;
        return doc(firestore, 'users', inference.patientId);
    }, [firestore, inference]);
    
    const { data: patient, isLoading: patientLoading } = useDoc<User>(patientDocRef);

    const isLoading = inferenceLoading || patientLoading;

    const handleApproval = async (status: 'approved' | 'rejected', notes?: string) => {
        if (!firestore || !currentUser) return;
        setIsSubmitting(true);
        try {
            await updateInferenceStatus(firestore, inferenceId, status, currentUser.uid, notes);
            toast({
                title: `Inference ${status}`,
                description: `The AI recommendation has been marked as ${status}.`,
            });
            router.push('/dashboard/doctor/ai-review');
        } catch (error) {
            console.error(`Failed to ${status} inference:`, error);
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: `Could not update the inference status. Please try again.`,
            });
        } finally {
            setIsSubmitting(false);
        }
    }
    
    if (isLoading) {
        return <div className="space-y-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
    }

    if (!inference || !patient) {
        return notFound();
    }

    return (
        <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
            <RejectInferenceDialog open={isRejecting} onOpenChange={setIsRejecting} onConfirm={(notes) => handleApproval('rejected', notes)} />
            <div>
                <Button asChild variant="outline" size="sm" className="mb-4">
                    <Link href="/dashboard/doctor/ai-review"><ArrowLeft className="mr-2 h-4 w-4"/> Back to Queue</Link>
                </Button>
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl">AI Assessment Review</CardTitle>
                                <CardDescription>For session on {format(new Date(inference.createdAt), 'PPP')}</CardDescription>
                            </div>
                            <Badge variant={inference.status === 'pending_review' ? 'secondary' : 'default'} className="capitalize">{inference.status.replace('_', ' ')}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4 mb-6">
                            <Avatar className="h-12 w-12">
                                <AvatarImage src={patient.profile.profileImageUrl} />
                                <AvatarFallback>{patient.profile.firstName?.[0]}{patient.profile.lastName?.[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                                <h3 className="text-lg font-semibold">{patient.profile.firstName} {patient.profile.lastName}</h3>
                                <p className="text-sm text-muted-foreground">{patient.email}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                           <div className="md:col-span-2 space-y-6">
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><Lightbulb /> Key Insights</CardTitle></CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <h4 className="font-semibold mb-2 flex items-center gap-2"><AlertTriangle className="text-orange-500" /> Top Contributors</h4>
                                            <ul className="list-disc list-inside text-muted-foreground space-y-1">
                                                {inference.output.topContributors.map((concern, i) => <li key={i}>{concern}</li>)}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-2 flex items-center gap-2"><Hand /> Recommendations</h4>
                                            <ul className="list-disc list-inside text-muted-foreground space-y-1">
                                                {inference.output.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                                            </ul>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><FileText /> Input Data</CardTitle></CardHeader>
                                    <CardContent className="text-sm text-muted-foreground font-mono bg-muted/50 p-4 rounded-lg text-xs overflow-x-auto">
                                        <pre>{JSON.stringify(inference.input, null, 2)}</pre>
                                    </CardContent>
                                </Card>
                           </div>
                           <div className="space-y-6">
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><Bot /> AI Analysis</CardTitle></CardHeader>
                                    <CardContent className="space-y-4 text-sm">
                                        <div className="flex justify-between"><span>Risk Level</span> <RiskIndicator level={inference.output.riskLevel} /></div>
                                        <div className="flex justify-between"><span>Risk Score</span> <strong>{inference.output.riskScore.toFixed(2)}</strong></div>
                                        <div className="flex justify-between"><span>Confidence</span> <strong>{(inference.output.confidence * 100).toFixed(0)}%</strong></div>
                                        <div className="flex justify-between"><span>Suggests Escalation</span> <Badge variant={inference.output.escalateToClinician ? 'destructive' : 'default'}>{inference.output.escalateToClinician ? 'Yes' : 'No'}</Badge></div>
                                        {inference.output.nextCheckHours && <div className="flex justify-between"><span>Next Check-in</span> <strong>{inference.output.nextCheckHours} hours</strong></div>}
                                    </CardContent>
                                </Card>
                                {inference.status === 'pending_review' && (
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><GitBranch /> Actions</CardTitle></CardHeader>
                                    <CardContent className="space-y-3">
                                        <p className="text-sm text-muted-foreground">Review the AI's recommendations and approve or reject them.</p>
                                        <Button className="w-full" onClick={() => handleApproval('approved')} disabled={isSubmitting}>
                                            <Check className="mr-2 h-4 w-4" /> Approve
                                        </Button>
                                        <Button variant="destructive" className="w-full" onClick={() => setIsRejecting(true)} disabled={isSubmitting}>
                                            <X className="mr-2 h-4 w-4" /> Reject
                                        </Button>
                                    </CardContent>
                                </Card>
                                )}
                           </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
