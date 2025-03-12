"use client";
import { useState } from "react";

const FileUpload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile && ["application/pdf", "image/jpeg", "image/jpg", "image/png"].includes(selectedFile.type)) {
      setFile(selectedFile);
      setMessage("");
    } else {
      setMessage("Hanya file PDF, JPG, dan JPEG yang diperbolehkan.");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Silakan pilih file terlebih dahulu.");
      return;
    }

    setUploading(true);
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setProgress(100);
        setMessage("✅ Upload berhasil!");
      } else {
        setMessage("❌ Upload gagal: " + result.message);
      }
    } catch (error) {
      setMessage("❌ Terjadi kesalahan: " + error.message);
    }

    setUploading(false);
  };

  return (
    <div className="upload-container">
      <h2 className="upload-title">Pengumpulan File Tugas</h2>

      {/* Area Drag & Drop */}
      <label className="upload-box">
        <input type="file" accept=".pdf,.jpg,.jpeg" className="hidden" onChange={handleFileChange} />
        <p>{file ? file.name : "Klik atau seret file ke sini"}</p>
      </label>

      {message && <p className={`message ${message.includes("✅") ? "success" : "error"}`}>{message}</p>}

      {/* Tombol Upload */}
      <button onClick={handleUpload} disabled={uploading} className="upload-button">
        {uploading ? "Mengunggah..." : "Upload File"}
      </button>

      {/* Progress Bar */}
      {uploading && (
        <div className="progress-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
