import { parseFactoryFixture } from "../domain/packetSchema";

const sourceIdea =
  "Build an appointment booking application for a clinic that needs patients to book visits, staff to manage slots, and admins to review demand.";

export const demoFactoryFixture = parseFactoryFixture({
  project: {
    id: "medicare-ai",
    name: "MediCare AI",
    status: "healthy",
  },
  selectedPacketId: "tkt-auth-2fa",
  packets: [
    {
      id: "idea-booking-app",
      title: "Appointment Booking App",
      stage: "idea",
      sourceIdea,
      prdFragment:
        "Patients need a clear flow to book, reschedule, and cancel clinic appointments.",
      agentRole: "product-analyst",
      expectedFiles: ["docs/prd/appointment-booking.md"],
      avoidFiles: ["src/"],
      acceptanceCriteria: [
        "Raw idea is captured with user and business context.",
      ],
      testPlan: ["Review the idea packet against the original prompt."],
      integrationTestPlan: [
        "Confirm downstream packets reference this source idea.",
      ],
      conflictRisk: "low",
      dependencies: [],
      mergeConditions: ["Document packet generation is complete."],
      status: "expanding",
      activityLog: [
        {
          id: "act-idea-created",
          packetId: "idea-booking-app",
          timestamp: "2026-06-04T14:00:00.000Z",
          message: "Idea packet created",
          type: "created",
        },
      ],
    },
    {
      id: "doc-prd",
      title: "Clinic Booking PRD",
      stage: "documents",
      parentPacketId: "idea-booking-app",
      sourceIdea,
      prdFragment:
        "The booking product must support patients, clinic staff, and administrators.",
      agentRole: "product-analyst",
      expectedFiles: ["docs/prd/appointment-booking.md"],
      avoidFiles: ["src/components/"],
      acceptanceCriteria: [
        "PRD lists users, goals, constraints, and success criteria.",
      ],
      testPlan: ["Check PRD sections for patient, staff, and admin coverage."],
      integrationTestPlan: ["Planning packets map back to PRD sections."],
      conflictRisk: "low",
      dependencies: ["idea-booking-app"],
      mergeConditions: ["Requirements and user journeys are extracted."],
      status: "planned",
      activityLog: [
        {
          id: "act-doc-created",
          packetId: "doc-prd",
          timestamp: "2026-06-04T14:03:00.000Z",
          message: "PRD generated from source idea",
          type: "validated",
        },
      ],
    },
    {
      id: "plan-auth",
      title: "Authentication Work Cell",
      stage: "planning",
      parentPacketId: "doc-prd",
      sourceIdea,
      prdFragment:
        "Patients and staff need secure access with session management and optional 2FA.",
      agentRole: "architect",
      expectedFiles: ["src/auth/", "src/routes/login"],
      avoidFiles: ["src/calendar/", "src/payments/"],
      acceptanceCriteria: [
        "Authentication work is split into branch-sized ticket packets.",
      ],
      testPlan: ["Verify each auth ticket has ownership and dependencies."],
      integrationTestPlan: [
        "Auth tickets can merge before booking calendar work.",
      ],
      conflictRisk: "medium",
      dependencies: ["doc-prd"],
      mergeConditions: [
        "Auth tickets are independent from calendar implementation.",
      ],
      status: "planned",
      activityLog: [
        {
          id: "act-plan-auth",
          packetId: "plan-auth",
          timestamp: "2026-06-04T14:08:00.000Z",
          message: "Authentication planning cell split from PRD",
          type: "moved",
        },
      ],
    },
    {
      id: "tkt-auth-login",
      title: "Login Screen",
      stage: "tickets",
      parentPacketId: "plan-auth",
      sourceIdea,
      prdFragment:
        "Patients and staff need a clear login screen with validation and recovery links.",
      agentRole: "frontend-engineer",
      branchName: "feature/auth-login-screen",
      expectedFiles: [
        "src/auth/LoginScreen.tsx",
        "src/auth/LoginScreen.test.tsx",
      ],
      avoidFiles: ["src/calendar/", "src/payments/"],
      acceptanceCriteria: [
        "User can enter email and password and sees validation errors.",
      ],
      testPlan: [
        "Component test covers empty, invalid, and valid form states.",
      ],
      integrationTestPlan: ["Login route renders inside the app shell."],
      conflictRisk: "medium",
      dependencies: ["plan-auth"],
      mergeConditions: ["Typecheck, unit tests, and login smoke test pass."],
      status: "ticketed",
      activityLog: [
        {
          id: "act-login-ticketed",
          packetId: "tkt-auth-login",
          timestamp: "2026-06-04T14:13:00.000Z",
          message: "Login ticket ready for agent assignment",
          type: "validated",
        },
      ],
    },
    {
      id: "tkt-auth-2fa",
      title: "Add Two-Factor Authentication Flow",
      stage: "testing",
      parentPacketId: "plan-auth",
      sourceIdea,
      prdFragment:
        "Users can enable 2FA using email or an authenticator app during login.",
      agentRole: "security-engineer",
      branchName: "feature/auth-2fa",
      expectedFiles: [
        "src/auth/twoFactor.ts",
        "src/auth/TwoFactorSettings.tsx",
        "src/auth/twoFactor.test.ts",
      ],
      avoidFiles: ["src/calendar/", "src/payments/"],
      acceptanceCriteria: [
        "User can enroll, verify, and disable a second factor.",
        "Recovery path is explicit when verification fails.",
      ],
      testPlan: [
        "Unit tests cover valid token, invalid token, expired token, and disabled state.",
        "Component test covers enrollment and verification errors.",
      ],
      integrationTestPlan: [
        "Login smoke test covers 2FA challenge before session creation.",
      ],
      conflictRisk: "high",
      dependencies: ["tkt-auth-login"],
      mergeConditions: [
        "Security review approved.",
        "Auth regression tests pass.",
        "No calendar or payment files changed.",
      ],
      status: "testing",
      activityLog: [
        {
          id: "act-2fa-tests",
          packetId: "tkt-auth-2fa",
          timestamp: "2026-06-04T14:22:00.000Z",
          message: "Tests passed and packet moved to Testing",
          type: "reviewed",
        },
      ],
    },
    {
      id: "merged-auth-session",
      title: "Session Management Merged",
      stage: "merged",
      parentPacketId: "plan-auth",
      sourceIdea,
      prdFragment:
        "Session persistence and logout behavior are complete for the first auth slice.",
      agentRole: "reviewer",
      branchName: "feature/auth-session-management",
      expectedFiles: ["src/auth/session.ts", "src/auth/session.test.ts"],
      avoidFiles: ["src/calendar/", "src/payments/"],
      acceptanceCriteria: [
        "Sessions expire predictably and logout clears state.",
      ],
      testPlan: ["Regression tests cover expiry and logout."],
      integrationTestPlan: ["Auth smoke test passes after merge to main."],
      conflictRisk: "low",
      dependencies: ["tkt-auth-login"],
      mergeConditions: ["Merged into main with passing checks."],
      status: "merged",
      activityLog: [
        {
          id: "act-session-merged",
          packetId: "merged-auth-session",
          timestamp: "2026-06-04T14:30:00.000Z",
          message: "Session packet merged to main",
          type: "merged",
        },
      ],
    },
  ],
  activity: [
    {
      id: "feed-2fa",
      packetId: "tkt-auth-2fa",
      timestamp: "2026-06-04T14:22:00.000Z",
      message: "TKT-142 moved to Testing",
      type: "moved",
    },
    {
      id: "feed-session",
      packetId: "merged-auth-session",
      timestamp: "2026-06-04T14:30:00.000Z",
      message: "Session management merged to main",
      type: "merged",
    },
    {
      id: "feed-login",
      packetId: "tkt-auth-login",
      timestamp: "2026-06-04T14:13:00.000Z",
      message: "Login screen ticket created",
      type: "created",
    },
  ],
});
