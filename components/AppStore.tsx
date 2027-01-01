"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { joinClosesAt, joinOpensAt, joinPhase, settleMissedSession } from "@/lib/domain/sessionRules";

/**
 * Local demo store. No server and no database: the state lives in the
 * browser (localStorage) so every screen in the student flow works today.
 * Swap the action bodies for API calls when the backend lands.
 */

const STORAGE_KEY = "learnix.demo.v2";

export type SessionStatus =
  | "booked"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "expired"
  | "no_show";

export interface DemoSession {
  id: string;
  teacherId: string;
  topic: string;
  scheduledAt: string;
  durationMinutes: number;
  paid: number;
  teacherPayout: number;
  status: SessionStatus;
  reviewed: boolean;
  /** Set when the student sends the rating. */
  rating?: number;
  createdAt: string;
  /** Set when the student opens the room. */
  studentJoinedAt?: string;
  /**
   * The demo teacher opens the room at the slot start. Only recorded while the
   * app is open at that moment, so an old booking counts as "nobody joined".
   */
  teacherJoinedAt?: string;
  /** Who was absent when a booking expired. */
  noShowBy?: "student" | "teacher";
  /** Full sentence shown on the session screen after the window closed. */
  resolution?: string;
  /** Room chat. Demo only: kept in the browser. */
  messages?: RoomMessage[];
}

export interface RoomMessage {
  id: string;
  from: "student" | "teacher";
  text: string;
  at: string;
}

export type WalletEntryType = "recharge" | "booking_payment" | "refund" | "no_refund";

export interface WalletEntry {
  id: string;
  type: WalletEntryType;
  /** Signed: credit is positive, debit is negative. Zero records a no-refund. */
  amount: number;
  balanceAfter: number;
  note: string;
  createdAt: string;
}

interface DemoState {
  balance: number;
  sessions: DemoSession[];
  wallet: WalletEntry[];
}

export interface ReviewInput {
  rating: number;
  tags: string[];
  comment: string;
}

interface AppStore {
  ready: boolean;
  /** Ticks every second, so countdowns and the auto-expire stay live. */
  now: number;
  balance: number;
  sessions: DemoSession[];
  wallet: WalletEntry[];
  recharge: (amount: number) => void;
  bookSession: (input: {
    teacherId: string;
    teacherName: string;
    topic: string;
    scheduledAt: string;
    paid: number;
    teacherPayout: number;
  }) => DemoSession | null;
  startSession: (id: string) => void;
  /** Student opens the room (does not start the session). */
  enterRoom: (id: string) => void;
  /** Demo only: the teacher walks into the room. */
  markTeacherPresent: (id: string) => void;
  /** Room chat. Defaults to the student as the sender. */
  sendMessage: (id: string, text: string, from?: "student" | "teacher") => void;
  completeSession: (id: string) => void;
  cancelSession: (id: string) => void;
  reviewSession: (id: string, review: ReviewInput) => void;
  sessionById: (id: string) => DemoSession | undefined;
}

const AppStoreContext = createContext<AppStore | null>(null);

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function initialState(): DemoState {
  const now = new Date().toISOString();
  return {
    balance: 500,
    sessions: [],
    wallet: [
      {
        id: newId("w"),
        type: "recharge",
        amount: 500,
        balanceAfter: 500,
        note: "Beta test credit",
        createdAt: now,
      },
    ],
  };
}

/**
 * Move every booked session to its next state for the given time.
 * Returns the same object when nothing changed, to avoid extra renders.
 */
