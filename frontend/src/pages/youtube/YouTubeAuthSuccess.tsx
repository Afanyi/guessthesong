import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { routes } from "@/utils/routes";

export default function YouTubeAuthSuccess() {
    return (
        <div className="max-w-3xl mx-auto p-6 space-y-4">
            <h2 className="text-2xl font-bold">YouTube connected</h2>
            <p>Authentication succeeded. You can now load playlists and import them.</p>
            <Link to={`${routes.youtube}/import`}>
                <Button>Go to YouTube Import</Button>
            </Link>
        </div>
    );
}
