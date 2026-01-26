import { PageShell } from "@/components/PageShell";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export function Gameplay() {
    return (
        <PageShell
            title="Gameplay"
            description="A clear, player-first look at how a GuessTheSong match feels from start to finish."
        >
            <div className="grid gap-4 lg:grid-cols-2">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Match flow</CardTitle>
                        <CardDescription>
                            What every player experiences from lobby to final scoreboard.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm leading-relaxed">
                        <p>
                            Join or create a room from Home. Each room sets how many rounds you play,
                            how long each round lasts (usually 60s), and which music category you
                            want to hear.
                        </p>
                        <p>
                            In the lobby you can chat while you wait. When anyone taps
                            <span className="font-semibold"> Start Game</span>, the match begins with
                            everyone currently in the lobby. Late arrivals can still hop in and keep
                            playing.
                        </p>
                        <p>
                            The game flows through the chosen number of rounds with songs picked at
                            random from the selected category. If no suitable song is available, a
                            short system message explains why the start is blocked.
                        </p>
                        <p>
                            After the last track you see final standings, and your profile/leaderboard
                            stats reflect how you performed in that room.
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Round mechanics</CardTitle>
                        <CardDescription>
                            How timing, hints, and scoring are calculated each round.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm leading-relaxed">
                        <p>
                            When a round starts, the song begins for everyone and the timer runs for
                            the full round length. Join late? You still get dropped straight into the
                            current track.
                        </p>
                        <p>
                            A title hint sits on top and keeps revealing letters over time—starting
                            almost blank and ending about half revealed. The progress bar and hints
                            move together, so you always feel the pressure.
                        </p>
                        <p>
                            Scoring rewards speed: points equal how many players have not finished
                            yet when you submit the right title. After a correct guess you switch to
                            <span className="font-semibold"> Finished</span> for that round and can just
                            enjoy the music.
                        </p>
                        <p>
                            Between rounds a quick leaderboard pops up for three seconds to show who
                            is ahead before the next song rolls in.
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Input & social layer</CardTitle>
                        <CardDescription>
                            Chat drives guesses and reactions during lobby and gameplay.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm leading-relaxed">
                        <p>
                            One chat box powers both lobby talk and in-round guessing. Every message
                            during gameplay counts as a guess—spell the title right to score. Emoji
                            shortcuts sit above the input, and quick reaction buttons briefly hover
                            over player avatars.
                        </p>
                        <p>
                            Skip and Stop buttons live on the left rail for host-style control;
                            they&apos;re visible but currently don&apos;t interrupt the round flow.
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Music delivery & fairness</CardTitle>
                        <CardDescription>
                            How songs are chosen, streamed, and kept fair between runs.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm leading-relaxed">
                        <p>
                            Songs are drawn randomly from the room&apos;s selected category, so every run
                            stays fresh. Restarting a match refreshes the pool so tracks can appear
                            again without repeats blocking play.
                        </p>
                        <p>
                            Audio streams directly from the game server and loops locally to stay
                            perfectly in step with the timer, hint reveals, and the shared progress
                            bar you see on screen.
                        </p>
                        <p>
                            When the session ends, the final scoreboard reflects your points and feeds
                            into your visible stats for that room.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </PageShell>
    );
}
