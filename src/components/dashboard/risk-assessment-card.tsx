'use client';

import { useState } from 'react';
import { Bot } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { aiPoweredRiskAssessment, AIPoweredRiskAssessmentInput, AIPoweredRiskAssessmentOutput } from '@/ai/flows/ai-powered-risk-assessment';
import { saveAiInference, createAlert } from '@/firebase/firestore/writes';
import { useAuth, useFirestore } from '@/firebase';
import type { TreatmentSession, User } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

interface RiskAssessmentCardProps {
  patient: User;
  session?: TreatmentSession;
}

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

export default function RiskAssessmentCard({ patient, session }: RiskAssessmentCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const handleRunAssessment = async () => {
    if (!session || !patient || !auth?.currentUser || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Missing required data to run assessment.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const aiInput: AIPoweredRiskAssessmentInput = {
        patientId: patient.uid,
        sessionId: session.sessionId,
        patientAge: calculateAge(patient.profile.dateOfBirth),
        patientGender: patient.profile.gender,
        preWeightKg: session.pre.weightKg,
        postWeightKg: session.post.weightKg,
        durationMinutes: session.durationMinutes,
        ultrafiltrationRate: session.ultrafiltrationRate,
        medications: session.medications || [],
        labs: [ // Mock labs for now
            { type: 'Potassium', value: 5.2 },
            { type: 'Hemoglobin', value: 10.1 },
        ],
      };
      
      const result = await aiPoweredRiskAssessment(aiInput);

      const inferenceData = {
        inferenceId: uuidv4(),
        patientId: patient.uid,
        sessionId: session.sessionId,
        model: 'gemini-2.5-flash',
        modelVersion: '1.0', // This should be managed better
        inferenceType: 'risk_assessment' as const,
        input: aiInput,
        output: result,
        status: result.escalateToClinician ? 'pending_review' as const : 'approved' as const,
        createdAt: new Date().toISOString(),
        createdBy: auth.currentUser.uid,
      };

      await saveAiInference(firestore, inferenceData);

      if (result.escalateToClinician) {
          await createAlert(firestore, {
              alertId: uuidv4(),
              patientId: patient.uid,
              severity: 'medium',
              code: 'AI_ESCALATION',
              message: `AI assessment for session on ${new Date(session.date).toLocaleDateString()} requires review. Risk level: ${result.riskLevel}.`,
              status: 'open',
              createdAt: new Date().toISOString(),
              createdBy: 'system',
          });
          toast({
            title: 'Assessment Complete & Escalated',
            description: 'The AI assessment requires your review and has been added to the queue.',
          });
      } else {
        toast({
            title: 'Assessment Complete',
            description: 'AI risk assessment finished successfully.',
        });
      }

    } catch (error) {
      console.error('AI Risk Assessment Error:', error);
      toast({
        variant: 'destructive',
        title: 'Assessment Failed',
        description: 'An error occurred while running the AI assessment.',
      });
    } finally {
      setIsLoading(false);
    }
  };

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
          For session on {new Date(session.date).toLocaleDateString()}. Status: <span className="font-medium capitalize">{session.status.replace('_', ' ')}</span>
        </CardDescription>
      </CardHeader>
      
        <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Analyze session data with Gemini to identify potential risks and get recommendations.</p>
            <Button className="w-full" onClick={handleRunAssessment} disabled={isLoading}>
                {isLoading ? 'Analyzing...' : <><Bot className="mr-2 h-4 w-4" /> Run AI Risk Assessment</>}
            </Button>
        </CardContent>
    </Card>
  );
}
