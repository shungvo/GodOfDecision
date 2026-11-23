"use client";

import Link from "next/link";

import { OrbGlyph, TarotIcon } from "@/components/navigation/tab-icons";
import { useNavStore } from "@/stores/nav.store";

/** Height of the row; DailyCard keeps this much room free under it. */
export const HUB_HEIGHT = 60;

/** Air between the card's hint and the row. */
export const HUB_GAP = 12;

/**
 * The two pillars, as doors under the daily card.
 *
 * Home is the hub now that there is no tab bar: from here you go to
 * Tarot or to the oracle, and everywhere else Lumi floats in the
 * corner to bring you back or across.
 *
 * Capsules, not cards: the round icon is the capsule's left end and
 * the name sits beside it, so each door is exactly as big as what it
 * says. Tarot is glass, calm and reflective; the oracle is violet and
 * a shade brighter — the quick answer is the louder door.
 */
export function HomeHub() {
    const start = useNavStore((state) => state.start);

    return (
        <div
            className="flex items-center justify-center gap-3"
            style={{ height: HUB_HEIGHT, marginTop: HUB_GAP }}
        >
            <Link
                href="/tarot"
                onClick={() => start("/tarot")}
                className="glass flex h-full min-w-0 flex-1 items-center gap-3 rounded-full p-1.5 pr-5 transition active:scale-[0.96]"
            >
                <span className="tab-moon flex aspect-square h-full shrink-0 items-center justify-center rounded-full">
                    <TarotIcon active className="h-6 w-6" />
                </span>

                <span className="min-w-0 leading-tight">
                    <span className="block text-[15px] font-bold text-white">
                        Tarot
                    </span>
                    <span className="block truncate text-[12px] text-white/60">
                        Suy ngẫm
                    </span>
                </span>
            </Link>

            <Link
                href="/oracle"
                onClick={() => start("/oracle")}
                className="hub-oracle flex h-full min-w-0 flex-1 items-center gap-3 rounded-full p-1.5 pr-5 transition active:scale-[0.96]"
            >
                <span className="tab-orb flex aspect-square h-full shrink-0 items-center justify-center rounded-full">
                    <OrbGlyph className="h-6 w-6" />
                </span>

                <span className="min-w-0 leading-tight">
                    <span className="block text-[15px] font-bold text-white">
                        Vị thần
                    </span>
                    <span className="block truncate text-[12px] text-white/70">
                        Hỏi nhanh
                    </span>
                </span>
            </Link>
        </div>
    );
}
