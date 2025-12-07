import Header from "@/components/header";
import { GameContainer } from "@/components/game/GameContainer";
import { GameProvider } from "@/contexts/GameContext";

export default function ScenarioPage() {
    return (
        <GameProvider>
            <GameContainer />
        </GameProvider>
    );
}
