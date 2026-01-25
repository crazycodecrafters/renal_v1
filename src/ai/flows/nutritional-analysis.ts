'use server';

/**
 * @fileOverview An AI-powered nutritional analysis flow for patient meals.
 * 
 * - nutritionalAnalysis - A function that estimates nutrients in a meal.
 * - NutritionalAnalysisInput - The input type for the nutritionalAnalysis function.
 * - NutritionalAnalysisOutput - The return type for the nutritionalAnalysis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NutritionalAnalysisInputSchema = z.object({
    description: z.string().describe('A description of the meal consumed.'),
});
export type NutritionalAnalysisInput = z.infer<typeof NutritionalAnalysisInputSchema>;

const NutritionalAnalysisOutputSchema = z.object({
    sodiumMg: z.number().describe('Estimated sodium content in milligrams.'),
    potassiumMg: z.number().describe('Estimated potassium content in milligrams.'),
    phosphorusMg: z.number().describe('Estimated phosphorus content in milligrams.'),
});
export type NutritionalAnalysisOutput = z.infer<typeof NutritionalAnalysisOutputSchema>;

export async function nutritionalAnalysis(input: NutritionalAnalysisInput): Promise<NutritionalAnalysisOutput> {
    return nutritionalAnalysisFlow(input);
}

const nutritionalAnalysisPrompt = ai.definePrompt({
    name: 'nutritionalAnalysisPrompt',
    input: { schema: NutritionalAnalysisInputSchema },
    output: { schema: NutritionalAnalysisOutputSchema },
    prompt: `You are a nutritional analysis expert specializing in renal diets. Given a description of a meal, estimate the amount of Sodium (mg), Potassium (mg), and Phosphorus (mg). Provide your response ONLY in a valid JSON format.

Meal: {{{description}}}

STRICT OUTPUT FORMAT:
{
  "sodiumMg": number,
  "potassiumMg": number,
  "phosphorusMg": number
}`,
});

const nutritionalAnalysisFlow = ai.defineFlow(
    {
        name: 'nutritionalAnalysisFlow',
        inputSchema: NutritionalAnalysisInputSchema,
        outputSchema: NutritionalAnalysisOutputSchema,
    },
    async (input) => {
        const { output } = await nutritionalAnalysisPrompt(input);
        return output!;
    }
);
