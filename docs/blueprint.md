# **App Name**: Temporal Command

## Core Features:

- Timeline Display: Display a horizontal timeline of 6-10 turn cells, each containing 0-2 events.
- Order Palette: Provide a side panel with base/squad stats (HP, morale, supplies, intel) and a deck of reusable actions (Defend, Harvest, Delay, Scout, Redirect).
- Event Resolution: Resolve events in each turn cell: apply orders, apply events, update stats, and spawn follow-up events.
- Order Placement: Allow players to place or upgrade orders onto chosen time cells using action points and supplies.
- Endless Defense Mode: Implement a mode where players survive as many turns as possible, with event density gradually increasing.
- Scenario Puzzle Generation: Use AI to generate pre-authored timelines where players must find a specific order placement pattern to win. The LLM uses a custom tool to determine how a game will resolve.
- Event Prediction: Display the predicted outcomes of the campaign timeline for a limited number of time steps.

## Style Guidelines:

- Primary color: Deep navy blue (#2E3148) to evoke a sense of strategy and command.
- Background color: Light gray (#D4D7DD) to provide a clean, neutral backdrop.
- Accent color: Golden yellow (#FFC857) to highlight important events and orders.
- Body and headline font: 'Inter', a sans-serif font known for its readability, suitable for displaying stats and descriptions in both the headline and body text.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use minimalist, geometric icons to represent event types, orders, and stats.
- Subtle animations when events are resolved and stats are updated to provide visual feedback.