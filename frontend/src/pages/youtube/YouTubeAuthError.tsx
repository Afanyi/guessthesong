import { Link, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { routes } from "@/utils/routes";

export default function YouTubeAuthError() {
    const [params] = useSearchParams();
    const message = params.get("message") ?? "Authentication failed.";

    return (
        <div className="max-w-3xl mx-auto p-6 space-y-4">
            <h2 className="text-2xl font-bold">YouTube connection failed</h2>
            <p className="text-red-500">{message}</p>
            <Link to={`${routes.youtube}/import`}>
                <Button variant="secondary">Back to YouTube Import</Button>
            </Link>
        </div>
    );
}
