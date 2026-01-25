'use client';

import { useState } from 'react';
import { Bot } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { aiPoweredRiskAssessment, AIPoweredRiskAssessmentInput } from '@/ai/flows/ai-powered-risk-assessment';
import { saveAiInference, createAlert } from '@/firebase/firestore/writes';
import { useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { TreatmentSession, User, Medication } from '@/lib/types';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';

interface RiskAssessmentCardProps {
  patient: User;
  session?: TreatmentSession;
}

const calculateAge = (dob: string): number => {
    if (!dob) return 0;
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

  const medicationsQuery = useMemoFirebase(() => {
    if (!firestore || !patient) return null;
    return query(collection(firestore, 'medications'), where('patientId', '==', patient.uid));
  }, [firestore, patient]);

  const previousSessionsQuery = useMemoFirebase(() => {
      if (!firestore || !patient || !session) return null;
      // Get sessions before the current one
      return query(
          collection(firestore, 'treatment_sessions'),
          where('patientId', '==', patient.uid),
          where('date', '<', session.date),
          orderBy('date', 'desc'),
          limit(5)
      );
  }, [firestore, patient, session]);

  const { data: medications } = useCollection<Medication>(medicationsQuery);
  const { data: previousSessions } = useCollection<TreatmentSession>(previousSessionsQuery);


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
        
        // Current Session
        preWeightKg: session.pre.weightKg,
        postWeightKg: session.post.weightKg,
        durationMinutes: session.durationMinutes,
        ultrafiltrationRate: session.ultrafiltrationRate,
        fluidRemoved: session.fluidRemoved,
        accessSiteNotes: session.accessSite?.notes,
        sessionComplications: session.complications?.join(', '),
    
        // Historical and Profile Data
        comorbidities: patient.profile.comorbidities?.map(c => c.condition),
        medications: medications?.map(m => ({ name: m.name, dose: m.dose })) || [],
        previousSessions: previousSessions?.map(s => ({
            date: new Date(s.date).toLocaleDateString(),
            fluidRemoved: s.fluidRemoved,
            postWeightKg: s.post.weightKg,
            complications: s.complications || [],
        })) || [],
        labs: [], // Labs data can be integrated here in the future
      };
      
      const result = await aiPoweredRiskAssessment(aiInput);

      await saveAiInference(firestore, {
        patientId: patient.uid,
        sessionId: session.sessionId,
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
              patientId: patient.uid,
              severity: 'medium',
              code: 'AI_ESCALATION',
              message: `AI assessment for session on ${new Date(session.date).toLocaleDateString()} requires review. Risk level: ${result.riskLevel}.`,
              status: 'open',
          });
          toast({
            title: 'Assessment Complete & Escalated',
            description: 'The AI assessment requires clinician review and has been added to their queue.',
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
