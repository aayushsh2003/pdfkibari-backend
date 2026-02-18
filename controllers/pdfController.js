import fs from "fs";
import path from "path";
import { PDFDocument } from "pdf-lib";
import archiver from "archiver";
import sharp from "sharp";
import pdf from "pdf-poppler";
import { exec } from "child_process";


// export const mergePDFs = async (req, res) => {
//   try {
//     const files = req.files;
//     const pageSelections = JSON.parse(req.body.pages);

//     if (!files || files.length === 0) {
//       return res.status(400).json({ message: "No PDFs uploaded" });
//     }

//     const mergedPdf = await PDFDocument.create();

//     for (let i = 0; i < files.length; i++) {
//       const file = files[i];
//       const selectedPages = pageSelections[i];

//       const pdfBytes = fs.readFileSync(file.path);

//       const pdf = await PDFDocument.load(pdfBytes, {
//         ignoreEncryption: true,
//       });

//       // copy only selected pages
//       const pages = await mergedPdf.copyPages(pdf, selectedPages.map(p => p - 1));

//       pages.forEach(page => mergedPdf.addPage(page));

//       fs.unlinkSync(file.path);
//     }

//     const mergedBytes = await mergedPdf.save();

//     const outputPath = `outputs/merged-${Date.now()}.pdf`;
//     fs.writeFileSync(outputPath, mergedBytes);

//     res.download(outputPath, "merged.pdf", () => {
//       if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Selective merge failed" });
//   }
// };

// http://localhost:5000/api/pdf/merge



export const mergePDFs = async (req, res) => {
  try {
    const files = req.files;

    if (!files || files.length < 2) {
      return res.status(400).json({
        message: "Upload at least 2 PDFs"
      });
    }

    // Create new PDF
    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const pdfBytes = fs.readFileSync(file.path);

      const pdf = await PDFDocument.load(pdfBytes);

      const copiedPages = await mergedPdf.copyPages(
        pdf,
        pdf.getPageIndices()
      );

      copiedPages.forEach(page => mergedPdf.addPage(page));

      // delete uploaded temp file
      fs.unlinkSync(file.path);
    }

    // Save merged file
    const mergedBytes = await mergedPdf.save();

    const outputPath = `outputs/merged-${Date.now()}.pdf`;
    fs.writeFileSync(outputPath, mergedBytes);

    res.download(outputPath, "merged.pdf", () => {
      if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    });

  } catch (error) {
    console.error("Merge error:", error);
    res.status(500).json({ error: "Merge failed" });
  }
};

