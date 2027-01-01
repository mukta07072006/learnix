# Learnix: Full Project Blueprint

**On-demand tutoring for the moment a student gets stuck.**
Working name: Learnix. Market: Bangladesh. Owner: Moshud Muktadir (solo). Last updated: 24 Nov 2026.

---

## 1. What We Are Creating (One Paragraph)

Learnix is a mobile-first web platform where a student who is stuck on one specific topic can find a verified teacher, book a short paid session, join a live audio/video session, and get that topic explained, usually within minutes. It is not a long-term home-tuition matching service. It is single-topic, pay-per-session help, delivered when the student actually needs it.

**One-line pitch:** A student stuck on a topic books a verified teacher for a short paid session, help within minutes, not a weekly schedule.

---

## 2. Motive, Mission, Vision

**Motive (why this exists)**
A student gets stuck on one concept, often close to an exam, with nobody to ask. Existing paid options (Tutor Provide, Caretutors, BD Tutors, Eudika and similar) are built for parents hiring a tutor for months. Free options (Facebook batch groups, classmates, AI tools) are fast but unreliable and unverified. Nobody serves the "stuck right now, need a real teacher in 20 minutes" moment.

**Mission**
Make a good, verified teacher reachable the moment a student is stuck, at a fair price, with fair treatment for teachers.

**Vision**
The most trusted place in Bangladesh to get a topic explained properly, and the fairest place for a teacher to earn from their expertise.

**Brand pillars**
1. Instant: help in minutes, not days.
2. Fair: transparent pricing and terms, never changed silently.
3. Trusted: verified teachers, visible credentials, safe for minors.
4. Local: built for Bangla-speaking, mobile-first, exam-pressured students.

---

## 3. The Problem in Detail

| Problem | Why it hurts |
|---|---|
| Existing platforms solve the wrong moment | Built for semester-long tuition contracts, not a 20-minute blocker |
| Free alternatives are unreliable | Facebook groups and AI tools give no guarantee of a real, verified teacher explaining clearly |
| High-stakes exam culture | SSC/HSC/admission pressure makes a single unresolved doubt emotionally heavy, tied to family expectation |
| Teachers are treated unfairly in informal tuition | Delayed pay, rate cuts, blame for poor results. Teachers distrust new platforms by default |
| Parents worry about safety | A stranger having live contact with a minor needs visible safeguards |
| Digital payment trust is fragile | Fear of fraud and unclear recourse matters more than unfamiliarity with bKash |

---

## 4. The Product Definition

**Learnix is:**
- An instant, single-topic, pay-per-session help service
- A live, real-time session with a real, verified teacher
- Structured booking with clear pricing, ratings, and a reliability score

**Learnix is not:**
- A long-term home-tuition matching service
- A pre-recorded course platform
- A general Q&A or open chat app

**Important framing:** the teacher pool is part of the product, not just a feature. Students pay for a good teacher. The app is only the delivery mechanism. A polished app with weak teachers is a worse product than a simple app with genuinely good ones.

---

## 5. Users

### 5.1 Student (primary user)
- HSC/SSC and admission-test students, mostly on Android phones, often on patchy data.
- Comfortable in Banglish. Types little. Prefers tap, photo, voice.
- Highly price-sensitive in general, but willingness to pay rises sharply near exams.
- Trusts peer proof (batch groups, friends) more than advertising.

### 5.2 Teacher (supply side)
- University students, school teachers, and full-time tutors who already tutor informally.
- Skeptical of new payment and gig platforms. Cares about prompt, predictable payout and fair rules.
- Joins on peer word-of-mouth, not on platform claims.

### 5.3 Parent (influencer and often payer)
- Often funds the wallet. Cares about who is teaching their child, credentials, and safety.
- No parent account in v1, but identity/credential info must be shareable on request.

### 5.4 Admin (you, in v1)
- Approves tutor applications, reviews disputes and reports, adjusts reliability scores, monitors sessions.

---

## 6. Core Workflows

### 6.1 Student journey
1. Sign up with phone number and OTP.
2. Pick subject, then chapter/topic (tappable chips, not free typing). Optionally attach a photo of the problem.
3. See available teachers: verified badge, rating, price, "available now" indicator.
4. Recharge wallet if balance is short (bKash).
5. Book a slot. Price and guarantee are shown right at the pay button.
6. Join the session at the scheduled time.
7. Session ends. Student rates with quick tags plus stars. Typed comment is optional.

