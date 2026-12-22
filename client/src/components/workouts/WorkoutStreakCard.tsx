import { Link } from "react-router";
import styles from "../../css/workouts/WorkoutStreakCard.module.scss";
import { useWorkoutStreaks } from "../../hooks/useWorkoutStreaks";
import StreakFlame from "../streaks/StreakFlame";

type Props = {
	date: string;
};

const getDays = (days: number) => `${days} ${days === 1 ? "day" : "days"}`;

const WorkoutStreakCard = ({ date }: Props) => {
	const { data } = useWorkoutStreaks(date);
	if (!data) return null;

	const current = data.currentStreak?.currentStreak ?? 0;
	const longest = data.longestStreak?.longestStreak ?? 0;

	return (
		<Link to="/awards" className={styles.WorkoutStreakCard}>
			<StreakFlame streak={current} size="SM" />
			<div>
				<div className={styles.WorkoutStreakCard_current}>
					{current > 0 ? `${current}-day streak` : "No streak right now"}
				</div>
				<div className={styles.WorkoutStreakCard_longest}>
					Longest: {getDays(longest)}
				</div>
			</div>
		</Link>
	);
};

export default WorkoutStreakCard;
