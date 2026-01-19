'use server';

/**
 * @fileOverview An AI-powered risk assessment flow for hemodialysis patients.
 *
 * - aiPoweredRiskAssessment - A function that initiates the risk assessment process.
 * - AIPoweredRiskAssessmentInput - The input type for the aiPoweredRiskAssessment function.
 * - AIPoweredRiskAssessmentOutput - The return type for the aiPoweredRiskAssessment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIPoweredRiskAssessmentInputSchema = z.object({
  patientId: z.string().describe('The ID of the patient to assess.'),
  sessionId: z.string().describe('The ID of the treatment session to assess.'),
  patientAge: z.number().describe('The age of the patient.'),
  patientGender: z.string().describe('The gender of the patient (M, F, Other).'),
  
  // Current session data
  preWeightKg: z.number().describe('The patient\'s weight before the session (kg).'),
  postWeightKg: z.number().describe('The patient\'s weight after the session (kg).'),
  durationMinutes: z.number().describe('The duration of the session in minutes.'),
  ultrafiltrationRate: z.number().describe('The ultrafiltration rate during the session.'),
  fluidRemoved: z.number().describe('The amount of fluid removed in the current session (mL).'),
  accessSiteNotes: z.string().optional().describe('Patient notes about the access site for the current session.'),
  sessionComplications: z.string().optional().describe('Patient notes about complications during the current session.'),

  // Patient Profile & Historical Data
  comorbidities: z.array(z.string()).optional().describe('List of the patient\'s existing chronic conditions.'),
  medications: z.array(
    z.object({
      name: z.string().describe('The name of the medication.'),
      dose: z.string().describe('The dosage of the medication.'),
    })
  ).optional().describe('List of medications the patient is taking.'),
  
  previousSessions: z.array(
      z.object({
          date: z.string().describe('The date of the session.'),
          fluidRemoved: z.number().describe('Fluid removed in that session (mL).'),
          postWeightKg: z.number().describe('Weight after that session (kg).'),
          complications: z.array(z.string()).optional().describe('Complications noted in that session.'),
      })
  ).optional().describe('Data from the patient\'s recent previous sessions.'),

  labs: z.array(
    z.object({
      type: z.string().describe('The type of lab test.'),
      value: z.number().describe('The value of the lab test.'),
      unit: z.string().optional().describe('The unit for the lab value.'),
    })
  ).optional().describe('List of recent lab results.'),
});


export type AIPoweredRiskAssessmentInput = z.infer<typeof AIPoweredRiskAssessmentInputSchema>;

const AIPoweredRiskAssessmentOutputSchema = z.object({
  riskScore: z.number().describe('A score between 0 and 1 indicating the patient\'s risk level.'),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']).describe('The overall risk level of the patient.'),
  topContributors: z.array(z.string()).describe('A list of the top factors contributing to the risk assessment.'),
  recommendations: z.array(z.string()).describe('A list of actionable, non-prescriptive recommendations for managing the patient\'s care.'),
  confidence: z.number().describe('A score between 0 and 1 indicating the AI\'s confidence in its assessment.'),
  escalateToClinician: z.boolean().describe('Whether the case should be escalated to a clinician for review.'),
  nextCheckHours: z.number().describe('Number of hours for the AI to check back in.'),
  explanation: z.string().optional().describe('A brief explanation of the AI\'s reasoning.'),
});

export type AIPoweredRiskAssessmentOutput = z.infer<typeof AIPoweredRiskAssessmentOutputSchema>;

export async function aiPoweredRiskAssessment(input: AIPoweredRiskAssessmentInput): Promise<AIPoweredRiskAssessmentOutput> {
  return aiPoweredRiskAssessmentFlow(input);
}

const riskAssessmentPrompt = ai.definePrompt({
  name: 'riskAssessmentPrompt',
  input: { schema: AIPoweredRiskAssessmentInputSchema },
  output: { schema: AIPoweredRiskAssessmentOutputSchema },
  prompt: `You are a conservative clinical decision support assistant for hemodialysis. Based on the provided patient data, assess the patient's risk and provide recommendations. Your primary goal is to identify trends and anomalies that may indicate a need for clinical review. Output ONLY valid JSON.

STRICT OUTPUT FORMAT:
{
  "riskScore": number 0-1,
  "riskLevel": "low"|"medium"|"high"|"critical",
  "topContributors": ["string"],
  "recommendations": ["string"],
  "confidence": number 0-1,
  "escalateToClinician": boolean,
  "nextCheckHours": number,
  "explanation": "string"
}

RULES:
1. If confidence is less than 0.7, set escalateToClinician to true.
2. If riskScore is greater than 0.8, always set escalateToClinician to true.
3. NEVER recommend specific medication changes. Recommendations must be actionable, non-prescriptive observations. For example, instead of "Increase dosage of X", say "Review medication adherence for X" or "Patient's blood pressure may warrant a medication review".
4. Analyze trends. Compare the current session to previous sessions. Look for significant changes in weight loss (fluid removed) or post-session weight. A large interdialytic weight gain (current session's pre-weight minus last session's post-weight) is a key risk factor.
5. Consider comorbidities and medications in your assessment.

=== PATIENT PROFILE ===
Patient Age: {{{patientAge}}}
Patient Gender: {{{patientGender}}}
Comorbidities: {{#if comorbidities}}{{#each comorbidities}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None listed{{/if}}
Medications: {{#if medications}}{{#each medications}}{{{name}}} ({{{dose}}}){{#unless @last}}, {{/unless}}{{/each}}{{else}}None listed{{/if}}
Recent Labs: {{#if labs}}{{#each labs}}{{{type}}}: {{{value}}} {{{unit}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None available{{/if}}

=== CURRENT SESSION ANALYSIS (Today) ===
Pre-Weight: {{{preWeightKg}}} kg
Post-Weight: {{{postWeightKg}}} kg
Fluid Removed: {{{fluidRemoved}}} mL
Session Duration: {{{durationMinutes}}} minutes
Ultrafiltration Rate: {{{ultrafiltrationRate}}}
Access Site Notes: {{{accessSiteNotes}}}
Complications: {{{sessionComplications}}}

=== HISTORICAL DATA (Recent Sessions) ===
{{#if previousSessions}}
{{#each previousSessions}}
Session Date: {{{date}}}
 - Post-Weight: {{{postWeightKg}}} kg
 - Fluid Removed: {{{fluidRemoved}}} mL
 - Complications: {{#if complications}}{{#each complications}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None{{/if}}
{{/each}}
{{else}}
No previous session data available.
{{/if}}
`,
});

const aiPoweredRiskAssessmentFlow = ai.defineFlow(
  {
    name: 'aiPoweredRiskAssessmentFlow',
    inputSchema: AIPoweredRiskAssessmentInputSchema,
    outputSchema: AIPoweredRiskAssessmentOutputSchema,
  },
  async input => {
    const { output } = await riskAssessmentPrompt(input);
    return output!;
  }
);
