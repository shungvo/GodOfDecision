"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { lumiLine } from "@/lib/lumi-lines";
import { useLumiStore } from "@/stores/lumi.store";

import { useNavStore } from "@/stores/nav.store";

import {
    HomeIcon,
    OracleIcon,
    ProfileIcon,
    TarotIcon,
    type TabIconProps,
} from "./tab-icons";

interface Destination {
    label: string;
    href: string;
    icon: React.ComponentType<TabIconProps>;
}

/**
 * Everywhere Lumi can take you.
 *
 * The screen you are on is left out when the menu opens, so the arc
 * only ever offers somewhere to go.
 */
const DESTINATIONS: Destination[] = [
    { label: "Trang chủ", href: "/", icon: HomeIcon },
    { label: "Tarot", href: "/tarot", icon: TarotIcon },
    { label: "Vị thần", href: "/oracle", icon: OracleIcon },
    { label: "Hồ sơ", href: "/profile", icon: ProfileIcon },
];

/**
 * Where Lumi does not come along.
 *
 * Home is the hub — its own cards lead everywhere, so a floating
 * button there would only repeat them. /login is a doorway with its
 * own way out.
 */
const HIDDEN_ON = ["/", "/login"];

/** Distance of each bubble from Lumi's centre. */
const RADIUS = 118;

/** Lumi's size, and how far it sits from the screen's edges. */
const SIZE = 60;
const INSET = 16;

/** Wait before a line, so it lands after the screen settles. */
const SPEAK_DELAY_MS = 600;

/** How long a line stays up. */
const SPEAK_MS = 4800;

/** Below this many pixels from the left edge, a drag counts as "back". */
const EDGE = 24;
const SWIPE_MIN = 72;

function matches(pathname: string, href: string) {
    return (
        pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
    );
}

/**
 * Lumi as the way around the app.
 *
 * Replaces the bottom tab bar. On every screen but Home, Lumi floats
 * in the lower right corner; a tap fans the other destinations out in
 * a quarter circle above and to the left of it — within a thumb's
 * reach, the way a radial menu in a game sits under the thumb.
 *
 * Also owns two things the tab bar used to imply:
 * - the trail of in-app screens, so the header's back button knows
 *   whether to step back or go Home (see `trail` in the nav store);
 * - the edge swipe back, in the installed app only — a browser tab
 *   already has its own, and two would fire together.
 */
