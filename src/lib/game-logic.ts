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
    if (Math.random() > 0.95) return []; // ~5% chance for no event

    const newEvents: GameEvent[] = [];
    const eventCount = Math.random() > 0.8 ? 2 : 1;

    for (let i = 0; i < eventCount; i++) {
        const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        const value = type === 'Attack' ? Math.floor(Math.random() * 10 * wave) + (5 * wave) : Math.floor(Math.random() * 15) + 5;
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

    // 3. Reset Action Points for next planning phase
    tempStats.actionPoints = tempStats.maxActionPoints;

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
    const newFronts = tempFronts.map(front => {
        const newTimeline = Array.from({ length: TIMELINE_LENGTH }, (_, i) => {
            const turnNumber = (nextWave - 1) * TIMELINE_LENGTH + i + 1;
            return {
                turnNumber,
                // Only add new events to the first front for now
                events: front.id === 'front-1' ? generateNewEvents(turnNumber, nextWave) : [],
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
