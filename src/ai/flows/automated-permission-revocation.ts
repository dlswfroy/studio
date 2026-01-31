'use server';

/**
 * @fileOverview A flow that automatically revokes permissions from staff members if their activity is flagged as suspicious.
 *
 * - automatedPermissionRevocation - A function that handles the permission revocation process.
 * - AutomatedPermissionRevocationInput - The input type for the automatedPermissionRevocation function.
 * - AutomatedPermissionRevocationOutput - The return type for the automatedPermissionRevocation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomatedPermissionRevocationInputSchema = z.object({
  staffId: z.string().describe('The ID of the staff member.'),
  reason: z.string().describe('The reason for revoking the permissions.'),
});
export type AutomatedPermissionRevocationInput = z.infer<typeof AutomatedPermissionRevocationInputSchema>;

const AutomatedPermissionRevocationOutputSchema = z.object({
  success: z.boolean().describe('Whether the permissions were successfully revoked.'),
  message: z.string().describe('A message indicating the result of the operation.'),
});
export type AutomatedPermissionRevocationOutput = z.infer<typeof AutomatedPermissionRevocationOutputSchema>;

export async function automatedPermissionRevocation(
  input: AutomatedPermissionRevocationInput
): Promise<AutomatedPermissionRevocationOutput> {
  return automatedPermissionRevocationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automatedPermissionRevocationPrompt',
  input: {schema: AutomatedPermissionRevocationInputSchema},
  output: {schema: AutomatedPermissionRevocationOutputSchema},
  prompt: `You are an administrator responsible for maintaining the security and integrity of the school's data.

Based on the following information, determine if the staff member's permissions should be revoked and provide a clear reason.

Staff ID: {{{staffId}}}
Reason: {{{reason}}}

Provide the response in JSON format:
{
  "success": true/false, // Whether the permissions should be revoked.
  "message": "A clear message explaining the decision." // Explanation of the decision.
}
`,
});

const automatedPermissionRevocationFlow = ai.defineFlow(
  {
    name: 'automatedPermissionRevocationFlow',
    inputSchema: AutomatedPermissionRevocationInputSchema,
    outputSchema: AutomatedPermissionRevocationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