export function LumiNav() {
    const pathname = usePathname();
    const router = useRouter();
    const reduced = useReducedMotion();

    /*
     * The screen the menu was opened on. Keyed to the path rather than
     * a plain flag, so any navigation — a pick, the back button, a
     * swipe — closes it without an effect having to.
     */
    const [openOn, setOpenOn] = useState<string | null>(null);
    const open = openOn === pathname;
    const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);

    const start = useNavStore((state) => state.start);
    const settle = useNavStore((state) => state.settle);
    const arrive = useNavStore((state) => state.arrive);
    const back = useNavStore((state) => state.back);

    /*
     * Lumi's line for this screen.
     *
     * Screens declare a moment with <LumiVoice>; Lumi says it once on
     * arrival and again whenever it changes, then goes quiet. Keyed by
     * the line itself, so the bubble only shows a line it was told to.
     */
    const say = useLumiStore((state) => state.say);
    const line = say
        ? lumiLine(say.moment, { lang: say.lang, seed: say.seed })
        : null;
    const [spoken, setSpoken] = useState<string | null>(null);
    const quiet = useRef<number | null>(null);

    useEffect(() => {
        if (!line) return;

        const speak = window.setTimeout(() => {
            setSpoken(line);

            if (quiet.current !== null) window.clearTimeout(quiet.current);
            quiet.current = window.setTimeout(() => setSpoken(null), SPEAK_MS);
        }, SPEAK_DELAY_MS);

        return () => window.clearTimeout(speak);
    }, [line]);

    useEffect(
        () => () => {
            if (quiet.current !== null) window.clearTimeout(quiet.current);
        },
        [],
    );

    const bubble = !open && spoken !== null && spoken === line ? spoken : null;

    // The route arrived: the URL is the truth again.
    useEffect(() => {
        settle();
        arrive(pathname);
    }, [pathname, settle, arrive]);

    // Escape closes, like any other menu.
    useEffect(() => {
        if (!open) return;

        function onKey(event: KeyboardEvent) {
            if (event.key === "Escape") setOpenOn(null);
        }

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    /*
     * Edge swipe back.
     *
     * Only when installed: Safari and Chrome tabs have their own
     * gesture, and both firing would go back two screens.
     */
    useEffect(() => {
        const standalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            (navigator as Navigator & { standalone?: boolean }).standalone;

        if (!standalone) return;

        let from: { x: number; y: number } | null = null;

        function onStart(event: TouchEvent) {
            const touch = event.touches[0];
            from =
                touch && touch.clientX <= EDGE
                    ? { x: touch.clientX, y: touch.clientY }
                    : null;
        }

        function onEnd(event: TouchEvent) {
            // Home is the root: there is nothing behind it to swipe to.
            if (!from || window.location.pathname === "/") return;

            const touch = event.changedTouches[0];
            const dx = touch.clientX - from.x;
            const dy = Math.abs(touch.clientY - from.y);
            from = null;

            if (dx >= SWIPE_MIN && dy < dx * 0.6) back(router);
        }

        window.addEventListener("touchstart", onStart, { passive: true });
        window.addEventListener("touchend", onEnd, { passive: true });

        return () => {
            window.removeEventListener("touchstart", onStart);
            window.removeEventListener("touchend", onEnd);
        };
    }, [back, router]);

    if (HIDDEN_ON.includes(pathname)) return null;

    const others = DESTINATIONS.filter((item) => !matches(pathname, item.href));

    /*
     * Spread over the quarter from straight left (180°) to straight
     * up (90°), evenly, whatever the count.
     */
    const placed = others.map((item, index) => {
        const t = others.length === 1 ? 0.5 : index / (others.length - 1);
        const angle = ((180 - 90 * t) * Math.PI) / 180;

        return {
            ...item,
            x: Math.cos(angle) * RADIUS,
            y: -Math.sin(angle) * RADIUS,
        };
    });

    return (
        <>
            {/* Scrim: dims the screen so the arc reads, and a tap on it
                closes the menu. Under the bubbles, over everything
                else. */}
            <AnimatePresence>
                {open && (
                    <motion.button
                        type="button"
                        aria-label="Đóng menu"
                        className="fixed inset-0 z-50 bg-primary-900/45 backdrop-blur-[3px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setOpen(false)}
                    />
                )}
            </AnimatePresence>

            <nav
                aria-label="Main navigation"
                className="fixed z-50"
                style={{
                    right: INSET,
                    bottom: `calc(env(safe-area-inset-bottom) + ${INSET}px)`,
                    width: SIZE,
                    height: SIZE,
                }}
            >
                {/* ==========================================
                    THE ARC
                =========================================== */}
                <AnimatePresence>
                    {open &&
                        placed.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <motion.div
                                    key={item.href}
                                    className="absolute left-1/2 top-1/2"
                                    initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                                    animate={{
                                        x: item.x,
                                        y: item.y,
                                        scale: 1,
                                        opacity: 1,
                                    }}
                                    exit={{
                                        x: 0,
                                        y: 0,
                                        scale: 0.3,
                                        opacity: 0,
                                        transition: { duration: 0.16 },
                                    }}
                                    transition={
                                        reduced
                                            ? { duration: 0.15 }
                                            : {
                                                  type: "spring",
                                                  stiffness: 520,
                                                  damping: 26,
                                                  delay: index * 0.04,
                                              }
                                    }
                                >
                                    <Link
                                        href={item.href}
                                        onClick={() => {
                                            start(item.href);
                                            setOpen(false);
                                        }}
                                        className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 outline-none [-webkit-tap-highlight-color:transparent]"
                                    >
                                        <span className="tab-moon flex h-[54px] w-[54px] items-center justify-center rounded-full transition-transform duration-150 group-active:scale-90 group-focus-visible:ring-2 group-focus-visible:ring-white">
                                            <Icon active className="h-7 w-7" />
                                        </span>

                                        <span className="whitespace-nowrap rounded-full bg-primary-900/70 px-2 py-0.5 text-[11px] font-bold text-white">
                                            {item.label}
                                        </span>
                                    </Link>
                                </motion.div>
                            );
                        })}
                </AnimatePresence>

                {/* ==========================================
                    SPEECH

                    Above Lumi, opening toward the middle of
                    the screen. Pointer-transparent so it never
                    eats a tap meant for the page.
                =========================================== */}
                <div
                    aria-live="polite"
                    className="pointer-events-none absolute bottom-full right-0 mb-3"
                >
                    <AnimatePresence mode="wait">
                        {bubble && (
                            <motion.p
                                key={bubble}
                                initial={{ opacity: 0, scale: 0.6, y: 8 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{
                                    type: "spring",
                                    stiffness: 420,
                                    damping: 24,
                                }}
                                style={{ transformOrigin: "90% 100%" }}
                                className="w-max max-w-[230px] rounded-[18px] rounded-br-[6px] bg-white px-3.5 py-2 text-[13px] font-semibold leading-5 text-primary-800 shadow-e3"
                            >
                                {bubble}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                {/* ==========================================
                    LUMI
                =========================================== */}
                <motion.button
                    type="button"
                    aria-label={open ? "Đóng menu" : "Mở menu điều hướng"}
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                    className="relative block h-full w-full rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-4 focus-visible:ring-white/60"
                    animate={
                        reduced
                            ? {}
                            : open
                              ? { y: 0, rotate: 0, scale: 1.08 }
                              : { y: [0, -4, 0], rotate: [-3, 3, -3], scale: 1 }
                    }
                    transition={
                        open
                            ? { type: "spring", stiffness: 420, damping: 20 }
                            : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
                    }
                    whileTap={{ scale: 0.9 }}
                >
                    <span
                        aria-hidden="true"
                        className="lumi-nav-halo absolute -inset-2 rounded-full"
                    />

                    <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-secondary-100 bg-[url(/images/mascot/lumi-face.webp)] bg-cover bg-center shadow-e3 ring-[3px] ring-white/90"
                    />

                    {/* Badge: says "there is a menu here", and turns
                        into a close mark while it is open. */}
                    <span
                        aria-hidden="true"
                        className="absolute -right-0.5 -top-0.5 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-magic-gold shadow-e2 ring-2 ring-white transition-transform duration-300"
                        style={{
                            transform: open ? "rotate(135deg)" : "rotate(0deg)",
                        }}
                    >
                        <svg viewBox="0 0 12 12" className="h-3 w-3">
                            <path
                                d="M6 1.5v9M1.5 6h9"
                                stroke="#3d2600"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </span>
                </motion.button>
            </nav>
        </>
    );
}
