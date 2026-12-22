import { ReactNode } from "react";
import { format, isValid } from "date-fns";
import styles from "../../css/history/LogWorkoutSummary.module.scss";
import { Activity } from "../../features/shared/types";
import { Workout } from "../../features/workouts/types";
import { isWalkType } from "../../utils/utils_activity";
import { formatTime, parseAnyTime } from "../../utils/utils_dates";
import {
	LogWorkoutBody,
	LogWorkoutValues,
	prepareLogWorkout,
	WorkoutSet,
} from "../../utils/utils_workouts";
import TypeBadge from "../activity/TypeBadge";

type Props = {
	userID: string;
	values: LogWorkoutValues;
	workout?: Workout;
};

// Uses the same data that gets saved, so what's shown is what's logged.
// Returns null if the date or time was cleared or is only partly filled in.
const getLogDetails = (
	userID: string,
	values: LogWorkoutValues,
): LogWorkoutBody | null => {
	try {
		const log = prepareLogWorkout(userID, values);
		const dates = [values.workoutDate, log.startTime, log.endTime];
		return dates.every((date) => isValid(new Date(date))) ? log : null;
	} catch {
		return null;
	}
};

const getLength = (duration: number) => {
	const total = Math.round(Number(duration)) || 0;
	const hours = Math.floor(total / 60);
	const mins = total % 60;
	if (!hours) return `${mins} min.`;
	return mins ? `${hours} hr. ${mins} min.` : `${hours} hr.`;
};

const getPace = (pace: number) => {
	const secs = Math.round(pace * 60);
	return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} /mi`;
};

const getSetDesc = (set: WorkoutSet) => {
	const reps = `${set.reps || 0} ${Number(set.reps) === 1 ? "rep" : "reps"}`;
	if ("weight" in set) return `${reps} x ${set.weight || 0} lbs.`;
	return set.exercise ? `${reps}: ${set.exercise}` : reps;
};

type DetailProps = {
	label: string;
	children?: ReactNode; // shown as missing when empty
};
const Detail = ({ label, children }: DetailProps) => {
	return (
		<div className={styles.Detail}>
			<dt>{label}</dt>
			<dd data-missing={!children}>{children || "Not set"}</dd>
		</div>
	);
};

const LogWorkoutSummary = ({ userID, values, workout }: Props) => {
	const log = getLogDetails(userID, values);
	const type = values.activityType as Activity;
	const { duration, sets } = values;
	const miles = Number(values.miles) || 0;

	const start = log && formatTime(log.startTime, "long");
	const end = log && formatTime(log.endTime, "long");

	// The end time is always worked out from the workout mins, so flag it when a different one was entered
	const wasEndChanged = values.endTime !== values.startTime;
	const entered = parseAnyTime(values.endTime);
	const isEndReplaced =
		wasEndChanged &&
		entered instanceof Date &&
		formatTime(entered, "long") !== end;

	return (
		<div className={styles.LogWorkoutSummary}>
			<div className={styles.Workout}>
				{workout ? (
					<>
						<TypeBadge activityType={type} size="MD" />
						<div className={styles.Workout_about}>
							<div className={styles.Workout_about_name}>
								{workout.workoutName || "Unknown Workout"}
							</div>
							<div className={styles.Workout_about_type}>{type}</div>
						</div>
					</>
				) : (
					<div className={styles.Workout_missing}>
						No workout selected. Go back to the first step to pick one.
					</div>
				)}
			</div>

			<dl className={styles.Details}>
				<Detail label="Date">
					{log && format(values.workoutDate, "EEE, MMM d, yyyy")}
				</Detail>
				<Detail label="Length">
					{Number(duration) > 0 && getLength(duration)}
				</Detail>
				<Detail label="Time">{log && `${start} to ${end}`}</Detail>
				<Detail label="Effort">{values.effort}</Detail>
				{isWalkType(type) && (
					<>
						<Detail label="Distance">{miles > 0 && `${miles} mi`}</Detail>
						<Detail label="Steps">
							{miles > 0 && log?.steps?.toLocaleString()}
						</Detail>
						{!!log?.pace && <Detail label="Pace">{getPace(log.pace)}</Detail>}
					</>
				)}
			</dl>
			{log && isEndReplaced && (
				<p className={styles.Note}>
					The end time comes from your start time and workout mins.
				</p>
			)}

			{!!workout && !isWalkType(type) && (
				<div className={styles.Sets}>
					<h3 className={styles.Sets_title}>
						Sets {sets.length > 0 && `(${sets.length})`}
					</h3>
					{sets.length > 0 ? (
						<ol className={styles.Sets_list}>
							{sets.map((set, idx) => (
								<li key={set.id}>
									<span>{idx + 1}</span>
									{getSetDesc(set)}
								</li>
							))}
						</ol>
					) : (
						<p className={styles.Note}>
							No sets will be saved. Edit or add a set on the previous step to
							include them.
						</p>
					)}
				</div>
			)}
		</div>
	);
};

export default LogWorkoutSummary;
