import { ScreenShell } from "@/components/system/ScreenShell";

export const metadata = { title: "Become a tutor" };

export default function TutorApplyPage() {
  return (
    <ScreenShell
      eyebrow="Teach on Learnix"
      title="Become a tutor"
      subtitle="Verified teachers only. Fair commission, payout terms shown before you apply."
      planned={[
        "Name, subjects, topics you can teach",
        "NID upload to private storage",
        "Short intro video or credential proof",
        "Subject check questions",
        "Published commission rate and payout timing",
        "Submit moves the application to admin review",
      ]}
    />
  );
}
