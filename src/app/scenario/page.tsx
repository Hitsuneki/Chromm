import Header from "@/components/header";
import { ScenarioGenerator } from "@/components/game/ScenarioGenerator";

export default function ScenarioPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1 p-4 md:p-6">
                <div className="container mx-auto">
                    <ScenarioGenerator />
                </div>
            </main>
        </div>
    );
}
