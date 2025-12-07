'use server';

import { generateScenarioPuzzle, ScenarioPuzzleInputSchema, ScenarioPuzzleOutput } from '@/ai/flows/scenario-puzzle-generation';
import { z } from 'zod';

export async function generateScenarioAction(values: z.infer<typeof ScenarioPuzzleInputSchema>): Promise<ScenarioPuzzleOutput | { error: string }> {
  const validatedInput = ScenarioPuzzleInputSchema.safeParse(values);

  if (!validatedInput.success) {
    return { error: 'Invalid input.' };
  }

  try {
    const puzzle = await generateScenarioPuzzle(validatedInput.data);
    return puzzle;
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate scenario.' };
  }
}
