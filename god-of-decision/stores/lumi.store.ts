import { create } from "zustand";

import type { LumiMoment } from "@/lib/lumi-lines";
import type { Lang } from "@/types/tarot";

export interface LumiSay {
    moment: LumiMoment;
    seed?: string | number;
    lang?: Lang;
}

interface LumiState {
    /** What the current screen wants Lumi to talk about, if anything. */
    say: LumiSay | null;
    setSay: (say: LumiSay | null) => void;
}

/**
 * The line Lumi should say on this screen.
 *
 * Screens declare their moment with <LumiVoice>; the floating Lumi in
 * the corner (components/navigation/lumi-nav.tsx) is the one who says
 * it. One Lumi on screen, not one per header.
 */
export const useLumiStore = create<LumiState>((set) => ({
    say: null,
    setSay(say) {
        set({ say });
    },
}));
