import multer from 'multer';
import { invalidBody } from './domain/http.mjs';

// The contract reports the actual byte count for its 6 MiB rejection example.
// Bound transport buffering separately from the 5 MiB business limit.
const upload = multer({
  storage: multer.memoryStorage(),
  // Browsers send the name of a file as UTF-8 bytes; read as Latin-1, the default, "Nguyễn" breaks.
  defParamCharset: 'utf8',
  limits: {
    fileSize: 6 * 1024 * 1024 + 1,
    files: 2,
    fields: 30,
    parts: 32,
    fieldSize: 16 * 1024,
  },
}).array('cv', 2);

export function multipart(req, res, next) {
  upload(req, res, (error) => {
    if (error)
      return next(invalidBody('The request is too large or the multipart form is invalid.'));
    if (req.is('multipart/form-data')) {
      const texts = new Map(
        Object.entries(req.body).map(([k, v]) => [
          k,
          (Array.isArray(v) ? v : [v]).filter((x) => typeof x === 'string'),
        ]),
      );
      const files = new Map([
        ['cv', req.files.map((f) => ({ filename: f.originalname, data: f.buffer }))],
      ]);
      req.applicationForm = { texts, files };
    }
    next();
  });
}
