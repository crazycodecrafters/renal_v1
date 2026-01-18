'use server';

import { aiPoweredRiskAssessment, AIPoweredRiskAssessmentInput, AIPoweredRiskAssessmentOutput } from '@/ai/flows/ai-powered-risk-assessment';
import { treatmentSessions, users } from '@/lib/mock-data';
import { TreatmentSession, User } from '@/lib/types';
import { z } from 'zod';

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

const actionSchema = z.object({
  patientId: z.string(),
  sessionId: z.string(),
});

export async function runRiskAssessment(
  prevState: any,
  formData: FormData,
): Promise<{
    status: 'success' | 'error';
    message?: string;
    data?: AIPoweredRiskAssessmentOutput;
}> {

  const validatedFields = actionSchema.safeParse({
    patientId: formData.get('patientId'),
    sessionId: formData.get('sessionId'),
  });

  if (!validatedFields.success) {
    return {
      status: 'error',
      message: 'Invalid input.',
    };
  }

  const { patientId, sessionId } = validatedFields.data;

  const patient = users.find(p => p.uid === patientId && p.role === 'patient') as User | undefined;
  const session = treatmentSessions.find(s => s.sessionId === sessionId) as TreatmentSession | undefined;

  if (!patient || !session) {
    return {
      status: 'error',
      message: 'Patient or session not found.',
    };
  }

  const aiInput: AIPoweredRiskAssessmentInput = {
    patientId: patient.uid,
    sessionId: session.sessionId,
    patientAge: calculateAge(patient.profile.dateOfBirth),
    patientGender: patient.profile.gender,
    preWeightKg: session.pre.weightKg,
    postWeightKg: session.post.weightKg,
    durationMinutes: session.durationMinutes,
    ultrafiltrationRate: session.ultrafiltrationRate,
    medications: session.medications, 
    labs: [
        { type: 'Potassium', value: 5.2 },
        { type: 'Hemoglobin', value: 10.1 },
    ],
  };

  try {
    const result = await aiPoweredRiskAssessment(aiInput);
    return { status: 'success', data: result };
  } catch (error) {
    console.error('AI Risk Assessment Error:', error);
    return {
      status: 'error',
      message: 'Failed to run AI risk assessment. Please try again.',
    };
  }
}
