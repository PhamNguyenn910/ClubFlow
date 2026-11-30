// Protected files (CVs, CSV exports) are fetched with api.getFile and handled as Blobs. They are
// never opened as a bare link, because a link cannot carry the Authorization header.

/** Saves a fetched file under a name, then frees the temporary address again. */
export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || 'download';
  document.body.append(link);
  link.click();
  link.remove();
  // The browser has started the download by the next task; the address is no longer needed.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** 44542 -> "43.5 KB", 5242880 -> "5.0 MB": sizes in the units of the 5 MB limit (1 MB = 1024 × 1024 bytes). */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} ${bytes === 1 ? 'byte' : 'bytes'}`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
