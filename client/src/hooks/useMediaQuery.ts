import { useCallback, useSyncExternalStore } from "react";

/**
 * Tracks whether a CSS media query currently matches
 * - Prefer CSS (the 'large-screen' mixin) for styling; use this only when behavior differs by screen size
 * @param query - eg. "(min-width: 1280px)"
 */
const useMediaQuery = (query: string): boolean => {
	const subscribe = useCallback(
		(onChange: () => void) => {
			const media = window.matchMedia(query);
			media.addEventListener("change", onChange);
			return () => media.removeEventListener("change", onChange);
		},
		[query],
	);

	return useSyncExternalStore(
		subscribe,
		() => window.matchMedia(query).matches,
	);
};

export { useMediaQuery };
