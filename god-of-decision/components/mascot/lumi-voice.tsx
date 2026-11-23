"use client";

import { useEffect } from "react";

import type { LumiMoment } from "@/lib/lumi-lines";
import { useLumiStore } from "@/stores/lumi.store";
import type { Lang } from "@/types/tarot";

interface LumiVoiceProps {
    moment: LumiMoment;
    seed?: string | number;
    lang?: Lang;
}

/**
 * Tells the floating Lumi what this screen is about.
 *
 * Renders nothing. While mounted, Lumi in the corner speaks this
 * moment's line; when the screen goes, so does the line.
 */
export function LumiVoice({ moment, seed, lang }: LumiVoiceProps) {
    const setSay = useLumiStore((state) => state.setSay);

    useEffect(() => {
        setSay({ moment, seed, lang });
    }, [moment, seed, lang, setSay]);

    useEffect(() => () => setSay(null), [setSay]);

    return null;
}
