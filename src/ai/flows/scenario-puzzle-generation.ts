'use server';

/**
 * @fileOverview AI-powered scenario puzzle generation for the Temporal Command game.
 *
 * - generateScenarioPuzzle - Generates a scenario puzzle based on difficulty and desired complexity.
 * - ScenarioPuzzleInput - The input type for the generateScenarioPuzzle function.
 * - ScenarioPuzzleOutput - The return type for the generateScenarioPuzzle function, including the timeline and solution.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define schemas for input and output
const ScenarioPuzzleInputSchema = z.object({
  difficulty: z
    .enum(['easy', 'medium', 'hard'])
    .describe('The difficulty level of the puzzle.'),
  complexity: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe('The desired complexity of the puzzle (1-10).'),
});
export type ScenarioPuzzleInput = z.infer<typeof ScenarioPuzzleInputSchema>;

const ScenarioPuzzleOutputSchema = z.object({
  timeline: z.string().describe('A JSON string representing the initial timeline state.'),
  solution: z.string().describe('A JSON string representing the optimal order placement solution.'),
  description: z.string().describe('A textual description of the scenario puzzle.'),
});
export type ScenarioPuzzleOutput = z.infer<typeof ScenarioPuzzleOutputSchema>;

// Define the tool to determine game resolution
const resolveGameState = ai.defineTool({
  name: 'resolveGameState',
  description: 'Determines how the game state resolves given a specific timeline and order placement. Use this tool to validate puzzle solutions before returning them.',
  inputSchema: z.object({
    timeline: z.string().describe('The current timeline state as a JSON string.'),
    orders: z.string().describe('The order placements as a JSON string.'),
  }),
  outputSchema: z.object({
    success: z.boolean().describe('Whether the game was won with the provided orders.'),
    reason: z.string().describe('If not successful, the reason for failure.'),
  }),
},
async (input) => {
  // Placeholder implementation for game state resolution.
  // In a real application, this would call the game engine.
  console.log('resolveGameState tool called with:', input);
  return {success: false, reason: 'Tool Not Implemented.'};
});

// Define the prompt for generating scenario puzzles
const scenarioPuzzlePrompt = ai.definePrompt({
  name: 'scenarioPuzzlePrompt',
  input: {schema: ScenarioPuzzleInputSchema},
  output: {schema: ScenarioPuzzleOutputSchema},
  tools: [resolveGameState],
  prompt: `You are an AI game master designing scenario puzzles for a strategy game called Temporal Command.

  The game involves a timeline of events that the player must manipulate using orders.
  The player has limited action points and resources to place or upgrade orders on the timeline to achieve a specific objective, such as surviving a certain number of turns or neutralizing a threat.

  The timeline consists of 6-10 turn cells, each containing 0-2 events. Events can be attacks, supply convoys, or other game effects.

  Orders include actions like Defend, Harvest, Delay, and Redirect.  The player has a limited number of action points and supplies to use each turn.

  Given the difficulty level ({{{difficulty}}}) and desired complexity ({{{complexity}}}), generate a challenging scenario puzzle.

  The output should include:
  1.  A JSON string representing the initial timeline state (timeline).
  2.  A JSON string representing the optimal order placement solution (solution). The solution should be validated using the resolveGameState tool.
  3.  A textual description of the scenario puzzle (description).

  Ensure that the puzzle is solvable but requires strategic thinking.

  The timeline and solution should be easily parsable as JSON.

  Here's an example of the desired JSON format:
  Timeline: 
  {
    "events": [
      {"turn": 1, "type": "attack", "strength": 5},
      {"turn": 3, "type": "supply", "amount": 10}
    ]
  }

  Solution: 
  {
    "orders": [
      {"turn": 1, "order": "defend"},
      {"turn": 3, "order": "harvest"}
    ]
  }
  Description: "In this scenario, you must defend against an incoming attack while maximizing supply gains."
  `,
});

// Define the flow for generating scenario puzzles
const scenarioPuzzleFlow = ai.defineFlow(
  {
    name: 'scenarioPuzzleFlow',
    inputSchema: ScenarioPuzzleInputSchema,
    outputSchema: ScenarioPuzzleOutputSchema,
  },
  async input => {
    const {output} = await scenarioPuzzlePrompt(input);
    return output!;
  }
);

/**
 * Generates a scenario puzzle based on the specified difficulty and complexity.
 * @param input - The input parameters defining the puzzle's characteristics.
 * @returns A promise that resolves to the generated scenario puzzle.
 */
export async function generateScenarioPuzzle(input: ScenarioPuzzleInput): Promise<ScenarioPuzzleOutput> {
  return scenarioPuzzleFlow(input);
}

export {
  ScenarioPuzzleInputSchema,
  ScenarioPuzzleOutputSchema
};
