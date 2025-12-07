import { GameState, GameEvent, EventType, Turn, PlayerStats, PlacedOrder } from './types';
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

export function generateNewEvents(startTurn: number): GameEvent[] {
  const newEvents: GameEvent[] = [];
  const eventCount = Math.random() > 0.7 ? 2 : 1;

  for (let i = 0; i < eventCount; i++) {
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const value = type === 'Attack' ? Math.floor(Math.random() * 20) + 10 : Math.floor(Math.random() * 15) + 5;
    newEvents.push({
      id: `event-${startTurn + i}-${Math.random()}`,
      type,
      value,
      description: eventDescriptions[type](value),
      turn: startTurn,
    });
  }
  return newEvents;
}


// --- Turn Resolution Logic ---

function applyOrderEffects(turn: Turn, tempStats: PlayerStats, tempTimeline: Turn[]): string[] {
    const messages: string[] = [];
    if (!turn.placedOrder) return messages;

    const { orderId } = turn.placedOrder;
    const attackEvent = turn.events.find(e => e.type === 'Attack');

    switch (orderId) {
        case 'Defend':
            if (attackEvent) {
                messages.push(`Defense order active. Bracing for impact.`);
            }
            break;
        case 'Harvest':
            const supplyEvent = turn.events.find(e => e.type === 'Supply');
            if (supplyEvent) {
                tempStats.supplies += supplyEvent.value;
                messages.push(`Harvest successful. Gained ${supplyEvent.value} supplies.`);
                turn.events = turn.events.filter(e => e.id !== supplyEvent.id);
            } else {
                 messages.push(`Harvest order found no supplies this turn.`);
            }
            break;
        case 'Delay':
            if(turn.events.length > 0) {
                const eventToDelay = turn.events[0];
                const nextTurnIndex = tempTimeline.findIndex(t => t.turnNumber === turn.turnNumber + 1);
                if (nextTurnIndex !== -1) {
                    tempTimeline[nextTurnIndex].events.push({ ...eventToDelay, turn: turn.turnNumber + 1 });
                    turn.events.shift();
                    messages.push(`Delayed ${eventToDelay.type} event to turn ${turn.turnNumber + 1}.`);
                } else {
                    messages.push(`Delay failed. No next turn available.`);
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
                messages.push(defendActive ? `Attack partially blocked! Took ${damage} damage.` : `Attacked! Took ${damage} damage.`);
                if (tempStats.hp <= 0) {
                    tempStats.hp = 0;
                    messages.push(`Base HP critical! Imminent failure!`);
                }
                break;
            case 'Supply':
                messages.push(`Unclaimed supply convoy passed by.`); // Happens if not harvested
                break;
        }
    }
    return messages;
}


export function resolveTurn(state: GameState): GameState {
    const { timeline, playerStats, currentTurn } = state;

    const turnToResolve = timeline.find(t => t.turnNumber === currentTurn);
    if (!turnToResolve) return state;

    let tempStats = { ...playerStats };
    let tempTimeline = JSON.parse(JSON.stringify(timeline));
    let turnMessages: string[] = [];

    const currentTurnInTimeline = tempTimeline.find((t: Turn) => t.turnNumber === currentTurn);

    // 1. Apply Order Effects
    const orderMessages = applyOrderEffects(currentTurnInTimeline, tempStats, tempTimeline);
    turnMessages.push(...orderMessages);
    
    // 2. Apply Event Effects
    const eventMessages = applyEventEffects(currentTurnInTimeline, tempStats);
    turnMessages.push(...eventMessages);

    // 3. Reset Action Points for next planning phase
    tempStats.actionPoints = tempStats.maxActionPoints;

    // 4. Check for game over
    if (tempStats.hp <= 0) {
        return {
            ...state,
            playerStats: tempStats,
            timeline: tempTimeline,
            gameOver: true,
            gameMessage: `Mission failed on turn ${currentTurn}. Your command has fallen.`,
        };
    }

    // 5. Shift timeline and add new turn
    const newTimeline = tempTimeline.slice(1);
    const lastTurnNumber = newTimeline.length > 0 ? newTimeline[newTimeline.length - 1].turnNumber : currentTurn;
    
    const newTurn: Turn = {
        turnNumber: lastTurnNumber + 1,
        events: generateNewEvents(lastTurnNumber + 1),
        placedOrder: null,
    };
    newTimeline.push(newTurn);
    
    return {
        ...state,
        timeline: newTimeline,
        playerStats: tempStats,
        currentTurn: state.currentTurn + 1,
        gameMessage: turnMessages.length > 0 ? turnMessages.join(' ') : `Turn ${currentTurn} resolved.`,
    };
}
