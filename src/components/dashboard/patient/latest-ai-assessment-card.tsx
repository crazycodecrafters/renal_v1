'use client';

import { AIInference } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, AlertTriangle, Lightbulb, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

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

export function LatestAIAssessmentCard({ inference, isLoading }: { inference?: AIInference | null, isLoading: boolean }) {
    if (isLoading) {
        return <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent><Skeleton className="h-24 w-full" /></CardContent></Card>
    }

    if (!inference) {
        return (
            <Card>
                 <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bot /> Latest AI Assessment</CardTitle>
                 </CardHeader>
                <CardContent className="text-center py-10">
                    <p className="text-muted-foreground">No AI assessment found for your recent sessions.</p>
                    <p className="text-sm text-muted-foreground">Submit a new treatment session to get AI-powered insights.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2"><Bot /> Latest AI Assessment</CardTitle>
                    <CardDescription>Analysis of your session on {format(new Date(inference.createdAt), 'PPP')}</CardDescription>
                </div>
                 <Button asChild variant="link">
                    <Link href={`/dashboard/patient/sessions/${inference.sessionId}`}>View Full Report <ChevronRight className="w-4 h-4 ml-1" /></Link>
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="p-4 rounded-lg bg-muted/50 grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><AlertTriangle className="text-orange-500" /> Key Risk Factors</h4>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                            {inference.output.topContributors.map((concern, i) => <li key={i}>{concern}</li>)}
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><Lightbulb /> AI Recommendations</h4>
                        <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                            {inference.output.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                        </ul>
                    </div>
                 </div>

                 <div className="flex justify-between items-center text-sm p-2 rounded-lg">
                    <span>Overall Risk Level</span>
                    <RiskIndicator level={inference.output.riskLevel} />
                 </div>

            </CardContent>
        </Card>
    )
}
