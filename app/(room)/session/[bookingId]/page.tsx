"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CameraOff,
  CheckCircle2,
  Flag,
  ImagePlus,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Send,
  ShieldCheck,
  Video,
} from "lucide-react";
import { useApp } from "@/components/AppStore";
import { Avatar, VerifiedName } from "@/components/design/ui";
import {
  countdown,
  joinClosesAt,
  joinOpensAt,
  joinPhase,
} from "@/lib/domain/sessionRules";
import { tutorById } from "@/lib/domain/teachers";
import { whenLabel } from "@/lib/format";
import { ROUTES } from "@/lib/site";

const TEACHER_REPLY = "Got it. Send a photo of the question and we start with that.";

/**
 * Session room (Blueprint 6.4): dark stage, recording indicator + report
 * button always visible, student camera OFF by design (audio + photo only,
 * no toggle can turn it on), teacher video/whiteboard, presence chips, chat.
 * Demo teacher auto-join behaviour is preserved.
 */
export default function SessionRoomPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const router = useRouter();
  const {
    ready,
    now,
    sessionById,
    enterRoom,
    markTeacherPresent,
    startSession,
    completeSession,
    sendMessage,
  } = useApp();

  const [micOn, setMicOn] = useState(true);
  const [draft, setDraft] = useState("");
  const [reported, setReported] = useState(false);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const replyTimer = useRef<number | null>(null);
  const teacherJoinScheduledFor = useRef<string | null>(null);
  const teacherTimer = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const session = ready ? sessionById(bookingId) : undefined;
  const sessionKey = session?.id;
  const isBooked = session?.status === "booked";
  const scheduledAt = session?.scheduledAt;

  // Opening this page puts the student in the room.
  useEffect(() => {
    if (!ready || !sessionKey) return;
    enterRoom(sessionKey);
  }, [ready, sessionKey, enterRoom]);

  // Demo teacher: walks into the room a moment after the slot starts.
  // Driven by the store clock so render stays pure.
  useEffect(() => {
    if (!ready || !sessionKey || !isBooked || !scheduledAt) return;
    if (now < new Date(scheduledAt).getTime()) return;
    if (teacherJoinScheduledFor.current === sessionKey) return;
    teacherJoinScheduledFor.current = sessionKey;
    // No per-tick cleanup: the store clock re-runs this effect every second
    // and would cancel the join. The unmount effect below owns cleanup.
    teacherTimer.current = window.setTimeout(() => markTeacherPresent(sessionKey), 2000);
  }, [ready, sessionKey, isBooked, scheduledAt, now, markTeacherPresent]);

  const messages = session?.messages ?? [];

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  useEffect(
    () => () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
      if (teacherTimer.current) window.clearTimeout(teacherTimer.current);
    },
    []
  );

  function submitMessage() {
    if (!session || !draft.trim()) return;
    const firstStudentLine = !messages.some((message) => message.from === "teacher");
    sendMessage(session.id, draft, "student");
    setDraft("");
    if (firstStudentLine) {
      replyTimer.current = window.setTimeout(
        () => sendMessage(session.id, TEACHER_REPLY, "teacher"),
        1500
      );
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-white/70">
        Loading the room…
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center text-white">
        <p className="font-heading text-xl font-bold">Session not found</p>
        <p className="text-sm text-white/60">This booking is not in your account.</p>
        <Link
          href={ROUTES.sessions}
          className="mt-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10"
        >
          Back to sessions
        </Link>
      </div>
    );
  }

  const tutor = tutorById(session.teacherId);
  const phase = joinPhase(session.scheduledAt, now, session.durationMinutes);
  const live = session.status === "in_progress";
  const finished =
    session.status === "completed" ||
    session.status === "cancelled" ||
    session.status === "expired" ||
    session.status === "no_show";
  const bothPresent = Boolean(session.studentJoinedAt && session.teacherJoinedAt);
  const remaining = joinClosesAt(session.scheduledAt, session.durationMinutes) - now;

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-4 sm:px-6">
      {/* Ambient blue glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(11,107,255,.45),transparent)]"
      />

      {/* Header: back, topic, recording + report always visible */}
      <header className="relative flex flex-wrap items-center gap-3">
        <Link
          href={ROUTES.sessions}
          aria-label="Back to sessions"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-base font-bold text-white sm:text-lg">
            {session.topic}
          </p>
          <p className="truncate text-xs text-white/60">
            {tutor ? <VerifiedName name={tutor.name} /> : "Teacher"} ·{" "}
            {whenLabel(session.scheduledAt)} · {session.durationMinutes} min
          </p>
        </div>

        {live ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-danger/15 px-3.5 py-1.5 text-xs font-semibold text-red-200 ring-1 ring-danger/40">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
            REC · {countdown(remaining)} left
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/75 ring-1 ring-white/15">
            <ShieldCheck className="h-3.5 w-3.5" /> Recorded with your consent
          </span>
        )}

        <button
          type="button"
          onClick={() => setReported(true)}
          disabled={reported}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition ${
            reported
              ? "bg-warning/15 text-amber-200 ring-warning/40"
              : "bg-white/10 text-white ring-white/15 hover:bg-white/20"
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          {reported ? "Reported" : "Report"}
        </button>
      </header>

      {reported ? (
        <p className="relative mt-3 rounded-2xl bg-warning/10 px-4 py-3 text-sm text-amber-100 ring-1 ring-warning/30" role="status">
          Report noted. We review the recording before judging anyone, and a first-session
          refund does not wait for the review.
        </p>
      ) : null}

      {/* Presence chips */}
      <div className="relative mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/15">
          <span className={`h-2 w-2 rounded-full ${session.teacherJoinedAt ? "bg-success" : "bg-white/35"}`} />
          {tutor?.name ?? "Teacher"} {session.teacherJoinedAt ? "is in the room" : "not joined yet"}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/15">
          <span className={`h-2 w-2 rounded-full ${session.studentJoinedAt ? "bg-success" : "bg-white/35"}`} />
          You {session.studentJoinedAt ? "are in the room" : "have not joined yet"}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/80 ring-1 ring-white/15">
          <CameraOff className="h-3.5 w-3.5" /> Your camera stays off
        </span>
      </div>

      <div className="relative mt-4 grid flex-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
        {/* Stage */}
        <section className="flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#123a75] to-[#0a1f42] ring-1 ring-white/10">
          {finished ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <h1 className="mt-5 font-heading text-2xl font-bold text-white">
                {session.status === "completed" ? "Session complete" : "This session has ended"}
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/65">
                {session.resolution ??
                  "Nice work. Rating your teacher takes ten seconds and keeps quality high."}
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                {session.status === "completed" && !session.reviewed ? (
                  <Link href={ROUTES.rate(session.id)} className="btn-primary px-6 py-3 text-sm">
                    Rate your teacher
                  </Link>
                ) : null}
                <Link
                  href={ROUTES.sessions}
                  className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Back to sessions
                </Link>
              </div>
            </div>
          ) : phase === "locked" && !live ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              {tutor ? <Avatar name={tutor.name} size="lg" /> : null}
              <h1 className="mt-5 font-heading text-2xl font-bold text-white">
                Room opens in {countdown(joinOpensAt(session.scheduledAt) - now)}
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/65">
                {tutor ? <VerifiedName name={tutor.name} /> : "Your teacher"} will meet you here
                at {whenLabel(session.scheduledAt)}. Keep your problem photo ready — your camera
                stays off, you only talk and share the question.
              </p>
              <Link
                href={ROUTES.sessions}
                className="mt-7 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Back to sessions
              </Link>
            </div>
          ) : (
            <>
              {/* Teacher video + whiteboard */}
              <div className="relative flex-1 px-5 py-6 sm:px-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/15">
                    <Video className="h-3.5 w-3.5" />
                    {tutor?.name ?? "Teacher"} · whiteboard
                  </span>
                  {live ? (
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-200">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" /> Recording
                    </span>
                  ) : null}
                </div>

                <div className="blue-grid relative mt-4 flex min-h-56 items-center justify-center rounded-[1.5rem] bg-white/[0.06] px-6 py-10 text-center ring-1 ring-white/10">
                  {live ? (
                    <div>
                      <p className="font-heading text-xl font-bold text-white">{session.topic}</p>
                      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/65">
                        Your teacher explains on this whiteboard. Ask by voice, or share a photo
                        of the exact problem.
                      </p>
                      {photoName ? (
                        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-success/15 px-3.5 py-1.5 text-xs font-medium text-emerald-200 ring-1 ring-success/40">
                          <ImagePlus className="h-3.5 w-3.5" /> Shared: {photoName}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <div>
                      {tutor ? (
                        <div className="flex justify-center">
                          <Avatar name={tutor.name} size="lg" />
                        </div>
                      ) : null}
                      <p className="mt-4 font-heading text-xl font-bold text-white">
                        {bothPresent
                          ? "You are both here. Ready when you are."
                          : session.teacherJoinedAt
                            ? "Your teacher is waiting for you."
                            : "Waiting for your teacher to join…"}
                      </p>
                      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/65">
                        {bothPresent
                          ? "Start the session and the recording indicator will stay visible the whole time."
                          : "If the teacher does not join, you are refunded in full automatically."}
                      </p>
                      {bothPresent ? (
                        <button
                          type="button"
                          onClick={() => startSession(session.id)}
                          className="btn-primary mt-6 px-7 py-3.5 text-sm"
                        >
                          <Play className="h-4 w-4" /> Start session
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 px-5 pb-6">
                <button
                  type="button"
                  aria-pressed={micOn}
                  onClick={() => setMicOn((value) => !value)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 transition ${
                    micOn
                      ? "bg-white text-navy ring-white"
                      : "bg-danger/20 text-red-100 ring-danger/40"
                  }`}
                >
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  {micOn ? "Mic on" : "Muted"}
                </button>

                <span
                  title="Student camera is off by design for safety"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-white/[0.07] px-4 py-2.5 text-sm font-medium text-white/55 ring-1 ring-white/10"
                >
                  <CameraOff className="h-4 w-4" /> Camera off
                </span>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20">
                  <ImagePlus className="h-4 w-4" /> Share photo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) =>
                      setPhotoName(event.target.files?.[0]?.name ?? null)
                    }
                  />
                </label>

                {live ? (
                  <button
                    type="button"
                    onClick={() => {
                      completeSession(session.id);
                      router.push(ROUTES.rate(session.id));
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <PhoneOff className="h-4 w-4" /> End session
                  </button>
                ) : null}
              </div>
              <p className="px-6 pb-5 text-center text-[11px] text-white/45">
                Photos are for academic problems only, visible to your teacher in this session,
                and auto-deleted after it ends.
              </p>
            </>
          )}
        </section>

        {/* Chat */}
        <section className="flex min-h-80 flex-col overflow-hidden rounded-[2rem] bg-white/[0.06] ring-1 ring-white/10 lg:min-h-0">
          <h2 className="px-5 pt-5 font-heading text-base font-bold text-white">Session chat</h2>
          <p className="px-5 text-xs text-white/50">
            Never share phone numbers or move off-platform — it removes your refund protection.
          </p>
          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
            {messages.length === 0 ? (
              <p className="rounded-2xl bg-white/[0.06] px-4 py-3 text-sm leading-relaxed text-white/60 ring-1 ring-white/[0.08]">
                Say hello, or type the exact step where you got stuck. A photo of the problem
                helps most.
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed ${
                    message.from === "student"
                      ? "ml-auto rounded-br-lg bg-gradient-to-b from-brand-500 to-brand-700 text-white"
                      : "rounded-bl-lg bg-white/10 text-white ring-1 ring-white/10"
                  }`}
                >
                  {message.text}
                </div>
              ))
            )}
          </div>
          <form
            className="flex items-center gap-2 px-4 pb-4"
            onSubmit={(event) => {
              event.preventDefault();
              submitMessage();
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={finished ? "Session ended" : "Type a message…"}
              disabled={finished}
              className="min-w-0 flex-1 rounded-full bg-white/10 px-4 py-3 text-sm text-white ring-1 ring-white/15 outline-none placeholder:text-white/40 focus:ring-brand-300 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={finished || !draft.trim()}
              aria-label="Send message"
              className="btn-primary h-11 w-11 shrink-0 rounded-full p-0 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
