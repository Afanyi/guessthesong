import { PageShell } from "@/components/PageShell";
import { Card, CardContent } from "@/components/ui/card";

export function Gameplay() {
    return (
        <PageShell
            title="Gameplay"
            description="Wie funktioniert GuessTheSong? Die wichtigsten Punkte auf einen Blick."
        >
            <Card className="shadow-sm">
                <CardContent className="space-y-4 leading-relaxed">
                    <p>
                        GuessTheSong ist ein kompetitives Multiplayer-Song-Quiz. Spiele solo oder
                        gegen andere, um herauszufinden, wer die meisten Songs errät.
                    </p>
                    <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                        <li>Themenrunden für verschiedene Jahrzehnte oder standardisierte Playlists.</li>
                        <li>Spiele mit oder ohne Account – Fortschritt wird mit Login gesichert.</li>
                        <li>Rundenbasiert: Musik anspielen, Timer läuft, Tipp abgeben.</li>
                        <li>Leaderboards & Achievements motivieren zum Wiederkommen.</li>
                    </ul>
                    <p>
                        Starte im Home-Tab, tritt einem Raum bei oder erstelle deinen eigenen und
                        lade Freunde ein.
                    </p>
                </CardContent>
            </Card>
        </PageShell>
    );
}
