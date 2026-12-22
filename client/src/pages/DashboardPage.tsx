import { useSelector } from "react-redux";
import styles from "../css/pages/DashboardPage.module.scss";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { DashboardSummary } from "../features/dashboard/types";
import { useDashboardSummary } from "../hooks/useDashboardSummary";
import { selectCurrentUser } from "../features/user/userSlice";
import { useWeekHeader } from "../hooks/useWeekHeader";
import { LARGE_SCREEN_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { useAITrendsNotice } from "../hooks/useAITrendsNotice";
import PageContainer from "../components/layout/PageContainer";
import PageHeader from "../components/layout/PageHeader";
import UserBadge from "../components/user/UserBadge";
import WeeklyHeader from "../components/layout/WeeklyHeader";
import MinutesSummary from "../components/summary/MinutesSummary";
import CaloriesSummary from "../components/summary/CaloriesSummary";
import CardsCarousel from "../components/layout/CardsCarousel";
import CardsSection from "../components/layout/CardsSection";
import StepsSummary from "../components/summary/StepsSummary";
import Loader from "../components/layout/Loader";
import RecentHistoryTabs, {
	RecentHabitsSection,
	RecentWorkoutsSection,
} from "../components/dashboard/RecentHistoryTabs";
import DashboardHabits from "../components/dashboard/DashboardHabits";
import ModalLG from "../components/shared/ModalLG";
import AITrendsNotice from "../components/ai-trends-notice/AITrendsNotice";
import AITrendsNoticeButton from "../components/ai-trends-notice/AITrendsNoticeButton";

const activityInfo = {
	title: "Recent Activity",
	path: "/activity?view=WEEK",
};

const habitInfo = {
	title: "Habit Progress",
	path: "/habits",
};

const trendsInfo = {
	path: "/trends",
};

const Spacer = ({
	margin = "0 0",
	padding = "0 0",
}: {
	padding?: string;
	margin?: string;
}) => {
	const css = {
		margin,
		padding,
	};
	return <div className={styles.Spacer} style={css}></div>;
};

const DashboardPage = () => {
	const baseDate = new Date();
	const navigate = useNavigate();
	const cardsRef = useRef<HTMLDivElement>(null);
	const header = useWeekHeader(baseDate.toString());
	const currentUser = useSelector(selectCurrentUser);

	const isLargeScreen = useMediaQuery(LARGE_SCREEN_QUERY);
	const trendsNotice = useAITrendsNotice();
	const { data, isLoading } = useDashboardSummary(header.selectedDate);
	const summary: DashboardSummary = data;

	console.log(trendsNotice);

	const goToTrends = () => {
		trendsNotice.closeNotice();
		navigate(trendsInfo.path);
	};

	return (
		<PageContainer padding="1rem 2rem">
			<div className={styles.DashboardPage}>
				<div className={styles.DashboardPage_header}>
					<PageHeader title="Dashboard">
						<div className={styles.DashboardPage_header_actions}>
							{trendsNotice.notice && (
								<AITrendsNoticeButton
									notice={trendsNotice?.notice ?? null}
									onClick={trendsNotice?.openNotice}
								/>
							)}
							<div className={styles.DashboardPage_header_actions_user}>
								<UserBadge currentUser={currentUser} size="SM" />
							</div>
						</div>
					</PageHeader>
					<WeeklyHeader
						onSelect={header.selectDate}
						baseDate={baseDate.toString()}
						selectedDate={header.selectedDate}
					/>
				</div>
				<div className={styles.DashboardPage_body}>
					{!isLoading && summary ? (
						<>
							<CardsSection title={activityInfo.title} to={activityInfo.path}>
								<CardsCarousel containerRef={cardsRef}>
									<MinutesSummary minsSummary={summary.dailyMins} />
									<CaloriesSummary caloriesSummary={summary.dailyCalories} />
									<StepsSummary stepsSummary={summary.dailySteps} />
								</CardsCarousel>
							</CardsSection>
							{/* HABITS PROGRESS */}
							<Spacer margin="1rem 0" />
							<div className={styles.DashboardPage_details}>
								{isLargeScreen && (
									<RecentWorkoutsSection
										recentWorkouts={summary.recentWorkouts}
									/>
								)}
								<div className={styles.DashboardPage_details_habits}>
									<CardsSection title={habitInfo.title} to={habitInfo.path}>
										<DashboardHabits
											habits={summary.habitProgress?.todaysSummaries}
										/>
									</CardsSection>

									{/* LOGS (WORKOUT & HABITS) */}
									{isLargeScreen ? (
										<RecentHabitsSection
											recentHabitLogs={summary.habitProgress?.todaysLogs}
										/>
									) : (
										<RecentHistoryTabs
											recentWorkouts={summary.recentWorkouts}
											recentHabitLogs={summary.habitProgress?.todaysLogs}
										/>
									)}
								</div>
							</div>
						</>
					) : (
						<Loader>
							<span>Loading summary...please wait..</span>
						</Loader>
					)}
				</div>
			</div>

			{/* AI TRENDS NOTICE */}
			{trendsNotice.isOpen && trendsNotice.notice && (
				<ModalLG onClose={trendsNotice.closeNotice}>
					<AITrendsNotice
						notice={trendsNotice.notice}
						onClose={trendsNotice.closeNotice}
						onViewMore={goToTrends}
					/>
				</ModalLG>
			)}
		</PageContainer>
	);
};

export default DashboardPage;
