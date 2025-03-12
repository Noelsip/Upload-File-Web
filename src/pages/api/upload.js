import { google } from "googleapis";
import multer from "multer";
import { promisify } from "util";
import fs from "fs";
import path from "path";

// Konfigurasi multer untuk menyimpan file sementara di server
const upload = multer({ dest: "/tmp" });

export const config = {
  api: {
    bodyParser: false, // Matikan bodyParser agar bisa menggunakan multer
  },
};

// Middleware untuk menangani unggahan file dengan multer
const uploadMiddleware = promisify(upload.single("file"));

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    // Jalankan middleware multer untuk menangani file
    await uploadMiddleware(req, res);

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Inisialisasi Google Drive API
    const auth = new google.auth.GoogleAuth({
      keyFile: path.join(process.cwd(), "credentials.json"), // Pastikan file ini ada
      scopes: ["https://www.googleapis.com/auth/drive.file"],
    });

    const drive = google.drive({ version: "v3", auth });

    // Baca file yang diunggah
    const filePath = req.file.path;
    const fileMetadata = {
      name: req.file.originalname,
      parents: ["1UQ3SvHCWpo_KNGJPfZtN5iW1cDg-d8o0"], // Ganti dengan Folder ID di Google Drive
    };

    const media = {
      mimeType: req.file.mimetype,
      body: fs.createReadStream(filePath),
    };

    // Upload file ke Google Drive
    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: "id",
    });

    // Hapus file sementara setelah diunggah
    fs.unlinkSync(filePath);

    return res.status(200).json({ fileId: response.data.id, message: "Upload successful" });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: "Upload failed", error: error.message });
  }
}
