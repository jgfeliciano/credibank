'use server';
/**
 * @fileOverview A Genkit flow that generates a strong and unique password suggestion.
 *
 * - generateSecurePasswordSuggestion - A function that handles the password generation process.
 * - GenerateSecurePasswordSuggestionInput - The input type for the generateSecurePasswordSuggestion function.
 * - GenerateSecurePasswordSuggestionOutput - The return type for the generateSecurePasswordSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// There is no specific input required for this flow, but an empty object is used for consistency.
const GenerateSecurePasswordSuggestionInputSchema = z
  .object({})
  .describe('Input schema for generating a secure password. No specific parameters are required.');
export type GenerateSecurePasswordSuggestionInput = z.infer<typeof GenerateSecurePasswordSuggestionInputSchema>;

const GenerateSecurePasswordSuggestionOutputSchema = z.object({
  password: z
    .string()
    .min(14)
    .describe(
      'A strong, unique, and secure password suggestion, at least 14 characters long, including uppercase, lowercase, numbers, and special characters.'
    ),
});
export type GenerateSecurePasswordSuggestionOutput = z.infer<typeof GenerateSecurePasswordSuggestionOutputSchema>;

export async function generateSecurePasswordSuggestion(
  input: GenerateSecurePasswordSuggestionInput
): Promise<GenerateSecurePasswordSuggestionOutput> {
  return generateSecurePasswordSuggestionFlow(input);
}

const passwordSuggestionPrompt = ai.definePrompt({
  name: 'passwordSuggestionPrompt',
  input: {schema: GenerateSecurePasswordSuggestionInputSchema},
  output: {schema: GenerateSecurePasswordSuggestionOutputSchema},
  prompt: `Generate a strong, unique, and secure password. It must be at least 14 characters long and include a mix of uppercase letters, lowercase letters, numbers, and special characters. Do not include common words, easily guessable patterns, or personal information. The output should be a JSON object with a single field named 'password'.`,
});

const generateSecurePasswordSuggestionFlow = ai.defineFlow(
  {
    name: 'generateSecurePasswordSuggestionFlow',
    inputSchema: GenerateSecurePasswordSuggestionInputSchema,
    outputSchema: GenerateSecurePasswordSuggestionOutputSchema,
  },
  async input => {
    const {output} = await passwordSuggestionPrompt(input);
    return output!;
  }
);
