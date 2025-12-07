'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateScenarioAction } from '@/app/actions';
import { GameContainer } from './GameContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { GameState } from '@/lib/types';
import type { ScenarioPuzzleOutput } from '@/ai/flows/scenario-puzzle-generation';

const formSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']),
  complexity: z.number().min(1).max(10),
});

export function ScenarioGenerator() {
  const [puzzle, setPuzzle] = useState<ScenarioPuzzleOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      difficulty: 'easy',
      complexity: 3,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setPuzzle(null);
    const result = await generateScenarioAction(values);

    if ('error' in result) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    } else {
        setPuzzle(result);
    }
    setIsLoading(false);
  }

  const parseJsonSafe = (jsonString: string) => {
    try {
        return JSON.parse(jsonString);
    } catch (e) {
        console.error("Failed to parse JSON:", e);
        toast({ variant: 'destructive', title: 'Error', description: "Failed to parse scenario data from AI."});
        return null;
    }
  }

  const getInitialState = (): Partial<GameState> | undefined => {
    if (!puzzle) return undefined;

    const timelineData = parseJsonSafe(puzzle.timeline);
    if (!timelineData) return undefined;
    
    // Create a base timeline and then fill with events
    const newTimeline = Array.from({ length: 8 }, (_, i) => ({
        turnNumber: i + 1,
        events: [],
        placedOrder: null,
    }));

    if (timelineData.events) {
        timelineData.events.forEach((event: any) => {
            const turn = newTimeline.find(t => t.turnNumber === event.turn);
            if(turn) {
                turn.events.push({
                    id: `evt-${event.turn}-${Math.random()}`,
                    type: event.type,
                    value: event.strength || event.amount || 0,
                    description: `A ${event.type} event.`,
                    turn: event.turn,
                });
            }
        });
    }

    return {
        timeline: newTimeline,
    };
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Scenario Puzzle Generator</CardTitle>
          <CardDescription>
            Use AI to generate a unique scenario puzzle. Configure the difficulty and complexity, then press Generate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Difficulty</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a difficulty" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="complexity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complexity: {field.value}</FormLabel>
                      <FormControl>
                        <Slider
                          min={1}
                          max={10}
                          step={1}
                          defaultValue={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Generating...' : 'Generate Puzzle'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {puzzle && (
         <Card>
            <CardHeader>
                <CardTitle>Generated Scenario</CardTitle>
                <CardDescription>{puzzle.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <GameContainer initialState={getInitialState()} />
                 <details className="mt-4 text-xs">
                    <summary className="cursor-pointer">View AI-generated solution (Spoiler)</summary>
                    <pre className="mt-2 p-2 bg-muted rounded-md font-code text-xs overflow-auto">
                        <code>{JSON.stringify(parseJsonSafe(puzzle.solution), null, 2)}</code>
                    </pre>
                </details>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