export const splitPDF = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const pdfBytes = fs.readFileSync(file.path);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const totalPages = pdfDoc.getPageCount();

    const zipPath = path.join("outputs", `split-${Date.now()}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    archive.pipe(output);

    archive.on("error", (err) => {
      console.error("Archive error:", err);
      res.status(500).send("Error creating zip");
    });

    for (let i = 0; i < totalPages; i++) {
      const newPdf = await PDFDocument.create();
      const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
      newPdf.addPage(copiedPage);

      const pdfBytesNew = await newPdf.save();

      // FIX: convert Uint8Array → Buffer
      const buffer = Buffer.from(pdfBytesNew);

      archive.append(buffer, { name: `page-${i + 1}.pdf` });
    }

    await archive.finalize();

    fs.unlinkSync(file.path);

    output.on("close", () => {
      res.download(zipPath);
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "PDF split failed" });
  }
};
// http://localhost:5000/api/pdf/split


export const imagesToPDF = async (req, res) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ message: "No images uploaded" });
    }

    const pdfDoc = await PDFDocument.create();

    for (const file of files) {

      // convert image to PNG buffer (important for pdf-lib)
      const imageBuffer = await sharp(file.path)
        .png()
        .toBuffer();

      const image = await pdfDoc.embedPng(imageBuffer);

      const { width, height } = image.scale(1);

      // create page same size as image
      const page = pdfDoc.addPage([width, height]);

      page.drawImage(image, {
        x: 0,
        y: 0,
        width,
        height,
      });

      // delete uploaded image
      fs.unlinkSync(file.path);
    }

    const pdfBytes = await pdfDoc.save();

    const outputPath = path.join(
      "outputs",
      `images-${Date.now()}.pdf`
    );

    fs.writeFileSync(outputPath, pdfBytes);

    res.download(outputPath);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Image to PDF failed" });
  }
};
// http://localhost:5000/api/pdf/images-to-pdf


export const pdfToImages = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No PDF uploaded" });
    }

    const outputDir = `outputs/img-${Date.now()}`;
    fs.mkdirSync(outputDir, { recursive: true });

    let options = {
      format: "png",
      out_dir: outputDir,
      out_prefix: "page",
      page: null
    };

    await pdf.convert(file.path, options);

    // zip images
    const zipPath = `${outputDir}.zip`;
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    archive.pipe(output);

    const files = fs.readdirSync(outputDir);

    files.forEach(fileName => {
      const filePath = path.join(outputDir, fileName);
      archive.file(filePath, { name: fileName });
    });

    await archive.finalize();

    fs.unlinkSync(file.path);

    output.on("close", () => {
      res.download(zipPath);
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "PDF to images failed" });
  }
};
// http://localhost:5000/api/pdf/pdf-to-images



export const compressPDF = async (req, res) => {
  try {
    const file = req.file;
    const level = req.body.level || "medium";

    if (!file) {
      return res.status(400).json({ message: "No PDF uploaded" });
    }

    // Ghostscript settings
    let quality;

    if (level === "low") quality = "/prepress";      // best quality
    else if (level === "medium") quality = "/ebook"; // balanced
    else quality = "/screen";                         // max compression

    const inputPath = file.path;
    const outputPath = `outputs/compressed-${Date.now()}.pdf`;

    const command = `gswin64c -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=${quality} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${inputPath}"`;

    exec(command, (error) => {

      if (error) {
        console.error(error);
        return res.status(500).json({ error: "Compression failed" });
      }

      fs.unlinkSync(inputPath);

      res.download(outputPath, "compressed.pdf", () => {
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
      });
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Compression error" });
  }
};

// http://localhost:5000/api/pdf/compress

export const protectPDF = async (req, res) => {
  try {
    const file = req.file;
    const { password } = req.body;

    if (!file || !password) {
      return res.status(400).json({ message: "PDF and password required" });
    }

    const inputPath = file.path;
    const outputPath = `outputs/protected-${Date.now()}.pdf`;

    // Ghostscript encryption command
    const command = `gswin64c -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dNOPAUSE -dQUIET -dBATCH -sOwnerPassword=${password} -sUserPassword=${password} -sOutputFile="${outputPath}" "${inputPath}"`;

    exec(command, (error) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to protect PDF" });
      }

      fs.unlinkSync(inputPath);

      res.download(outputPath, "protected.pdf", () => {
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
      });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Protection failed" });
  }
};
// http://localhost:5000/api/pdf/protect

export const unlockPDF = async (req, res) => {
  try {
    const file = req.file;
    const { password } = req.body;

    if (!file || !password) {
      return res.status(400).json({
        message: "PDF and password required"
      });
    }

    const inputPath = file.path;
    const outputPath = `outputs/unlocked-${Date.now()}.pdf`;

    // IMPORTANT: quoting paths fixes Windows issues
    const command = `gswin64c -q -dNOPAUSE -dBATCH -sDEVICE=pdfwrite -sPDFPassword=${password} -sOutputFile="${outputPath}" "${inputPath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.log("Ghostscript error:", stderr);
        return res.status(401).json({
          error: "Wrong password or encrypted PDF not supported"
        });
      }

      // delete uploaded locked file
      if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);

      res.download(outputPath, "unlocked.pdf", () => {
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
      });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unlock failed" });
  }
};
// http://localhost:5000/api/pdf/unlock

