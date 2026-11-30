// Builds the in-memory state of the mock from mock/data/. Nothing is ever written back: every
// change lives in memory and is gone when the server restarts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dayAfter, startOfDay } from './clock.mjs';

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));

/** A campaign configuration with its keys in one fixed order, so two of them can be compared. */
export const canonicalConfig = (c) => ({
  name: c.name,
  club: c.club,
  description: c.description,
  instructions: c.instructions,
  opensOn: c.opensOn,
  closesOn: c.closesOn,
  interviewDate: c.interviewDate,
  positions: c.positions.map((p) => ({
    id: p.id, department: p.department, title: p.title, quota: p.quota, description: p.description, requirements: p.requirements,
  })),
  availabilityWindows: c.availabilityWindows.map((w) => ({ id: w.id, startTime: w.startTime, endTime: w.endTime })),
});

/**
 * @param {'default'|'clean'} fixture
 * @returns the state object every endpoint module reads and changes
 */
export function loadState(fixture) {
  const users = readJson('accounts.json');
  const rooms = readJson('rooms.json');
  const fx = readJson(`fixture-${fixture}.json`);
  const userById = new Map(users.map((u) => [u.id, u]));

  const published = fx.campaign.published ? canonicalConfig(fx.campaign.published) : null;
  const campaign = {
    id: fx.campaign.id,
    published,
    // The working copy starts equal to the published version unless the fixture gives its own.
    draft: canonicalConfig(fx.campaign.workingCopy || fx.campaign.published),
    savedAt: fx.campaign.savedAt,
    publishedAt: fx.campaign.publishedAt,
    // The effective closing instant (README 5.2). Written only by a publication or an early close.
    closesAt: published ? startOfDay(dayAfter(published.closesOn)) : null,
    closedEarly: false,
    nextPositionNumber: fx.campaign.nextPositionNumber,
    nextWindowNumber: fx.campaign.nextWindowNumber,
  };

  // Every interviewer account is part of the setup; the fixture says what each one is assigned.
  const assigned = new Map(fx.interviewSetup.interviewers.map((i) => [i.id, i]));
  const setup = {
    slotMinutes: fx.interviewSetup.slotMinutes,
    roomIds: [...fx.interviewSetup.selectedRoomIds],
    interviewers: users
      .filter((u) => u.role === 'interviewer')
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .map((u) => ({ id: u.id, positionIds: [...(assigned.get(u.id)?.positionIds || [])], availability: (assigned.get(u.id)?.availability || []).map((x) => ({ ...x })) })),
  };

  const applications = fx.applications.map((a) => {
    const u = userById.get(a.userId);
    const cv = fs.readFileSync(path.join(DATA_DIR, a.cvFile));
    return {
      id: a.id,
      userId: a.userId,
      positionId: a.positionId,
      submittedAt: a.submittedAt,
      fullName: u.fullName,
      studentId: u.studentId,
      faculty: u.faculty,
      email: u.email,
      phone: u.phone,
      motivation: a.motivation,
      availabilityWindowIds: [...a.availabilityWindowIds],
      cvFileName: path.basename(a.cvFile),
      cvSizeBytes: cv.length,
      cv,
      screening: { ...a.screening },
      interview: null, // set when the schedule is confirmed
      decision: null,
      decidedAt: null,
    };
  });

  return {
    users,
    rooms,
    campaign,
    setup,
    applications,
    nextApplicationNumber: fx.nextApplicationNumber,
    schedule: {
      state: fx.schedule.state, // none | draft | confirmed
      // The time window of the last generation; null until a draft is generated.
      window: fx.schedule.windowStart ? { windowStart: fx.schedule.windowStart, windowEnd: fx.schedule.windowEnd } : null,
      generatedAt: fx.schedule.generatedAt,
      savedAt: fx.schedule.savedAt,
      confirmedAt: null,
      assignments: structuredClone(fx.schedule.assignments), // applicationId -> { startTime, interviewerId, roomId }
    },
    results: { publishedAt: null },
    notifications: [],
    nextNotificationNumber: 1,
  };
}

// ---------------------------------------------------------------- lookups used everywhere

export const userOf = (S, id) => S.users.find((u) => u.id === id);
export const roomOf = (S, id) => S.rooms.find((r) => r.id === id);
export const applicationOf = (S, id) => S.applications.find((a) => a.id === id);
/** A position of the published campaign. */
export const positionOf = (S, id) => S.campaign.published?.positions.find((p) => p.id === id);
/** Submission time, then id: the order of lists and of First-Fit. */
export const bySubmission = (a, b) => (a.submittedAt < b.submittedAt ? -1 : a.submittedAt > b.submittedAt ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
export const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
export const confirmed = (S) => S.schedule.state === 'confirmed';
