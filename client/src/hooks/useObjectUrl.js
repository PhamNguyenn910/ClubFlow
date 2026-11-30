import { useEffect, useState } from 'react';

/**
 * A temporary address for a Blob, for showing a fetched PDF in the page. The address is freed
 * when the Blob changes and when the component goes away.
 */
export function useObjectUrl(blob) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return undefined;
    }
    const created = URL.createObjectURL(blob);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [blob]);
  return url;
}
