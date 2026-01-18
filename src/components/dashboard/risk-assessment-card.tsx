'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { Bot, Check, X } from 'lucide-react';
import { runRiskAssessment } from '@/app/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';
import { Badge } from '../ui/badge';
import type { TreatmentSession } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface RiskAssessmentCardProps {
  patientId: string;
  session: TreatmentSession;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <span className="animate-spin mr-2">...</span> Running Assessment...
        </>
      ) : (
        <>
          <Bot className="mr-2 h-4 w-4" /> Run AI Risk Assessment
        </>
      )}
    </Button>
  );
}

const getRiskBadgeClass = (riskLevel?: 'low' | 'medium' | 'high' | 'critical') => {
    switch (riskLevel) {
        case 'critical': return 'bg-red-500 text-white';
        case 'high': return 'bg-red-100 text-red-800';
        case 'medium': return 'bg-yellow-100 text-yellow-800';
        case 'low': return 'bg-green-100 text-green-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

export default function RiskAssessmentCard({ patientId, session }: RiskAssessmentCardProps) {
  const { toast } = useToast();
  const [state, formAction] = useFormState(runRiskAssessment, null);

  useEffect(() => {
    if (state?.status === 'error') {
      toast({
        variant: 'destructive',
        title: 'Assessment Failed',
        description: state.message,
      });
    }
  }, [state, toast]);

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
      
      {!state?.data && (
        <CardContent>
            <form action={formAction}>
              <input type="hidden" name="patientId" value={patientId} />
              <input type="hidden" name="sessionId" value={session.sessionId} />
              <SubmitButton />
            </form>
        </CardContent>
      )}

      {state?.data && (
        <>
        <CardContent className="space-y-4">
            <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">Overall Risk Level</p>
                <Badge className={`text-lg px-4 py-1 capitalize ${getRiskBadgeClass(state.data.riskLevel)}`}>{state.data.riskLevel}</Badge>
            </div>
            
             <div className="flex justify-around text-center">
                <div>
                    <p className="text-xs text-muted-foreground">Risk Score</p>
                    <p className="text-xl font-bold">{(state.data.riskScore * 100).toFixed(0)}%</p>
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">Confidence</p>
                    <p className="text-xl font-bold">{(state.data.confidence * 100).toFixed(0)}%</p>
                </div>
            </div>

            <Alert variant={state.data.escalateToClinician ? 'destructive' : 'default'}>
                <AlertTitle>{state.data.escalateToClinician ? 'Escalation Recommended' : 'Routine Check'}</AlertTitle>
                <AlertDescription className="space-y-2">
                     <div>
                        <h4 className="font-semibold text-foreground">Top Concerns:</h4>
                        <ul className="list-disc list-inside text-sm">
                            {state.data.topConcerns?.map((concern, i) => <li key={i}>{concern}</li>)}
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-semibold text-foreground">Recommendations:</h4>
                        <ul className="list-disc list-inside text-sm">
                            {state.data.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                        </ul>
                    </div>
                </AlertDescription>
            </Alert>
        </CardContent>
        <CardFooter className="grid grid-cols-2 gap-2">
            <Button variant="outline"><X className="mr-2 h-4 w-4"/> Reject</Button>
            <Button><Check className="mr-2 h-4 w-4"/> Approve</Button>
        </CardFooter>
        </>
      )}
    </Card>
  );
}
