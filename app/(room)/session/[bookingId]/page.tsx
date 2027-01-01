"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  Flag,
  Mic,
  MicOff,
  PhoneOff,
  Send,
} from "lucide-react";
import { useApp } from "@/components/AppStore";
import { tutorById } from "@/lib/domain/teachers";
import { slotLabel, whenLabel } from "@/lib/format";
import { countdown, joinClosesAt, joinPhase } from "@/lib/domain/sessionRules";
import { ROUTES } from "@/lib/site";

const TEACHER_REPLY = "Got it. Send a photo of the question and we start with that.";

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
  const [cameraOn, setCameraOn] = useState(false);
  const [draft, setDraft] = useState("");
  const [reported, setReported] = useState(false);
  const replyTimer = useRef<number | null>(null);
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
  useEffect(() => {
    if (!ready || !sessionKey || !isBooked || !scheduledAt) return;
    if (Date.now() < new Date(scheduledAt).getTime()) return;

    const timer = window.setTimeout(() => markTeacherPresent(sessionKey), 2000);
    return () => window.clearTimeout(timer);
  }, [ready, sessionKey, isBooked, scheduledAt, markTeacherPresent]);

  const messages = session?.messages ?? [];

  // Keep the newest chat line in view.
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    return () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
    };
  }, []);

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
      <div className="flex min-h-dvh items-center justify-center bg-navy text-sm text-white/70">
        Loading the room...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-navy px-6 text-center text-white">
        <p className="font-heading text-xl font-bold">Session not found</p>
        <p className="text-sm text-white/60">This booking is not in your account.</p>
        <Link
          href={ROUTES.sessions}
          className="mt-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold"
        >
          Back to sessions
        </Link>
      </div>
    );
  }

  const tutor = tutorById(session.teacherId);
  const tutorName = tutor?.name ?? "Your teacher";
  const initials = tutorName
    .split(" ")
    .map((part) => part[0])
    .join("");
  const live = session.status === "in_progress";
  const at = now || Date.now();
  const phase = joinPhase(session.scheduledAt, at, session.durationMinutes);
  const endsAt = joinClosesAt(session.scheduledAt, session.durationMinutes);
  const startsAt = new Date(session.scheduledAt).getTime();

  // A live session means both of you are inside, even if the demo has no join time.
  const studentIn = Boolean(session.studentJoinedAt) || live;
  const teacherIn = Boolean(session.teacherJoinedAt) || live;
  const bothIn = studentIn && teacherIn;
  const canStart = isBooked && bothIn && phase === "open";
  const canChat = live || (isBooked && phase === "open");

  const log = [
    session.studentJoinedAt ? { at: session.studentJoinedAt, text: "You joined" } : null,
    session.teacherJoinedAt ? { at: session.teacherJoinedAt, text: `${tutorName} joined` } : null,
  ]
    .filter((item): item is { at: string; text: string } => item !== null)
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  return (
    <div className="flex min-h-dvh flex-col bg-navy text-white">
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={ROUTES.sessions}
            aria-label="Back to sessions"
            className="rounded-full p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/25 text-xs font-semibold">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{tutorName}</p>
            <p className="truncate text-[11px] text-white/60">
              {session.topic} · {whenLabel(session.scheduledAt)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {live ? (
            <span className="flex items-center gap-1.5 rounded-full bg-danger/20 px-2.5 py-1 text-[11px] font-medium text-red-200">
              <span className="h-1.5 w-1.5 rounded-full bg-danger" /> Recording
            </span>
          ) : isBooked && phase === "open" ? (
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-white/70">
              Ends in {countdown(endsAt - at)}
            </span>
          ) : null}
        </div>
      </header>

      <main className="grid min-h-0 flex-1 gap-3 p-3 lg:grid-cols-[7fr_3fr] lg:overflow-hidden">
        {/* Left: the stage, 70% on desktop */}
        <section className="flex min-h-[300px] flex-col gap-3">
          <div className="relative flex min-h-[240px] flex-1 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
            <div className="absolute left-3 top-3 flex items-center gap-2 text-[11px] text-white/60">
              <span
                className={`h-2 w-2 rounded-full ${live ? "bg-danger" : "bg-white/40"}`}
              />
              {live ? "Live · camera off" : "Room open"}
            </div>

            <p className="max-w-xs px-6 text-center text-sm text-white/60">
              {live
                ? "Video room placeholder. The camera feed starts here."
                : bothIn
                  ? "Both of you are here. Start the session."
                  : `Waiting for ${tutorName} to join.`}
            </p>

            <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px]">
                <span className={`h-1.5 w-1.5 rounded-full ${studentIn ? "bg-emerald-400" : "bg-white/40"}`} />
                You · {studentIn ? "in the room" : "not joined"}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px]">
                <span className={`h-1.5 w-1.5 rounded-full ${teacherIn ? "bg-emerald-400" : "bg-white/40"}`} />
                {tutorName} · {teacherIn ? "in the room" : "waiting"}
              </span>
            </div>
          </div>

          {isBooked ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-[11px] text-white/60">
              {log.length > 0 ? (
                <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {log.map((item) => (
                    <li key={item.text} className="flex items-center gap-1.5">
                      <span className="font-medium text-white/80">{slotLabel(item.at)}</span>
                      {item.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Opening the room logs your join here.</p>
              )}
              {phase === "open" && at >= startsAt ? (
                <p className="mt-1">
                  Late join is open. You can stay until {slotLabel(new Date(endsAt).toISOString())}.
                </p>
              ) : null}
            </div>
          ) : null}

          {!isBooked && !live ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white/80">
              {session.resolution ?? "This session is closed."}
            </div>
          ) : null}
        </section>

        {/* Right: chat and controls, 30% on desktop */}
        <aside className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
          <div className="border-b border-white/10 px-3 py-2.5">
            <p className="text-sm font-semibold">Session chat</p>
            <p className="text-[11px] text-white/50">Only you and {tutorName} can read this.</p>
          </div>

          <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
            {messages.length === 0 ? (
              <p className="text-xs text-white/40">
                No messages yet. Say hello or describe where you got stuck.
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    message.from === "student"
                      ? "ml-auto bg-brand-500 text-white"
                      : "bg-white/10 text-white/80"
                  }`}
                >
                  <p>{message.text}</p>
                  <p className="mt-1 text-[10px] opacity-60">
                    {message.from === "student" ? "You" : tutorName} · {slotLabel(message.at)}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitMessage();
            }}
            className="flex items-center gap-2 border-t border-white/10 px-2 py-2"
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={!canChat}
              placeholder={canChat ? "Type a message..." : "Chat opens with the room"}
              className="min-w-0 flex-1 rounded-full bg-white/10 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!canChat || !draft.trim()}
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="space-y-2 border-t border-white/10 p-3">
            {live ? (
              <button
                type="button"
                onClick={() => {
                  completeSession(session.id);
                  router.push(ROUTES.rate(session.id));
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-danger px-4 py-2.5 text-sm font-semibold text-white"
              >
                <PhoneOff className="h-4 w-4" /> End session and rate
              </button>
            ) : isBooked ? (
              <button
                type="button"
                onClick={() => startSession(session.id)}
                disabled={!canStart}
                className="w-full rounded-full bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
              >
                {canStart ? "Start session" : `Waiting for ${tutorName}`}
              </button>
            ) : (
              <Link
                href={ROUTES.sessions}
                className="block w-full rounded-full border border-white/20 px-4 py-2.5 text-center text-sm font-semibold"
              >
                Back to sessions
              </Link>
            )}

            {isBooked && !bothIn ? (
              <p className="text-center text-[11px] text-white/40">
                Start turns active when both of you are in the room.
              </p>
            ) : null}

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMicOn((value) => !value)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[10px] ${
                  micOn ? "border-white/15 bg-white/10 text-white" : "border-danger/40 bg-danger/10 text-red-200"
                }`}
              >
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                {micOn ? "Mic on" : "Muted"}
              </button>
              <button
                type="button"
                onClick={() => setCameraOn((value) => !value)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[10px] ${
                  cameraOn
                    ? "border-white/15 bg-white/10 text-white"
                    : "border-white/10 bg-white/[0.04] text-white/60"
                }`}
              >
                {cameraOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
                {cameraOn ? "Camera on" : "Camera off"}
              </button>
              <button
                type="button"
                onClick={() => setReported(true)}
                className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-2 text-[10px] text-white/60"
              >
                <Flag className="h-4 w-4" />
                Report
              </button>
            </div>

            {reported ? (
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Report sent. Our team will check this
                session.
              </p>
            ) : null}

          </div>
        </aside>
      </main>
    </div>
  );
}