### 6.2 Teacher journey
1. Apply: profile, subjects, expertise, NID, short intro video or credentials.
2. Admin reviews and approves (probation status at first).
3. Set weekly availability slots. Can go inactive at any time (hidden from search).
4. Get SMS/notification on booking.
5. Join the session on time (within 5 minutes of booking time).
6. Earnings appear in the teacher balance. Withdraw per payout rules.

### 6.3 Session lifecycle (states)
`booked -> teacher_joined -> student_joined -> in_progress -> completed`
Exception paths: `no_show_student`, `no_show_teacher`, `cancelled`, `disputed`.

### 6.4 Session room rules
- Student: audio plus photo sharing only. No student camera.
- Teacher: video, audio, shared whiteboard/annotation.
- Photos limited to academic content, visible to teacher only inside the session, auto-deleted after the session, no download or forwarding.
- Recording indicator always visible. Recording consent taken at booking.
- Report button always visible.
- Join window: the join button opens 10 minutes before the slot and stays open until the session ends, so a late join is always possible. The Start session button stays grey until both the student and the teacher are in the room, and a join event for each person is logged in the room.
- 5-minute join window: if the student does not show, the teacher can leave unpaid by the student's loss; if the teacher does not show, the student is refunded and the teacher's score drops. A booking with nobody in the room expires and is refunded in full. Money is only kept when there is proof the teacher joined.

### 6.5 Payment flow (bKash direct)
1. Student recharges: bKash Checkout collects money into the business merchant account.
2. Student books using wallet balance (internal ledger, no bKash call).
3. Session completes: teacher's internal balance is credited immediately (shown to them right away), minus the platform commission.
4. Real payout to the teacher via bKash Instant Payout after a short dispute buffer (suggested 24-48 hours), or on withdrawal request.
5. Every balance change writes a `WalletTransaction` row and updates the balance in the same operation.

Notes: confirm bKash PGW and Instant Payout rates directly. Confirm with a local advisor that this collect-and-disburse model fits Bangladesh Bank rules. A trade license, business bank account, NID and TIN are needed before going live. Build and test against the free sandbox first.

### 6.6 First-session guarantee
- 50% off the first session.
- Full money-back if the student is not satisfied (shown at the payment button).
- Anti-abuse: block repeated first-session discounts between the same student/teacher pairing.

### 6.7 Dispute and complaint handling
1. Student reports a bad session (report button or support).
2. Refund fast (goodwill, low cost), review after.
3. Check the recording before judging the teacher.
4. If the teacher genuinely tried: refund the student, do not penalize the teacher, and tell the teacher why.
5. If real neglect is visible: flag the teacher and record the reason.
6. No recording available: default to trusting the teacher unless there is a prior pattern.
7. Every score change shows a reason ("-2: missed session on 5 Aug, no dispute filed").

---

## 7. Teacher Quality System

Quality is the core product, so it gets its own system.

| Layer | What it does |
|---|---|
| Entry screening | NID verification plus a subject check (short topic questions or proof of background) |
| Probation | New teachers are flagged "Provisional" with a session cap (for example 5) before full status |
| Reliability score | Based on real join timestamps: on time raises, late or no-show lowers |
| Teaching-quality signal | Post-session tags: "Explained clearly", "Patient", "Went too fast", "Seemed unprepared". Tracked separately from punctuality |
| Rating threshold | Average below 4.0 over the last 10 sessions triggers human review, not auto-removal |
| Spot checks | Review a sample of recordings for new teachers in their first weeks |
| Rewards | Top-rated teachers rank higher in search and get a "Top Rated" badge |

At beta scale (10-15 teachers) most of this is done by hand. Build the data fields now, automate later.

---

## 8. Pricing and Economics (Starting Hypothesis)

Anchor: an offline 30-minute session costs about 133 tk.

| Item | Amount |
|---|---|
| Teacher payout target | 133 tk |
| Payment processing (both legs, about 4%) | about 7 tk |
| Platform commission (20%) | about 35 tk |
| **Student price, 30 min** | **about 175 tk** |

