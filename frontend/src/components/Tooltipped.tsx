import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export function Tooltipped({
    text,
    children,
}: {
    text: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {/* Without the div, the tooltip breaks. Don't ask me */}
                <div>{children}</div>
            </TooltipTrigger>
            {text !== "" && <TooltipContent className="whitespace-pre-wrap">{text}</TooltipContent>}
        </Tooltip>
    );
}
