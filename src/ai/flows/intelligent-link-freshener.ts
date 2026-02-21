'use server';
/**
 * @fileOverview An AI agent that intelligently verifies the freshness of cached movie and series video links.
 *
 * - intelligentLinkFreshener - A function that handles the intelligent link freshness verification process.
 * - IntelligentLinkFreshenerInput - The input type for the intelligentLinkFreshener function.
 * - IntelligentLinkFreshenerOutput - The return type for the intelligentLinkFreshener function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IntelligentLinkFreshenerInputSchema = z.object({
  cachedLinkUrl: z.string().url().describe('The URL of the video link currently cached.'),
  lastScrapedAt: z.string().datetime().describe('The ISO string timestamp when this link was last scraped from sololatino.net.'),
  contentTitle: z.string().describe('The title of the movie or series content.'),
  contentType: z.enum(['movie', 'series']).describe('The type of content (movie or series).'),
  userFreshnessPreference: z.enum(['strict', 'moderate', 'lenient']).describe(
    'How strictly the freshness should be checked. ' +
    '"strict" means prefer a very recent scrape, ' +
    '"moderate" allows for slightly older but likely still valid links, ' +
    '"lenient" means use the cached link unless it is very old.'
  ),
});
export type IntelligentLinkFreshenerInput = z.infer<typeof IntelligentLinkFreshenerInputSchema>;

const IntelligentLinkFreshenerOutputSchema = z.object({
  isFresh: z.boolean().describe('True if the cached link is considered fresh and suitable for use.'),
  recommendRescrape: z.boolean().describe('True if a full rescrape of sololatino.net is recommended to get an updated link.'),
  reason: z.string().describe('An explanation for the decision regarding link freshness.'),
});
export type IntelligentLinkFreshenerOutput = z.infer<typeof IntelligentLinkFreshenerOutputSchema>;

export async function intelligentLinkFreshener(input: IntelligentLinkFreshenerInput): Promise<IntelligentLinkFreshenerOutput> {
  return intelligentLinkFreshenerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'intelligentLinkFreshenerPrompt',
  input: { schema: IntelligentLinkFreshenerInputSchema },
  output: { schema: IntelligentLinkFreshenerOutputSchema },
  prompt: `You are an expert system for managing cached video links from sololatino.net.
Your task is to determine if a cached video link is fresh enough to be used, or if a new scrape of sololatino.net is recommended.

Consider the following information:
- Cached Link URL: {{{cachedLinkUrl}}}
- Last Scraped At: {{{lastScrapedAt}}} (ISO 8601 format)
- Content Title: {{{contentTitle}}}
- Content Type: {{{contentType}}}
- User Freshness Preference: {{{userFreshnessPreference}}}
- Current Timestamp: {{currentTimestamp}} (Provided by the system, not from the cached data)

Based on the 'Last Scraped At' timestamp, the 'User Freshness Preference', and the 'Current Timestamp', decide if the link is 'isFresh' and if 'recommendRescrape' is true.

Guidelines:
1.  For 'strict' preference: If 'Last Scraped At' is older than 24 hours, 'isFresh' should be false and 'recommendRescrape' should be true.
2.  For 'moderate' preference: If 'Last Scraped At' is older than 3 days, 'isFresh' should be false and 'recommendRescrape' should be true.
3.  For 'lenient' preference: If 'Last Scraped At' is older than 7 days, 'isFresh' should be false and 'recommendRescrape' should be true.
4.  If 'isFresh' is false, always set 'recommendRescrape' to true.
5.  Provide a concise 'reason' for your decision.`,
});

const intelligentLinkFreshenerFlow = ai.defineFlow(
  {
    name: 'intelligentLinkFreshenerFlow',
    inputSchema: IntelligentLinkFreshenerInputSchema,
    outputSchema: IntelligentLinkFreshenerOutputSchema,
  },
  async (input) => {
    const currentTimestamp = new Date().toISOString(); // Get current time inside the flow

    const { output } = await prompt({
      ...input,
      currentTimestamp, // Pass current timestamp to the prompt
    });

    if (!output) {
      throw new Error('Failed to get output from prompt.');
    }
    return output;
  }
);
