'use client';

import { Bot } from 'lucide-react';
// import { runRiskAssessment } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { TreatmentSession } from '@/lib/types';

interface RiskAssessmentCardProps {
  patientId: string;
  session?: TreatmentSession; // Session is now optional
}


export default function RiskAssessmentCard({ patientId, session }: RiskAssessmentCardProps) {

  if (!session) {
    return (
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <Bot /> AI Risk Assessment
                </CardTitle>
                <CardDescription>
                No session available for assessment.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground text-center py-4">Create or select a session to run an assessment.</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot /> AI Risk Assessment
        </CardTitle>
        <CardDescription>
          For session on {new Date(session.date).toLocaleDateString()}. Status: <span className="font-medium capitalize">{session.status}</span>
        </CardDescription>
      </CardHeader>
      
        <CardContent>
            <p className="text-muted-foreground text-center">AI analysis will be available in a future phase.</p>
            <Button className="w-full mt-4" disabled>
                <Bot className="mr-2 h-4 w-4" /> Run AI Risk Assessment
            </Button>
        </CardContent>
    </Card>
  );
}
