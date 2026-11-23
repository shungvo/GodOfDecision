import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { LumiVoice } from "@/components/mascot/lumi-voice";
import type { LumiMoment } from "@/lib/lumi-lines";
import { cn } from "@/lib/utils";

interface ScreenProps {
    children: ReactNode;

    title?: string;
    subtitle?: string;

    className?: string;

    /**
     * The moment Lumi talks about on this screen. Lumi says it from
     * the corner, where it floats as the navigator.
     */
    lumi?: LumiMoment;
}

/**
 * Page shell.
 *
 * Reserves room at the bottom for Lumi, who floats in the corner as
 * the navigator, so the last of a page can scroll clear of it.
 */
export function Screen({
    children,
    title,
    subtitle,
    className,
    lumi,
}: ScreenProps) {
    return (
        <main
            className={cn(
                /*
                 * `isolate` is load bearing. Without it a -z-10
                 * backdrop escapes to the root stacking context
                 * and paints *under* the body gradient, which is
                 * opaque, so it disappears entirely.
                 */
                "relative isolate",
                "mx-auto min-h-dvh w-full max-w-lg",
                /*
                 * No top padding: the app bar is flush against the
                 * viewport, the way it is in Instagram and Facebook.
                 * It supplies the space that `pt-14` used to.
                 */
                "px-5",
                "pb-[calc(env(safe-area-inset-bottom)+96px)]",
                className,
            )}
        >
            <AppHeader />

            {(title || subtitle) && (
                <header className="mb-7 flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                        {title && (
                            <h1 className="text-2xl font-extrabold tracking-tight text-white">
                                {title}
                            </h1>
                        )}

                        {subtitle && (
                            <p className="mt-1.5 text-sm leading-6 text-white/60">
                                {subtitle}
                            </p>
                        )}
                    </div>

                </header>
            )}

            {lumi && <LumiVoice moment={lumi} />}

            {children}
        </main>
    );
}
