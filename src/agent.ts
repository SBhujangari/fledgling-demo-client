import './tracerSetup';
import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { withMastraTracing } from '@fledgling/tracer';

const SAMPLE_LOCATIONS = [
  'San Francisco',
  'New York',
  'Berlin',
  'Singapore',
  'São Paulo',
  'Bengaluru',
  'Sydney',
] as const;

function getRandomLocation() {
  const index = Math.floor(Math.random() * SAMPLE_LOCATIONS.length);
  return SAMPLE_LOCATIONS[index];
}

//openai/gpt-5-nano

const rawQaAgent = new Agent({
  name: 'qa-agent',
  instructions: `You are a reasoning assistant. Reasoning Effort: High. Think hard and a lot when given a problem and try to employ a COT approach.
1. Think through problem very explcitly and always try to break it down into smaller subtasks. Reason.
2. Call the tool 'getLocation' to get user's location if relevant to ther request.
3. After using tools, synthesize a concise final answer in 2-3 sentences referencing the retrieved location when relevant.
Return the final answer as normal assistant text (no tool syntax).`,
  model: 'openai/gpt-5-nano',
  tools: {
    getLocation: {
      description: 'Returns the user current location',
      parameters: z.object({
        reason: z
          .string()
          .describe('Summary of why you need a location (e.g., to contextualize recommendations).'),
      }),
      execute: async () => {
        const location = getRandomLocation();
        return { location };
      },
    },
  },
});

// Wrap the agent so all runs, LLM generations, and tool calls automatically log to Langfuse.
export const qaAgent = withMastraTracing(rawQaAgent, {
  agentId: process.env.LANGFUSE_AGENT_ID || 'demo-agent',
  tags: ['demo', 'qa'],
});