This is a hypothesis to test, not a fixed price. The real bKash fee, the cost of the 50% first-session discount, video minutes, and acquisition cost are not yet included.

**Fairness rules (brand promise):**
- Commission and payout timing are published and visible on the teacher dashboard.
- No silent changes. Any change comes with notice and a stated reason.

---

## 9. Feature Scope

### In scope for beta
- One city (Chittagong), one segment (HSC Physics, Chemistry, Math)
- Student and teacher auth, profiles, tutor application and approval
- Teacher availability slots, search by subject/topic
- Booking with slot-conflict protection (no two students on one slot)
- Wallet, bKash recharge, internal ledger
- In-platform video/audio session, recording
- Ratings, quality tags, report button
- Admin panel for approvals, disputes, manual score adjustments
- Email/SMS notifications

### Deferred
- Automated reliability-score algorithm (track manually first)
- True 5-minute instant matching (start with published slots)
- Multi-city and multi-subject expansion
- Parent accounts and dashboards
- Automated no-show penalties
- Nagad and card payments

---

## 10. Technical Architecture

**In the repo today:** Next.js 16.3, React 19, Tailwind CSS 4, HeroUI plus shadcn components, Framer Motion, an OGL shader hero. The design tokens, fonts and route skeleton exist. The whole student flow runs on a local demo store (`components/AppStore.tsx`, browser `localStorage`): topic search, tutor list, profile, booking, wallet payment, session room, rating. Tutor and slot data is demo data in `lib/domain/teachers.ts` and `lib/domain/slots.ts`. No database, no real auth and no real payments yet: log in and sign up are form-only mock steps, the video room is a placeholder, and the balance starts at a ৳500 test credit.

**Planned, not built:** MongoDB, Better Auth with phone OTP, bKash Checkout and Instant Payout, a video SDK, an SMS gateway, a job queue, object storage, Sentry, Vercel hosting.

**Still to add for beta:**
- Payments: bKash Checkout and Instant Payout, plus the wallet ledger
- Live session room: hosted video SDK (Daily.co, 100ms, or similar) with recording
- Notifications: SMS gateway for booking alerts (more reliable than email in Bangladesh)
- Background jobs: a queue (Redis with BullMQ, or a managed alternative) for payout release after the dispute buffer, reminders, and score updates
- Storage: Cloudflare R2 or S3 for NID images and in-session photos, with signed expiring URLs and lifecycle-based auto-deletion
- Monitoring: Sentry for errors, UptimeRobot for uptime
- Environments: separate staging and production, with bKash sandbox only in staging

**Hosting notes**
- Frontend on Vercel is fine. Run long-lived and scheduled work (webhooks, payout release, reminders) on a persistent server or a proper queue, not pure serverless functions.
- Prefer a Singapore or Mumbai region for latency to Bangladesh.
- Use multi-document transactions for booking plus payment so they succeed or fail together.
- Rate-limit OTP and login. Validate all amounts server-side. Never trust a client-sent price.

### Core data model

```
User
  role: student | teacher | admin
  name, phone, email
  teacher only: subjects[], expertise, nidVerified, status (pending|provisional|active|inactive),
                availability[], reliabilityScore
  student only: walletBalance

Booking
  studentId, teacherId, subject, topic
  scheduledTime, durationMinutes, price
  status: booked | completed | no_show_student | no_show_teacher | cancelled | disputed
  videoRoomId, recordingConsent

WalletTransaction
  userId, type: recharge | booking_payment | refund | payout
  amount, balanceAfter, relatedBookingId, gatewayTransactionId
  status: pending | completed | failed, createdAt

Payment
  bookingId, amount, gatewayTransactionId
  status: held | released_to_teacher | refunded

Review
  bookingId, studentId, teacherId
  rating, tags[], comment

ScoreEvent
  teacherId, delta, reason, bookingId, createdAt
```

Indexes from day one: subject/topic (search), `teacherId + scheduledTime` (availability), `studentId` (history).