function settleState(state: DemoState, at: number): DemoState {
  let changed = false;
  let balance = state.balance;
  const walletAdds: WalletEntry[] = [];

  const sessions = state.sessions.map((session) => {
    if (session.status !== "booked") return session;

    const start = new Date(session.scheduledAt).getTime();
    const closes = joinClosesAt(session.scheduledAt, session.durationMinutes);
    let next = session;

    // The teacher opens the room at the start time. We can only record this
    // while the app is open, so a booking left untouched counts as empty.
    if (!next.teacherJoinedAt && at >= start && at < closes) {
      next = { ...next, teacherJoinedAt: new Date(start).toISOString() };
      changed = true;
    }

    if (at >= closes) {
      const outcome = settleMissedSession({
        paid: session.paid,
        studentJoined: Boolean(session.studentJoinedAt),
        teacherJoined: Boolean(next.teacherJoinedAt),
      });

      balance += outcome.refund;
      next = {
        ...next,
        status: outcome.status,
        noShowBy: outcome.noShowBy,
        resolution: outcome.resolution,
      };
      walletAdds.push({
        id: newId("w"),
        type: outcome.refund > 0 ? "refund" : "no_refund",
        amount: outcome.refund,
        balanceAfter: balance,
        note: `${outcome.note}, ${session.topic}`,
        createdAt: new Date(at).toISOString(),
      });
      changed = true;
    }

    return next;
  });

  if (!changed) return state;

  return {
    balance,
    sessions,
    wallet: [...walletAdds.reverse(), ...state.wallet],
  };
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);

  // Read the saved state after mount, so server and client markup match.
  // Hydration from localStorage is exactly an external-system sync.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw) as DemoState);
    } catch {
      // Corrupt or blocked storage: keep the fresh state.
    }
    const at = Date.now();
    setState((prev) => settleState(prev, at));
    setNow(at);
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the session keeps working in memory.
    }
  }, [ready, state]);

  // One-second clock: countdowns read it, and it expires old bookings.
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const at = Date.now();
      setState((prev) => settleState(prev, at));
      setNow(at);
    }, 1000);
    return () => window.clearInterval(id);
  }, [ready]);

  const recharge = useCallback((amount: number) => {
    setState((prev) => {
      const balance = prev.balance + amount;
      return {
        balance,
        sessions: prev.sessions,
        wallet: [
          {
            id: newId("w"),
            type: "recharge",
            amount,
            balanceAfter: balance,
            note: "Wallet recharge",
            createdAt: new Date().toISOString(),
          },
          ...prev.wallet,
        ],
      };
    });
  }, []);

  const bookSession = useCallback<AppStore["bookSession"]>(
    (input) => {
      if (state.balance < input.paid) return null;

      const session: DemoSession = {
        id: newId("lx"),
        teacherId: input.teacherId,
        topic: input.topic,
        scheduledAt: input.scheduledAt,
        durationMinutes: 30,
        paid: input.paid,
        teacherPayout: input.teacherPayout,
        status: "booked",
        reviewed: false,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (prev.balance < input.paid) return prev;

        const balance = prev.balance - input.paid;
        return {
          balance,
          sessions: [session, ...prev.sessions],
          wallet: [
            {
              id: newId("w"),
              type: "booking_payment",
              amount: -input.paid,
              balanceAfter: balance,
              note: `Session payment, ${input.teacherName}`,
              createdAt: new Date().toISOString(),
            },
            ...prev.wallet,
          ],
        };
      });

      return session;
    },
    [state.balance]
  );

  /** Join is allowed only inside the window: 10 minutes early to 5 minutes late. */
  const startSession = useCallback((id: string) => {
    const at = Date.now();
    setState((prev) => {
      const session = prev.sessions.find((item) => item.id === id);
      if (!session || session.status !== "booked") return prev;
      if (joinPhase(session.scheduledAt, at, session.durationMinutes) !== "open") return prev;
      if (!session.studentJoinedAt || !session.teacherJoinedAt) return prev;

      return {
        ...prev,
        sessions: prev.sessions.map((item) =>
          item.id === id ? { ...item, status: "in_progress" } : item
        ),
      };
    });
  }, []);

  /** Opening the room marks the student present. It is safe to call again. */
  const enterRoom = useCallback((id: string) => {
    const at = Date.now();
    setState((prev) => {
      const session = prev.sessions.find((item) => item.id === id);
      if (!session || session.status !== "booked") return prev;
      if (session.studentJoinedAt) return prev;
      if (joinPhase(session.scheduledAt, at, session.durationMinutes) !== "open") return prev;

      return {
        ...prev,
        sessions: prev.sessions.map((item) =>
          item.id === id ? { ...item, studentJoinedAt: new Date(at).toISOString() } : item
        ),
      };
    });
  }, []);

  const sendMessage = useCallback(
    (id: string, text: string, from: "student" | "teacher" = "student") => {
      const clean = text.trim();
      if (!clean) return;

      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((session) =>
          session.id === id
            ? {
                ...session,
                messages: [
                  ...(session.messages ?? []),
                  { id: newId("m"), from, text: clean, at: new Date().toISOString() },
                ],
              }
            : session
        ),
      }));
    },
    []
  );

  /** Demo only: stand in for the teacher's join event from the video server. */
  const markTeacherPresent = useCallback((id: string) => {
    const at = Date.now();
    setState((prev) => {
      const session = prev.sessions.find((item) => item.id === id);
      if (!session || session.status !== "booked") return prev;
      if (session.teacherJoinedAt) return prev;

      return {
        ...prev,
        sessions: prev.sessions.map((item) =>
          item.id === id ? { ...item, teacherJoinedAt: new Date(at).toISOString() } : item
        ),
      };
    });
  }, []);

  const completeSession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((session) =>
        session.id === id && session.status === "in_progress"
          ? { ...session, status: "completed" }
          : session
      ),
    }));
  }, []);

  /** Free cancel with refund, but only before the join window opens. */
  const cancelSession = useCallback((id: string) => {
    const at = Date.now();
    setState((prev) => {
      const session = prev.sessions.find((item) => item.id === id);
      if (!session || session.status !== "booked") return prev;
      if (at >= joinOpensAt(session.scheduledAt)) return prev;

      const balance = prev.balance + session.paid;
      return {
        balance,
        sessions: prev.sessions.map((item) =>
          item.id === id ? { ...item, status: "cancelled" } : item
        ),
        wallet: [
          {
            id: newId("w"),
            type: "refund",
            amount: session.paid,
            balanceAfter: balance,
            note: `Refund, cancelled session, ${session.topic}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.wallet,
        ],
      };
    });
  }, []);

  const reviewSession = useCallback((id: string, review: ReviewInput) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((session) =>
        session.id === id
          ? { ...session, reviewed: true, status: "completed", rating: review.rating }
          : session
      ),
    }));
  }, []);

  const sessionById = useCallback(
    (id: string) => state.sessions.find((session) => session.id === id),
    [state.sessions]
  );

  const value = useMemo<AppStore>(
    () => ({
      ready,
      now,
      balance: state.balance,
      sessions: state.sessions,
      wallet: state.wallet,
      recharge,
      bookSession,
      startSession,
      enterRoom,
      markTeacherPresent,
      sendMessage,
      completeSession,
      cancelSession,
      reviewSession,
      sessionById,
    }),
    [
      ready,
      now,
      state,
      recharge,
      bookSession,
      startSession,
      enterRoom,
      markTeacherPresent,
      sendMessage,
      completeSession,
      cancelSession,
      reviewSession,
      sessionById,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useApp(): AppStore {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useApp must be used inside AppStoreProvider");
  return store;
}
