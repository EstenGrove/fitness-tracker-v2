import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router";
import sprite from "../../assets/icons/main.svg";
import calendarSprite from "../../assets/icons/calendar.svg";
import chatSprite from "../../assets/icons/chat.svg";
import dashboardSprite from "../../assets/icons/dashboard.svg";
import habitsSprite from "../../assets/icons/habits.svg";
import styles from "../../css/layout/SideNav.module.scss";
import { CurrentUser } from "../../features/user/types";
import { useOutsideClick } from "../../hooks/useOutsideClick";
import { getTheme, setTheme } from "../../utils/utils_theme";
import { VERSION_INFO } from "../../utils/utils_version";
import UserBadge from "../user/UserBadge";

interface NavItem {
	label: string;
	icon: string;
	to?: string; // no route: opens the weekly recap
}
interface NavSection {
	title: string;
	items: NavItem[];
}

const SECTIONS: NavSection[] = [
	{
		title: "Overview",
		items: [
			{ label: "Dashboard", to: "/", icon: `${sprite}#icon-dashboard-layout` },
			{
				label: "Trends",
				to: "/trends",
				icon: `${sprite}#icon-positive-dynamic`,
			},
			{ label: "Weekly recap", icon: `${sprite}#icon-delivery-time` },
		],
	},
	{
		title: "Track",
		items: [
			{
				label: "Workouts",
				to: "/workouts",
				icon: `${sprite}#icon-weightlift-2`,
			},
			{ label: "Habits", to: "/habits", icon: `${sprite}#icon-checklist` },
			{ label: "Medications", to: "/meds", icon: `${sprite}#icon-pill` },
			{
				label: "History",
				to: "/history",
				icon: `${sprite}#icon-property-time`,
			},
		],
	},
	{
		title: "Progress",
		items: [
			{ label: "Goals", to: "/goals", icon: `${sprite}#icon-goal` },
			{
				label: "Awards & Streaks",
				to: "/awards",
				icon: `${habitsSprite}#icon-trophy`,
			},
		],
	},
	{
		title: "Tools",
		items: [
			{ label: "AI Chat", to: "/ai", icon: `${chatSprite}#icon-auto_awesome` },
			{ label: "Settings", to: "/settings", icon: `${sprite}#icon-settings` },
		],
	},
];

const NavIcon = ({ icon }: { icon: string }) => {
	return (
		<svg className={styles.Item_icon} aria-hidden="true">
			<use xlinkHref={icon}></use>
		</svg>
	);
};

type ItemProps = {
	item: NavItem;
	onOpenRecap: () => void;
};

const Item = ({ item, onOpenRecap }: ItemProps) => {
	const { label, icon, to } = item;
	const content = (
		<>
			<NavIcon icon={icon} />
			<span className={styles.Item_label}>{label}</span>
		</>
	);

	if (!to) {
		return (
			<button
				type="button"
				className={styles.Item}
				onClick={onOpenRecap}
				aria-label={label}
				title={label}
			>
				{content}
			</button>
		);
	}
	// NavLink sets aria-current="page" on the active link, which the styles key off of
	return (
		<NavLink
			to={to}
			className={styles.Item}
			aria-label={label}
			title={label}
			viewTransition
		>
			{content}
		</NavLink>
	);
};

type SectionProps = {
	section: NavSection;
	isOpen: boolean;
	onToggle: () => void;
	onOpenRecap: () => void;
};

const Section = ({ section, isOpen, onToggle, onOpenRecap }: SectionProps) => {
	const listID = `side-nav-${section.title.toLowerCase()}`;
	return (
		<div className={styles.Section} data-open={isOpen}>
			<button
				type="button"
				className={styles.Section_heading}
				onClick={onToggle}
				aria-expanded={isOpen}
				aria-controls={listID}
			>
				<span>{section.title}</span>
				<svg className={styles.Section_heading_icon} aria-hidden="true">
					<use xlinkHref={`${dashboardSprite}#icon-expand_more`}></use>
				</svg>
			</button>
			<ul id={listID} className={styles.Section_list}>
				{section.items.map((item) => (
					<li key={item.label}>
						<Item item={item} onOpenRecap={onOpenRecap} />
					</li>
				))}
			</ul>
		</div>
	);
};