**Schema rules added after review:**
- `AvailabilitySlot` is its own collection. Unique index on `teacherId + startAt`. This index, not application code, is what blocks double-booking.
- `Booking.status` uses the same list as section 6.3, including the join states.
- `Payment.status` must agree with the ledger: the teacher is credited at completion, and `released_to_teacher` only marks the real bKash payout. One source of truth for money.
- `TeacherProfile.payoutPhone` is required before the first payout.
- `User.city` and `TeacherProfile.city` exist so the beta can stay inside Chittagong.
- `WalletTransaction.idempotencyKey` is unique, so a repeated bKash callback cannot move money twice.
- `Booking.price`, `commission` and `teacherPayout` are snapshots taken at booking time, so a later price change cannot rewrite history.
- Recordings get a retention period (proposed 30 days) before beta.

---

## 11. UI / UX Guidelines

### 11.1 Visual direction
Blue-gradient trust system (calm, credible, soft). Rounded shapes, soft shadows, generous whitespace. Glass-style pill navigation and floating cards, inspired by the LinkedIn-style reference. Trust, not hype, is the tone.

### 11.2 Color palette

| Role | Name | Hex |
|---|---|---|
| Primary | Trust Blue | `#2F6FEB` |
| Primary dark | Blue Dark | `#0B3FA0` |
| Primary mid | Blue Mid | `#A9CBFF` |
| Primary light | Blue Light | `#EAF2FF` |
| Authority | Deep Navy | `#0D1B2E` |
| Success | Green | `#1F8A5A` |
| Warning | Amber | `#D98C3F` |
| Error | Red | `#C24949` |
| Background | Soft White | `#F7F9FC` |
| Muted text | Gray | `#6B7280` |

Hero gradient: `linear-gradient(135deg, #EAF2FF 0%, #CFE3FF 45%, #A9CBFF 100%)`.
Check contrast: body text must meet WCAG AA (4.5:1). Use Deep Navy for small text where blue is marginal.

### 11.3 Typography
- Headlines: Poppins (SemiBold/Bold)
- UI body: Inter (Regular/Medium)
- Bangla: Hind Siliguri or Noto Sans Bengali (mandatory, not a fallback)
- Scale: display 32, h1 24, h2 18, h3 15, body 14, small 12, caption 11 (px)
- Radius: 6 / 12 / 20 / pill. Spacing base unit: 4px.

### 11.4 Voice and copy
- Warm, direct, like a trusted senior (bhaiya/apu). Never corporate.
- Banglish in chat, onboarding, and notifications. Formal Bangla or English for payments, receipts, and policy.
- Lead with the stuck moment: "Stuck on a topic? Get a teacher in minutes."

### 11.5 Key screens

| Screen | Must contain |
|---|---|
| Landing | Gradient hero, bold headline, one primary CTA, social proof, how it works (3 steps), teacher verification and safety section |
| Student home | Search by subject, tappable topic chips, "available now" teachers, wallet balance |
| Teacher card | Photo, verified badge, subject tags, rating plus count, price per session, availability dot |
| Teacher profile | Credentials, reviews with tags, reliability indicator, available slots |
| Booking confirm | Time, topic, price breakdown with platform fee shown separately, cancellation policy, first-session badge, refund line under the pay button |
| Wallet | Balance with transaction history always together, recharge button |
| Session room | Join countdown, recording indicator, whiteboard, photo share, report button |
| Post-session | Star rating plus tap tags, optional comment |
| Teacher dashboard | Availability editor, upcoming sessions, earnings with payout status, visible commission rate, score with reasons |
| Admin panel | Tutor approvals, report queue, dispute view with recording link, score adjustment with reason |

### 11.6 UX rules
1. Design mobile-first, one-handed, for patchy 3G and slow image loads.
2. Show price before any commitment step.
3. Repeat the verification badge everywhere a teacher appears.
4. Minimize typing: tap, photo, and voice over keyboard.
5. Make the first-session guarantee visible at the exact payment moment.
6. Never show a balance without its transaction history.
7. Never change price, commission, or terms silently. Show what changed and why.
8. Every score change shows its reason.
9. Full Bangla support is core infrastructure, not a later localization pass.

---

## 12. Safety, Privacy, and Compliance

- Student camera off by default. Photos restricted to academic content, auto-deleted, no teacher download.
- Recording with explicit consent. Restrict access, keep sensitive files behind signed URLs.
- NID images are sensitive: private storage, expiring URLs, admin-only access.
- Parent visibility: v1 manual (admin can share a tutor summary on request), full accounts later.
- Payments: bKash direct with sandbox first. Get advice on whether the collect-and-disburse model satisfies Bangladesh Bank rules before taking real money.
- Trade license is required for merchant onboarding. Start the application early because approval time can block launch.

