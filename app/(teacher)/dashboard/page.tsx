import { ScreenShell } from "@/components/system/ScreenShell";

export const metadata = { title: "Teacher dashboard" };

export default function TeacherDashboardPage() {
  return (
    <ScreenShell
      eyebrow="Teacher"
      title="Dashboard"
      subtitle="Availability, upcoming sessions, earnings and score in one place."
      planned={[
        "Weekly availability editor, go inactive any time",
        "Upcoming sessions with student topic",
        "Earnings balance and payout status",
        "Commission rate visible, never hidden",
        "Reliability score with a reason for every change",
        "Provisional session cap counter",
      ]}
    />
  );
}
