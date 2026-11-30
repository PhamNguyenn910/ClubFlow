import { useEffect } from 'react';

/** Each screen sets its own title: "Sign in | ClubFlow". */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ClubFlow` : 'ClubFlow';
  }, [title]);
}
