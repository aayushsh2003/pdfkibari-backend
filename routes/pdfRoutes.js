import express from "express";
import multer from "multer";
import {
  mergePDFs,
  splitPDF,
  imagesToPDF,
  pdfToImages,
  compressPDF,
  protectPDF,
  unlockPDF
} from "../controllers/pdfController.js";

const router = express.Router();

/* ================= Multer Configuration ================= */

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB max upload
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error("Only PDF and Image files are allowed"));
    }

    cb(null, true);
  }
});

/* ================= PDF ROUTES ================= */

// Merge multiple PDFs
router.post("/merge", upload.array("files", 50), mergePDFs);

// Split PDF into individual pages
router.post("/split", upload.single("file"), splitPDF);

// Convert Images → PDF
router.post("/images-to-pdf", upload.array("images", 20), imagesToPDF);

// Convert PDF → Images
router.post("/pdf-to-images", upload.single("file"), pdfToImages);

// Compress PDF
router.post("/compress", upload.single("file"), compressPDF);

// Add password to PDF
router.post("/protect", upload.single("file"), protectPDF);

// Remove password from PDF
router.post("/unlock", upload.single("file"), unlockPDF);

export default router;
