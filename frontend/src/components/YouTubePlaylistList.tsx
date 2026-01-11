import {type YoutubePlaylistDto } from "@guessthesong/dto";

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
        <ul>
            {playlists.map((p) => (
                <li key={p.id}>
                    <label>
                        <input
                            type="checkbox"
                            checked={selected.includes(p.id)}
                            onChange={() => onToggle(p.id)}
                        />
                        {p.title} ({p.itemCount})
                    </label>
                </li>
            ))}
        </ul>
    );
}
