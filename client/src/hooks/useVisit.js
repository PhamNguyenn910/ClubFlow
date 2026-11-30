import { useLocation } from 'react-router-dom';

/**
 * A value that changes on every navigation to the current address, also when the link of the
 * screen that is already shown is pressed again: React Router gives every navigation, push or
 * replace, a new location key.
 *
 * The read-only screens that a navigation link leads to (the public campaign, My applications,
 * Notifications, My interviews) put it among the deps of their data, so pressing their link while
 * they are shown reads the API again instead of showing what was read before: another person may
 * have changed it in the meantime (a published campaign, a shortlisting, the confirmed schedule,
 * the published results). Screens that hold unsaved work do not use it, because a new load would
 * replace that work.
 */
export const useVisit = () => useLocation().key;