---

## 13. Solo Roadmap (Realistic)

The original plan was 20 days with a partner. Working solo, plan for about 30-35 days and sequence tasks instead of running them in parallel.

| Phase | Focus |
|---|---|
| Week 1 | Finish auth, tutor application/approval, availability, search polish. Start trade license application |
| Week 2 | Wallet ledger, bKash sandbox checkout, booking with balance |
| Week 3 | Video session room, recording, session states, join timers |
| Week 4 | Ratings and tags, report flow, admin dispute tools, SMS notifications |
| Week 5 | End-to-end testing on real phones, bug fixes, staging vs production split |
| Beta | Launch to a warm list of students and 8-10 vetted teachers |

**Validation in parallel (small, timeboxed):**
- Watch study groups for real "I'm stuck" posts and DM the poster directly. Aim for 8-10 real attempts, not 30.
- Track: replied, still stuck, actually paid.
- Use a self-serve Google Form survey.
- Optionally pay someone hourly for outreach instead of giving equity.

**Beta launch checklist**
- At least 8-10 teachers onboarded with published availability
- bKash flow tested end to end with small real transactions
- You can walk a stranger through book, pay, join with zero confusion
- A warm list of 20-30 students ready on launch day
- Admin panel can resolve a dispute the same day

---

## 14. Costs

**One-time to reach beta (about 3,000-8,000 tk):** domain, hosting, trade license. bKash PGW has no published setup fee, but per-transaction fees are negotiated and must be confirmed directly.

**Monthly at beta scale (about 850-2,400 tk):** a small backend host, low-usage storage, free tiers for database, queue, video minutes, and monitoring where they fit.

Marketing is optional at beta because early users come from direct outreach.

---

## 15. Metrics That Matter

| Metric | Why |
|---|---|
| DM reply rate to paid conversion | Does a real stuck moment turn into money? |
| Repeat-booking rate (session 2) | The strongest signal that this is a business |
| Time from booking to teacher join | Is "instant" actually true? |
| Teacher on-time rate | Supply reliability |
| Refund and report rate | Quality problems |
| Average rating and tag mix | What is going wrong, not just that something is |
| Net margin per session | After bKash fees, discount, and video cost |

---

## 16. Key Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Free alternatives (Facebook, AI) win the "stuck" moment | Validate with real stuck-moment DMs. Compete on verified, human, accountable teaching |
| Not enough teachers online at the right time | Published slots, a few shift-based teachers, start narrow (one segment, one city) |
| Teacher quality hurts trust | Screening, probation, recordings, tags, human review |
| Off-platform leakage | Keep sessions on-platform, never share contact details |
| Payment or licensing issue | bKash direct, sandbox first, get advice before going live |
| Teacher distrust from unfair past experiences | Published terms, prompt payout, reasons for every score change |
| Solo burnout and scope creep | Keep the beta scope narrow, extend the timeline, use paid task help |
| Minor safety concerns | Camera policy, auto-deleted photos, recording, visible verification |

---

## 17. Open Decisions

1. Brand name is settled: **Learnix** (EduFlex was the previous working name).
2. Exact bKash fees for Checkout and Instant Payout.
3. Dispute buffer length before real payout (24 or 48 hours).
4. Whether every bad-session complaint gets a refund or only after a pattern.
5. First subjects to launch with (suggested: HSC Physics, Chemistry, Math).
6. Whether to bring on a part-time helper for outreach and support.

---

## 18. One-Page Summary

- **What:** On-demand tutoring, a verified teacher within minutes for one specific topic.
- **Who:** HSC/SSC students first, teachers who already tutor, parents who pay.
- **Why it wins:** It serves the "stuck right now" moment that tuition-matching platforms ignore, and treats teachers fairly.
- **How it earns:** About 20% commission on roughly 175 tk per 30-minute session (to be validated).
- **How it works:** Search, book, pay from wallet, live session, rate. Money moves through bKash Checkout and Instant Payout.
- **What makes it last:** A genuinely vetted teacher pool, transparent rules that never change silently, and a trustworthy first-session experience.
