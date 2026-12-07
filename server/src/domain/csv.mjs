const csvLine = (values) =>
  `${values.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')}\r\n`;
/** UTF-8 with a byte-order mark, every value quoted, CRLF line ends. `rows` is null in empty mode. */
export const csv = (header, rows) =>
  Buffer.from(`\uFEFF${csvLine(header)}${(rows || []).map(csvLine).join('')}`, 'utf8');
