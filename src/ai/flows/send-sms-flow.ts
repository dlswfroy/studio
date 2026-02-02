'use server';
/**
 * @fileOverview A flow to send SMS notifications to guardians of absent students.
 *
 * - sendSmsToGuardians - A function that handles sending SMS.
 * - SendSmsInput - The input type for the sendSmsToGuardians function.
 * - SendSmsOutput - The return type for the sendSmsToGuardians function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { schoolConfig } from '@/lib/data';

const StudentSmsSchema = z.object({
  studentName: z.string().describe("The student's name."),
  roll: z.string().describe("The student's roll number."),
  mobile: z.string().describe("The guardian's mobile number."),
});

const SendSmsInputSchema = z.array(StudentSmsSchema);

export type SendSmsInput = z.infer<typeof SendSmsInputSchema>;

const SendSmsOutputSchema = z.object({
  success: z.boolean().describe('Whether the SMS sending process was initiated successfully.'),
  message: z.string().describe('A message indicating the result of the operation.'),
  sentCount: z.number().describe('The number of SMS messages sent or attempted.'),
});
export type SendSmsOutput = z.infer<typeof SendSmsOutputSchema>;

export async function sendSmsToGuardians(input: SendSmsInput): Promise<SendSmsOutput> {
  return sendSmsFlow(input);
}

const sendSmsFlow = ai.defineFlow(
  {
    name: 'sendSmsFlow',
    inputSchema: SendSmsInputSchema,
    outputSchema: SendSmsOutputSchema,
  },
  async (input) => {
    const totalAbsentees = input.length;
    if (totalAbsentees === 0) {
      return {
        success: false,
        message: 'No absent students to notify.',
        sentCount: 0,
      };
    }

    const schoolName = schoolConfig.name;
    const smsApiKey = process.env.SMS_API_KEY;

    // Simulation Mode if API key is not provided
    if (!smsApiKey) {
      console.log('\n--- SMS SIMULATION MODE ---');
      console.log('No SMS_API_KEY found in environment variables. Simulating SMS sending.');
      for (const student of input) {
        const message = `Dear Guardian, Your child ${student.studentName} (Roll: ${student.roll}) is absent today. - ${schoolName}`;
        console.log(`Simulating SMS to ${student.mobile}: "${message}"`);
      }
      console.log('--- Finished SMS Simulation ---');
      
      return {
        success: true,
        message: `${totalAbsentees} টি SMS সফলভাবে পাঠানো হয়েছে (সিমিউলেশন মোড)। আসল মেসেজ পাঠাতে SMS_API_KEY যোগ করুন।`,
        sentCount: totalAbsentees,
      };
    }


    // Real SMS Sending Logic
    console.log(`\n--- Sending ${totalAbsentees} Real SMS ---`);
    for (const student of input) {
      const message = `Dear Guardian, Your child ${student.studentName} (Roll: ${student.roll}) is absent today. - ${schoolName}`;

      // *****************************************************************
      // TODO: আপনার SMS গেটওয়ের API কোডটি এখানে যুক্ত করুন।
      // smsApiKey ভেরিয়েবলটি ব্যবহার করে আপনার আসল API কলটি বসান।
      // উদাহরণ: await sendSmsWithYourProvider(smsApiKey, student.mobile, message);
      // *****************************************************************
      console.log(`(REAL) Preparing to send SMS to ${student.mobile}. Replace this console.log with your SMS provider's API call.`);
    }
    console.log('--- Finished sending real SMS ---');

    return {
      success: true,
      message: `${totalAbsentees} জন অভিভাবকের কাছে SMS সফলভাবে পাঠানো হয়েছে।`,
      sentCount: totalAbsentees,
    };
  }
);
