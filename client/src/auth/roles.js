// What each role is called and where it lives in the app. The role itself always comes from the
// user object the API returned; nothing here decides who somebody is.
// `step` names the part of the main flow a screen serves; `built` says the screen exists. Since
// C10 and C11 every screen of the main flow, C1 to C11, is built.

export const ROLES = {
  executive: {
    label: 'Executive',
    home: '/executive',
    areas: [
      {
        to: '/executive/campaign',
        label: 'Manage campaign',
        step: 'C3',
        built: true,
        about: 'Edit, preview and publish the recruitment campaign.',
      },
      {
        to: '/executive/interview-setup',
        label: 'Interview setup',
        step: 'C4',
        built: true,
        about: 'Interviewers, their availability, rooms and the slot duration.',
      },
      {
        to: '/executive/applications',
        label: 'Applications',
        step: 'C7',
        built: true,
        about: 'Review applications, shortlist or reject them.',
      },
      {
        to: '/executive/schedule',
        label: 'Schedule',
        step: 'C8–C9',
        built: true,
        about: 'Generate, adjust and confirm the interview schedule.',
      },
      {
        to: '/executive/results',
        label: 'Results',
        step: 'C11',
        built: true,
        about: 'Record final decisions and publish the results.',
      },
    ],
  },
  applicant: {
    label: 'Applicant',
    home: '/applicant',
    areas: [
      {
        to: '/applicant/applications',
        label: 'My applications',
        step: 'C6',
        built: true,
        about: 'Follow each of your applications.',
      },
      {
        to: '/applicant/notifications',
        label: 'Notifications',
        step: 'C11',
        built: true,
        about: 'Messages about your final results.',
      },
    ],
  },
  interviewer: {
    label: 'Interviewer',
    home: '/interviewer',
    areas: [
      {
        to: '/interviewer/interviews',
        label: 'My interviews',
        step: 'C10',
        built: true,
        about: 'The interviews assigned to you, and their assessments.',
      },
    ],
  },
};

export const roleLabel = (role) => (ROLES[role] ? ROLES[role].label : role);
export const homeOf = (role) => (ROLES[role] ? ROLES[role].home : '/');
