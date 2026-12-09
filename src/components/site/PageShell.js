import clsx from "clsx";
import { Breadcrumbs } from "@/components/ui";

// Standard page frame below the fixed header: background, top offset, centred 7xl column and optional breadcrumbs.
export default function PageShell({ breadcrumbs, breadcrumbVariant, className, children }) {
    return (
        <main className={clsx("min-h-[calc(100dvh-120px)] bg-[#0B0F19] pb-20 pt-24 sm:pt-28", className)}>
            <div className="mx-auto max-w-7xl space-y-4 px-4 sm:space-y-5 sm:px-6 lg:px-8">
                {breadcrumbs && <Breadcrumbs variant={breadcrumbVariant} items={breadcrumbs} />}
                {children}
            </div>
        </main>
    );
}
