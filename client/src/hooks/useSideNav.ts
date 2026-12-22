import { useState } from "react";
import { LocalStorage } from "../utils/utils_storage";
import { useMediaQuery } from "./useMediaQuery";

const COLLAPSED_KEY = "SIDE_NAV_COLLAPSED";
const CLOSED_SECTIONS_KEY = "SIDE_NAV_CLOSED_SECTIONS";
const DESKTOP_QUERY = "(min-width: 1280px)"; // matches $bp-LG

const storage = new LocalStorage();

/**
 * State for the large-screen sidebar
 * - Desktop: starts expanded & remembers the user's choice
 * - Tablet/small laptop: starts collapsed (icons only) on every load
 * - Closed sections are remembered on all sizes
 */
const useSideNav = () => {
	const isDesktop = useMediaQuery(DESKTOP_QUERY);
	const [desktopCollapsed, setDesktopCollapsed] = useState<boolean>(
		() => storage.get<boolean>(COLLAPSED_KEY) ?? false,
	);
	const [tabletCollapsed, setTabletCollapsed] = useState<boolean>(true);
	const [closedSections, setClosedSections] = useState<string[]>(
		() => storage.get<string[]>(CLOSED_SECTIONS_KEY) ?? [],
	);

	const isCollapsed = isDesktop ? desktopCollapsed : tabletCollapsed;

	const toggleCollapsed = () => {
		if (isDesktop) {
			setDesktopCollapsed(!isCollapsed);
			storage.set(COLLAPSED_KEY, !isCollapsed);
		} else {
			setTabletCollapsed(!isCollapsed);
		}
	};

	const toggleSection = (section: string) => {
		const newClosed = closedSections.includes(section)
			? closedSections.filter((name) => name !== section)
			: [...closedSections, section];
		setClosedSections(newClosed);
		storage.set(CLOSED_SECTIONS_KEY, newClosed);
	};

	return { isCollapsed, toggleCollapsed, closedSections, toggleSection };
};

export { useSideNav };
