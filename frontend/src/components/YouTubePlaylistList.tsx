import { type YoutubePlaylistDto } from "@guessthesong/dto";

type Props = {
    playlists: YoutubePlaylistDto[];
    selected: string[];
    onToggle: (id: string) => void;
};

export function YouTubePlaylistList({
    playlists,
    selected,
    onToggle,
}: Props) {
    return (
        <div className="max-h-96 overflow-y-auto rounded-lg border border-border">
            <div className="divide-y divide-border">
                {playlists.map((p) => (
                    <label
                        key={p.id}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                        <input
                            type="checkbox"
                            checked={selected.includes(p.id)}
                            onChange={() => onToggle(p.id)}
                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary focus:ring-offset-0 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{p.title}</div>
                            <div className="text-xs text-muted-foreground">
                                {p.itemCount} {p.itemCount === 1 ? "song" : "songs"}
                            </div>
                        </div>
                    </label>
                ))}
            </div>
        </div>
    );
}
