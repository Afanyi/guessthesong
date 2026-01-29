import type { ReactNode } from "react";

export function PageShell({
    title,
    description,
    actions,
    children,
}: {
    title?: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="space-y-4">
            {(title || description || actions) && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        {title && <h1 className="text-2xl font-semibold leading-tight">{title}</h1>}
                        {description && (
                            <p className="text-sm text-muted-foreground">{description}</p>
                        )}
                    </div>
                    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                </div>
            )}

            {children}
        </section>
    );
}
