import { useState } from "react";
import styles from "../../css/workouts/TodaysWorkouts.module.scss";
import {
	EWorkoutStatus,
	TodaysWorkout as ITodaysWorkout,
} from "../../features/workouts/types";
import { getWorkoutsByStatus } from "../../utils/utils_workouts";
import Loader from "../layout/Loader";
import FadeSlideIn from "../ui/FadeSlideIn";
import NoData from "../ui/NoData";
import TodaysWorkout from "./TodaysWorkout";

type Props = {
	title?: string;
	isLoading: boolean;
	workouts: ITodaysWorkout[];
	unscheduled?: ITodaysWorkout[];
	onShowAll: () => void;
};

const getDoneCount = (workouts: ITodaysWorkout[]) => {
	if (!workouts || !workouts.length) return 0;
	const count =
		workouts.filter((entry) => entry.workoutStatus === "COMPLETE")?.length ?? 0;
	return count;
};

const getTotalCount = (workouts: ITodaysWorkout[]) => {
	if (!workouts || !workouts.length) return 0;
	return workouts.length;
};

interface CountParams {
	workouts: ITodaysWorkout[];
	skippedWorkouts: ITodaysWorkout[];
}

const getCountStyles = (params: CountParams) => {
	const { workouts, skippedWorkouts } = params;
	const done = getDoneCount(workouts);
	const skipped = skippedWorkouts?.length ?? 0;

	return {
		done: {
			color: done > 0 ? "var(--accent-green)" : "var(--text2)",
		},
		total: {
			color: "var(--text2)",
		},
		skipped: {
			color: skipped > 0 ? "var(--accent-red)" : "var(--text2)",
		},
	};
};

type PillTotalProps = {
	color?: string;
	total: number;
	label: string;
};
const PillTotal = ({ total, color, label }: PillTotalProps) => {
	const css = { backgroundColor: color };
	return (
		<div className={styles.PillTotal} style={css} tabIndex={0}>
			<div className={styles.PillText}>{total}</div>
			<span className={styles.PillLabel}>{label}</span>
		</div>
	);
};

const pillOpts = {
	usePills: false,
	useFaded: true,
};

const Totals = ({
	workouts = [],
	skippedWorkouts = [],
}: {
	workouts: ITodaysWorkout[];
	skippedWorkouts: ITodaysWorkout[];
}) => {
	const usePills = pillOpts.usePills;
	const done = getDoneCount(workouts);
	const total = getTotalCount(workouts);
	const skipped = skippedWorkouts?.length ?? 0;
	const countStyles = getCountStyles({ workouts, skippedWorkouts });

	if (usePills) {
		return (
			<div className={styles.Pills}>
				{pillOpts.useFaded ? (
					<>
						<PillTotal label="Done" total={done} color="var(--fadedGreen)" />
						<PillTotal
							label="Skipped"
							total={skipped}
							color="var(--fadedRed)"
						/>
						<PillTotal label="Total" total={total} />
					</>
				) : (
					<>
						<PillTotal label="Done" total={done} color="var(--greenBG)" />
						<PillTotal label="Skipped" total={skipped} color="var(--redBG)" />
						<PillTotal label="Total" total={total} />
					</>
				)}
			</div>
		);
	}
	return (
		<div className={styles.Counts}>
			(
			<span id="done" style={countStyles.done} title={`${done} completed`}>
				{done}
			</span>
			<span>|</span>
			<span id="total" style={countStyles.total} title={`${total} total`}>
				{total}
			</span>
			)
			{skipped > 0 && (
				<>
					({" "}
					<span id="skipped" style={countStyles.skipped}>
						{skipped}
					</span>
					)
				</>
			)}
		</div>
	);
};

// Large screens show this instead of the counts
const Progress = ({ done, total }: { done: number; total: number }) => {
	const css = { width: `${total ? (done / total) * 100 : 0}%` };
	return (
		<div className={styles.Progress}>
			<div className={styles.Progress_label}>
				<span>{done}</span> of {total} done
			</div>
			<div className={styles.Progress_bar} aria-hidden="true">
				<div className={styles.Progress_bar_fill} style={css}></div>
			</div>
		</div>
	);
};

const getSkippedWorkouts = (workouts: ITodaysWorkout[]) => {
	const skipped = getWorkoutsByStatus(EWorkoutStatus.SKIPPED, workouts);

	return skipped;
};

const TodaysWorkouts = ({
	title = "Today's Workouts",
	workouts = [],
	unscheduled = [],
	isLoading,
	onShowAll,
}: Props) => {
	const [showAll, setShowAll] = useState<boolean>(false);
	const hasUnscheduled = Boolean(unscheduled && unscheduled?.length);
	const noWorkouts = !isLoading && (!workouts || !workouts.length);
	const skipped = getSkippedWorkouts(workouts);

	const handleShowAll = () => {
		setShowAll(!showAll);

		onShowAll();
	};

	return (
		<div className={styles.TodaysWorkouts}>
			<div className={styles.TodaysWorkouts_heading}>
				<h3 className={styles.TodaysWorkouts_heading_title}>
					<span>{title}</span>
					<Totals workouts={workouts} skippedWorkouts={skipped} />
				</h3>
				{hasUnscheduled && (
					<div
						className={styles.TodaysWorkouts_heading_showAll}
						onClick={handleShowAll}
					>
						{showAll ? "Hide" : "Show"} All{" "}
						{hasUnscheduled && `(${unscheduled.length})`}
					</div>
				)}
			</div>
			{!noWorkouts && !isLoading && (
				<Progress
					done={getDoneCount(workouts)}
					total={getTotalCount(workouts)}
				/>
			)}
			<div className={styles.TodaysWorkouts_main}>
				{isLoading ? (
					<Loader>
						<span>Loading today...</span>
					</Loader>
				) : (
					<>
						{noWorkouts && <NoData icon="noData" msg="No workouts found." />}
						{workouts &&
							workouts.map((workout, idx) => {
								const delay = idx * 200;
								const key = `${workout.activityType}-${workout.workoutID}`;
								return (
									<FadeSlideIn duration={delay} key={key + idx}>
										<TodaysWorkout key={key} workout={workout} />
									</FadeSlideIn>
								);
							})}
					</>
				)}
			</div>
		</div>
	);
};

export default TodaysWorkouts;
