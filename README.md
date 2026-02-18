# 📦 PDF Ki Bari — Backend API

This repository contains the backend server for **PDF Ki Bari**, an online PDF utility platform that allows users to process PDFs directly in the browser.

The backend handles all heavy operations such as PDF merging, splitting, compression, image extraction, and document generation.

🌐 **Frontend Live:** https://pdfkibari.vercel.app
⚙️ **Backend API:** https://pdfkibari-api.onrender.com

---

## ✨ Features

### PDF Processing

* Merge multiple PDF files
* Split PDF into individual pages (ZIP)
* Compress PDF with quality levels
* Convert Images → PDF
* Convert PDF → Images (JPG)

### File Handling

* Secure file upload using Multer
* Temporary file storage
* Automatic cleanup after download

### Performance

* Streamed file downloads
* ZIP generation using Archiver
* Ghostscript-powered compression and image extraction

---

## 🧰 Tech Stack

* **Node.js**
* **Express.js**
* **Multer** – file upload handling
* **pdf-lib** – PDF manipulation
* **Archiver** – ZIP generation
* **Ghostscript** – compression & page image extraction
* **CORS** – frontend communication

---

## 📁 Project Structure

```
pdfkibari-backend
│
├── controllers
│   └── pdfController.js
│
├── routes
│   └── pdfRoutes.js
│
├── uploads/        (temporary input files)
├── outputs/        (generated files)
│
├── server.js
└── package.json
```

---

## ⚙️ Local Installation

### 1️⃣ Clone Repository

```bash
git clone https://github.com/<your-username>/pdfkibari-backend.git
cd pdfkibari-backend
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Install Ghostscript (IMPORTANT)

The project requires **Ghostscript**.

#### Windows

Download:
https://ghostscript.com/releases/gsdnld.html

After installing, add to PATH:

```
C:\Program Files\gs\gs10.0.0\bin
```

#### Linux (Ubuntu)

```bash
sudo apt update
sudo apt install ghostscript
```

---

### 4️⃣ Run Server

```bash
npm run dev
```

Server runs on:

```
http://localhost:5000
```

---

## 📡 API Endpoints

| Method | Endpoint               | Description             |
| ------ | ---------------------- | ----------------------- |
| POST   | /api/pdf/merge         | Merge PDFs              |
| POST   | /api/pdf/split         | Split PDF into pages    |
| POST   | /api/pdf/compress      | Compress PDF            |
| POST   | /api/pdf/images-to-pdf | Convert images to PDF   |
| POST   | /api/pdf/pdf-to-images | Extract pages as images |

---

## 📤 Request Format

### Merge PDFs

```
multipart/form-data
files: multiple PDF files
```

### Split PDF

```
file: single PDF
```

### Compress PDF

```
file: single PDF
level: low / medium / high
```

### Images → PDF

```
images: multiple image files
```

### PDF → Images

```
file: single PDF
```

---

## 🚀 Deployment (Render)

### Build Command

```
apt-get update && apt-get install -y ghostscript && npm install
```

### Start Command

```
npm start
```

Environment Variable:

```
PORT=10000
```

---

## 🧹 File Cleanup

The server automatically deletes:

* uploaded temporary files
* generated files after download

This prevents storage overflow in production hosting.

---

## 🔒 Security Notes

* File types restricted to PDF and images
* Temporary storage only
* No persistent user data stored

---

## 👨‍💻 Author

**Aayush Sharma**
Full-Stack Developer

GitHub: https://github.com/aayushsh2003

---

## 📜 License

MIT License