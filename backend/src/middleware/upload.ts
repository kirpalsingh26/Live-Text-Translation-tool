import multer from "multer";

const allowedMime = new Set(["audio/webm", "audio/wav", "audio/mpeg", "audio/mp3"]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMime.has(file.mimetype)) {
      cb(new Error("Unsupported audio format"));
      return;
    }
    cb(null, true);
  }
});
