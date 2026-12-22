import { useState } from "react";
import { Link } from "react-router";
import {
	addDays,
	addMonths,
	eachDayOfInterval,
	endOfMonth,
	format,
	getDay,
	isSameDay,
	isSameMonth,
	isToday,
	isTomorrow,
	startOfMonth,
	subMonths,
} from "date-fns";
import sprite from "../../assets/icons/calendar.svg";
import styles from "../../css/workouts/WorkoutsSchedule.module.scss";
import { ScheduledWorkout } from "../../features/workouts/types";
import { useScheduledWorkouts } from "../../hooks/useScheduledWorkouts";
import { getActivityStyles } from "../../utils/utils_activity";
import { formatDate } from "../../utils/utils_dates";
import { getWorkoutTimes } from "../../utils/utils_workouts";

const WEEK_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const getCountDesc = (count: number) => {
	return `${count} ${count === 1 ? "workout" : "workouts"}`;
};

const getDayTitle = (day: Date) => {
	const date = format(day, "MMM d");
	if (isToday(day)) return `Today, ${date}`;
	if (isTomorrow(day)) return `Tomorrow, ${date}`;
	return `${format(day, "EEEE")}, ${date}`;
};

type MonthButtonProps = {
	label: string;
	icon: string;
	onClick: () => void;
};
const MonthButton = ({ label, icon, onClick }: MonthButtonProps) => {
	return (
		<button
			type="button"
			onClick={onClick}
			className={styles.MonthButton}
			aria-label={label}
		>
			<svg className={styles.MonthButton_icon} aria-hidden="true">
				<use xlinkHref={`${sprite}#icon-${icon}`}></use>
			</svg>
		</button>
	);
};

type MonthDayProps = {
	day: Date;
	workouts: ScheduledWorkout[];
	isSelected: boolean;
	onSelect: () => void;
};
const MonthDay = ({ day, workouts, isSelected, onSelect }: MonthDayProps) => {
	const types = [...new Set(workouts.map((workout) => workout.activityType))];
	// Lines the 1st up with its weekday
	const css = day.getDate() === 1 ? { gridColumnStart: getDay(day) + 1 } : {};
	const count = getCountDesc(workouts.length);
	return (
		<button
			type="button"
			style={css}
			onClick={onSelect}
			className={styles.MonthDay}
			aria-pressed={isSelected}
			aria-current={isToday(day) ? "date" : undefined}
			aria-label={`${format(day, "EEEE, MMMM d")}: ${count}`}
		>
			<span>{day.getDate()}</span>
			<span className={styles.MonthDay_dots}>
				{types.map((type) => (
					<i key={type} style={{ background: getActivityStyles(type).color }} />
				))}
			</span>
		</button>
	);
};

const DayWorkout = ({ workout }: { workout: ScheduledWorkout }) => {
	const { workoutID, workoutName, activityType, duration } = workout;
	const { color } = getActivityStyles(activityType);
	const mins = Math.round(duration);
	const details = [getWorkoutTimes(workout), mins ? `${mins}min.` : "Open"];
	return (
		<li>
			<Link
				to={`/workouts/details/${workoutID}?type=${activityType}`}
				className={styles.DayWorkout}
				style={{ borderLeftColor: color }}
			>
				<div className={styles.DayWorkout_name}>{workoutName}</div>
				<div className={styles.DayWorkout_about}>
					{details.filter(Boolean).join(" · ")}
				</div>
			</Link>
		</li>
	);
};

type DayProps = {
	day: Date;
	isLoading: boolean;
	workouts: ScheduledWorkout[];
};
const DaySchedule = ({ day, isLoading, workouts }: DayProps) => {
	return (
		<section className={styles.DaySchedule} aria-live="polite">
			<div className={styles.DaySchedule_header}>
				<h3>{getDayTitle(day)}</h3>
				{!isLoading && <span>{getCountDesc(workouts.length)}</span>}
			</div>
			{isLoading && <p>Loading schedule...</p>}
			{!isLoading && !workouts.length && <p>Nothing scheduled</p>}
			<ul>
				{workouts.map((workout, idx) => (
					<DayWorkout key={`${workout.workoutID}-${idx}`} workout={workout} />
				))}
			</ul>
		</section>
	);
};

// Month calendar & the selected day's workouts, for large screens.
// Phones use the 'ScheduledWorkoutsCalendar' modal instead.
const WorkoutsSchedule = () => {
	// Starts on tomorrow, since today's workouts are already on the page
	const [selected, setSelected] = useState<Date>(() => addDays(new Date(), 1));
	const month = startOfMonth(selected);
	const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });

	const { data, isLoading } = useScheduledWorkouts({
		startDate: formatDate(month, "db"),
		// Goes 1 day over so the last day is always included
		endDate: formatDate(addDays(endOfMonth(month), 1), "db"),
	});
	const getWorkouts = (day: Date): ScheduledWorkout[] => {
		return data.grouped[formatDate(day, "db") as keyof object] ?? [];
	};

	const changeMonth = (newMonth: Date) => {
		const today = new Date();
		setSelected(isSameMonth(newMonth, today) ? today : startOfMonth(newMonth));
	};

	return (
		<>
			<section className={styles.Month} aria-label="Workout schedule">
				<div className={styles.Month_header}>
					<MonthButton
						label="Previous month"
						icon="keyboard_arrow_left"
						onClick={() => changeMonth(subMonths(month, 1))}
					/>
					<h3>{format(month, "MMMM yyyy")}</h3>
					<MonthButton
						label="Next month"
						icon="keyboard_arrow_right"
						onClick={() => changeMonth(addMonths(month, 1))}
					/>
				</div>
				<div className={styles.Month_days}>
					{WEEK_DAYS.map((weekDay) => (
						<div key={weekDay} className={styles.Month_days_name}>
							{weekDay}
						</div>
					))}
					{days.map((day) => (
						<MonthDay
							key={day.getTime()}
							day={day}
							workouts={getWorkouts(day)}
							isSelected={isSameDay(day, selected)}
							onSelect={() => setSelected(day)}
						/>
					))}
				</div>
			</section>
			<DaySchedule
				day={selected}
				isLoading={isLoading}
				workouts={getWorkouts(selected)}
			/>
		</>
	);
};

export default WorkoutsSchedule;
