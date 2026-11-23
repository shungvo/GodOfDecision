import { create } from "zustand";

/** Just what `back` needs from Next's router. */
interface BackRouter {
    back: () => void;
    push: (href: string) => void;
}

interface NavState {
    /**
     * Route the user asked for and has not arrived at yet.
     *
     * Shared rather than local because two things in the layout need
     * it and they are siblings: the navigator, which raises it on the
     * tap, and the overlay that covers the outgoing screen.
     */
    pending: string | null;

    /**
     * The in-app trail of screens, oldest first.
     *
     * The browser's own history length cannot answer "is there an
     * in-app screen behind this one": it counts pages from before the
     * app was opened too. Two or more entries here means
     * `router.back()` stays inside the app.
     */
    trail: string[];

    start: (href: string) => void;
    settle: () => void;

    /**
     * Called once per route change, by the navigator. Arriving at the
     * screen just behind the current one is read as a step back.
     */
    arrive: (pathname: string) => void;

    /** Back if there is somewhere in the app to go back to, else Home. */
    back: (router: BackRouter) => void;
}

/**
 * In-flight navigation.
 *
 * Deliberately not persisted, and deliberately not derived from
 * `usePathname`: the whole point is to know where the user is going
 * before the router agrees.
 */
export const useNavStore = create<NavState>((set, get) => ({
    pending: null,
    trail: [],

    start(href) {
        set({ pending: href });
    },

    settle() {
        set({ pending: null });
    },

    arrive(pathname) {
        set(({ trail }) => {
            if (trail.at(-1) === pathname) return { trail };
            if (trail.at(-2) === pathname) return { trail: trail.slice(0, -1) };
            return { trail: [...trail, pathname] };
        });
    },

    back(router) {
        if (get().trail.length > 1) {
            router.back();
        } else {
            set({ pending: "/" });
            router.push("/");
        }
    },
}));