type AccountProps = {
	currentUser: CurrentUser;
	onLogout: () => void;
};

const Account = ({ currentUser, onLogout }: AccountProps) => {
	const accountRef = useRef<HTMLDivElement>(null);
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const closeMenu = () => setIsOpen(false);
	useOutsideClick(accountRef, closeMenu);

	const name = currentUser
		? `${currentUser.firstName} ${currentUser.lastName}`
		: "Account";
	const newTheme = getTheme() === "dark" ? "light" : "dark";

	const switchTheme = () => {
		setTheme(newTheme);
		closeMenu();
	};

	useEffect(() => {
		if (!isOpen) return;

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setIsOpen(false);
		};
		document.addEventListener("keydown", onKeyDown);

		return () => {
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [isOpen]);

	return (
		<div className={styles.Account} ref={accountRef}>
			{isOpen && (
				<div className={styles.Menu}>
					<button type="button" className={styles.Item} onClick={switchTheme}>
						<NavIcon icon={`${dashboardSprite}#icon-brightness_4`} />
						<span>{newTheme === "light" ? "Light theme" : "Dark theme"}</span>
					</button>
					<button type="button" className={styles.Item} onClick={onLogout}>
						<NavIcon icon={`${sprite}#icon-logout`} />
						<span>Log out</span>
					</button>
					<div className={styles.Menu_version}>{VERSION_INFO.full}</div>
				</div>
			)}
			<button
				type="button"
				className={styles.Account_button}
				onClick={() => setIsOpen(!isOpen)}
				aria-expanded={isOpen}
				aria-label={`${name}, account menu`}
				title={name}
			>
				<UserBadge
					currentUser={currentUser}
					size="XSM"
					style={{ color: "var(--text1)", flexShrink: 0 }}
				/>
				<span className={styles.Account_name}>{name}</span>
				<svg className={styles.Account_icon} aria-hidden="true">
					<use xlinkHref={`${calendarSprite}#icon-unfold_more`}></use>
				</svg>
			</button>
		</div>
	);
};

type Props = {
	currentUser: CurrentUser;
	isCollapsed: boolean;
	closedSections: string[];
	onToggleCollapsed: () => void;
	onToggleSection: (section: string) => void;
	onOpenRecap: () => void;
	onLogout: () => void;
};

// Sidebar for tablets & up. Hidden on phones, which use <TopNav/> & <Navbar/> (see SideNav.module.scss)
const SideNav = ({
	currentUser,
	isCollapsed,
	closedSections,
	onToggleCollapsed,
	onToggleSection,
	onOpenRecap,
	onLogout,
}: Props) => {
	const toggleLabel = isCollapsed ? "Expand sidebar" : "Collapse sidebar";

	return (
		<aside className={styles.SideNav} data-collapsed={isCollapsed}>
			<div className={styles.SideNav_top}>
				<img src="/LOGO.svg" alt="" className={styles.SideNav_top_logo} />
				<span className={styles.SideNav_top_name}>Fitness Tracker</span>
				<button
					type="button"
					className={styles.SideNav_top_toggle}
					onClick={onToggleCollapsed}
					aria-expanded={!isCollapsed}
					aria-label={toggleLabel}
					title={toggleLabel}
				>
					<svg className={styles.Item_icon} aria-hidden="true">
						<use xlinkHref={`${dashboardSprite}#icon-sidebar`}></use>
					</svg>
				</button>
			</div>
			<nav className={styles.SideNav_main} aria-label="Main">
				{SECTIONS.map((section) => (
					<Section
						key={section.title}
						section={section}
						isOpen={!closedSections.includes(section.title)}
						onToggle={() => onToggleSection(section.title)}
						onOpenRecap={onOpenRecap}
					/>
				))}
			</nav>
			<Account currentUser={currentUser} onLogout={onLogout} />
		</aside>
	);
};

export default SideNav;
