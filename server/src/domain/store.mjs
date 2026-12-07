export const canonicalConfig = (c) => ({
  name: c.name,
  club: c.club,
  description: c.description,
  instructions: c.instructions,
  opensOn: c.opensOn,
  closesOn: c.closesOn,
  interviewDate: c.interviewDate,
  positions: c.positions.map((p) => ({
    id: p.id,
    department: p.department,
    title: p.title,
    quota: p.quota,
    description: p.description,
    requirements: p.requirements,
  })),
  availabilityWindows: c.availabilityWindows.map((w) => ({
    id: w.id,
    startTime: w.startTime,
    endTime: w.endTime,
  })),
});
export const userOf = (S, id) => S.users.find((u) => u.id === id);
export const roomOf = (S, id) => S.rooms.find((r) => r.id === id);
export const applicationOf = (S, id) => S.applications.find((a) => a.id === id);
/** A position of the published campaign. */
export const positionOf = (S, id) => S.campaign.published?.positions.find((p) => p.id === id);
/** Submission time, then id: the order of lists and of First-Fit. */
export const bySubmission = (a, b) =>
  a.submittedAt < b.submittedAt
    ? -1
    : a.submittedAt > b.submittedAt
      ? 1
      : a.id < b.id
        ? -1
        : a.id > b.id
          ? 1
          : 0;
export const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
export const confirmed = (S) => S.schedule.state === 'confirmed';
