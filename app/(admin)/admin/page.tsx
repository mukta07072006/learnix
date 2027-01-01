import { ScreenShell } from "@/components/system/ScreenShell";

export const metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <ScreenShell
      eyebrow="Admin"
      title="Admin panel"
      subtitle="Approvals, reports and disputes. The owner runs this in v1."
      planned={[
        "Tutor applications waiting for review",
        "Report queue with the recording link",
        "Dispute view: refund, then judge",
        "Score adjustment with a written reason",
        "Payout release after the dispute buffer",
      ]}
    />
  );
}
