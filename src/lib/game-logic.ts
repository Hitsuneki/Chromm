import { GameState, GameEvent, EventType, Turn, PlayerStats, PlacedOrder, Front, WaveReport } from './types';
import { TIMELINE_LENGTH } from './game-data';

// --- Event Generation ---

const eventTypes: EventType[] = ['Attack', 'Supply'];
const eventDescriptions: Record<EventType, (value: number) => string> = {
  Attack: (value) => `Hostile force detected. Estimated strength: ${value}.`,
  Supply: (value) => `Supply convoy inbound. Contains ${value} supplies.`,
  Fog: () => `Thick fog rolling in. Visibility reduced.`,
  Ambush: () => `Potential ambush detected. Proceed with caution.`,
  Chain: () => `Unstable temporal signature detected.`,
};

export function generateNewEvents(turnNumber: number, wave: number): GameEvent[] {
    if (Math.random() < 0.05 && wave > 2) return []; // ~5% chance for no event after wave 2

    const newEvents: GameEvent[] = [];
    // Increase chance of multiple events in later waves
    const eventCount = Math.random() < (0.2 + wave * 0.05) ? 2 : 1;

    for (let i = 0; i < eventCount; i++) {
        // Skew towards attacks in later waves. Start with a low chance and ramp up.
        // Wave 1: 20% chance of attack. Wave 5: 40%. Wave 10: 65%
        const attackChance = 0.15 + (wave * 0.05);
        const type = (Math.random() < attackChance) ? 'Attack' : 'Supply';
        
        let value;
        if (type === 'Attack') {
          // Softer scaling for attack values in early waves.
          const baseAttack = 5;
          const waveBonus = Math.floor(wave * 2.5);
          // No random factor for the first wave
          const randomFactor = wave > 1 ? Math.floor(Math.random() * 5 * (wave - 1)) : 0;
          value = baseAttack + waveBonus + randomFactor;
        } else {
           value = Math.floor(Math.random() * 15) + 5;
        }

        newEvents.push({
          id: `event-${turnNumber + i}-${Math.random()}`,
          type,
          value,
          description: eventDescriptions[type](value),
          turn: turnNumber,
        });
    }
    return newEvents;
}


// --- Wave Resolution Logic ---

function applyOrderEffects(turn: Turn, tempStats: PlayerStats, timeline: Turn[]): string[] {
    const messages: string[] = [];
    if (!turn.placedOrder) return messages;

    const { orderId } = turn.placedOrder;
    const attackEvent = turn.events.find(e => e.type === 'Attack');

    switch (orderId) {
        case 'Defend':
            if (attackEvent) {
                messages.push(`Turn ${turn.turnNumber}: Defense order active. Bracing for impact.`);
            }
            break;
        case 'Harvest':
            const supplyEvent = turn.events.find(e => e.type === 'Supply');
            if (supplyEvent) {
                tempStats.supplies += supplyEvent.value;
                messages.push(`Turn ${turn.turnNumber}: Harvest successful. Gained ${supplyEvent.value} supplies.`);
                turn.events = turn.events.filter(e => e.id !== supplyEvent.id);
            } else {
                 messages.push(`Turn ${turn.turnNumber}: Harvest order found no supplies.`);
            }
            break;
        case 'Delay':
            if(turn.events.length > 0) {
                const eventToDelay = turn.events[0];
                const nextTurnIndex = timeline.findIndex(t => t.turnNumber === turn.turnNumber + 1);
                if (nextTurnIndex !== -1) {
                    timeline[nextTurnIndex].events.push({ ...eventToDelay, turn: turn.turnNumber + 1 });
                    turn.events.shift();
                    messages.push(`Turn ${turn.turnNumber}: Delayed ${eventToDelay.type} event to turn ${turn.turnNumber + 1}.`);
                } else {
                    messages.push(`Turn ${turn.turnNumber}: Delay failed. End of the line.`);
                }
            }
            break;
    }
    return messages;
}


function applyEventEffects(turn: Turn, tempStats: PlayerStats): string[] {
    const messages: string[] = [];
    const defendActive = turn.placedOrder?.orderId === 'Defend';

    for (const event of turn.events) {
        switch (event.type) {
            case 'Attack':
                const damage = defendActive ? Math.max(0, event.value - 20) : event.value; // Defend blocks 20 damage
                tempStats.hp -= damage;
                messages.push(defendActive ? `Turn ${turn.turnNumber}: Attack partially blocked! Took ${damage} damage.` : `Turn ${turn.turnNumber}: Attacked! Took ${damage} damage.`);
                if (tempStats.hp <= 0) {
                    tempStats.hp = 0;
                    messages.push(`Base HP critical! Imminent failure!`);
                }
                break;
            case 'Supply':
                messages.push(`Turn ${turn.turnNumber}: Unclaimed supply convoy passed by.`); // Happens if not harvested
                break;
        }
    }
    return messages;
}


export function resolveWave(state: GameState): GameState {
    const { fronts, playerStats, currentWave } = state;

    let tempStats = { ...playerStats };
    let tempFronts: Front[] = JSON.parse(JSON.stringify(fronts));
    let waveMessages: string[] = [];

    // Create a mutable map of timelines for easy cross-front effects (like Delay)
    const timelineMap = new Map<string, Turn[]>(tempFronts.map(f => [f.id, f.timeline]));

    // Loop through each of the 7 turns in the wave
    for (let i = 0; i < TIMELINE_LENGTH; i++) {
        // Stop processing if game over condition is met mid-wave
        if (tempStats.hp <= 0) break;
        
        // Process each front for the current turn index
        tempFronts.forEach(front => {
            const turnToResolve = front.timeline[i];
            if (!turnToResolve) return;

            const frontTimeline = timelineMap.get(front.id)!;

            // 1. Apply Order Effects for this front's turn
            const orderMessages = applyOrderEffects(turnToResolve, tempStats, frontTimeline);
            if(orderMessages.length > 0) waveMessages.push(`[${front.name}] ${orderMessages.join(' ')}`);
            
            // 2. Apply Event Effects for this front's turn
            const eventMessages = applyEventEffects(turnToResolve, tempStats);
            if(eventMessages.length > 0) waveMessages.push(`[${front.name}] ${eventMessages.join(' ')}`);
        });
    }

    const waveReport: WaveReport = {
        wave: currentWave,
        messages: waveMessages.length > 0 ? waveMessages : ["No significant events this wave."],
    };

    // 4. Check for game over
    if (tempStats.hp <= 0) {
        return {
            ...state,
            playerStats: tempStats,
            fronts: tempFronts,
            gameOver: true,
            gameMessage: `Mission failed on wave ${currentWave}. Your command has fallen.`,
            lastWaveReport: waveReport,
        };
    }

    // 5. Generate the next wave's timeline
    const nextWave = currentWave + 1;
    tempStats.supplies += 10; // Base supply gain per wave
    waveReport.messages.unshift(`Gained 10 base supplies for surviving the wave.`);

    const newFronts = tempFronts.map(front => {
        const newTimeline = Array.from({ length: TIMELINE_LENGTH }, (_, i) => {
            const turnNumber = i + 1; // turn numbers are 1-7 for each wave
            return {
                turnNumber,
                events: generateNewEvents(turnNumber, nextWave),
                placedOrder: null,
            };
        });
        return { ...front, timeline: newTimeline };
    });
    
    return {
        ...state,
        fronts: newFronts,
        playerStats: tempStats,
        currentWave: nextWave,
        gameMessage: `Wave ${currentWave} resolved. Prepare for Wave ${nextWave}.`,
        lastWaveReport: waveReport,
    };
}
