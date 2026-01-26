import { PageShell } from "@/components/PageShell";
import { Card, CardContent } from "@/components/ui/card";

export function Gameplay() {
    return (
        <PageShell
            title="Gameplay"
            description="How does GuessTheSong work? The most important points at a glance."
        >
            <Card className="shadow-sm">
                <CardContent className="space-y-4 leading-relaxed">
                    <p>
                        GuessTheSong is a competitive multiplayer song quiz. Play solo or
                        against others to find out who can guess the most songs.
                    </p>
                    <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                        <li>Themed rounds for different decades or standardized playlists.</li>
                        <li>Play with or without an account – progress is saved with login.</li>
                        <li>Round-based: Play music, timer runs, submit your guess.</li>
                        <li>Leaderboards & Achievements motivate you to come back.</li>
                    </ul>
                    <p>
                        Start in the Home tab, join a room or create your own and
                        invite friends.
                    </p>
                </CardContent>
            </Card>
        </PageShell>
    );
}
