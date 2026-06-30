import React, { useRef, useState } from "react";
import { AlertCircle, FileText, Trash2, UploadCloud } from "lucide-react";

const formatFileSize = (bytes) => {
  if (!bytes) return "";
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function FileUpload({ onFileSelect, selectedFile, error }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateAndSelectFile = (file) => {
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      onFileSelect(null, "Please upload a valid PDF file.");
      return;
    }

    onFileSelect(file, null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSelectFile(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const removeFile = (e) => {
    e.stopPropagation();
    onFileSelect(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex h-full flex-col">
      <button
        type="button"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={handleButtonClick}
        className={`group relative flex min-h-[218px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center outline-none transition duration-200 focus:ring-4 focus:ring-primaryBlue/10 ${
          isDragActive
            ? "border-primaryBlue/70 bg-primaryBlue/10 shadow-inner shadow-primaryBlue/10"
            : selectedFile
              ? "border-emerald-400/30 bg-emerald-400/5"
              : error
                ? "border-dangerRed/50 bg-dangerRed/5"
                : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-950"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInputChange}
          className="hidden"
        />

        {selectedFile ? (
          <>
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
              <FileText className="h-7 w-7" />
            </div>
            <p className="max-w-full truncate text-sm font-semibold text-zinc-100">
              {selectedFile.name}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              PDF selected, {formatFileSize(selectedFile.size)}
            </p>
            <span className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              Ready for analysis
            </span>
          </>
        ) : (
          <>
            <div
              className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border transition ${
                isDragActive
                  ? "border-primaryBlue/35 bg-primaryBlue/15 text-blue-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 group-hover:border-zinc-700 group-hover:text-zinc-200"
              }`}
            >
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-zinc-100">
              Drop your PDF here, or browse
            </p>
            <p className="mt-2 max-w-xs text-xs leading-5 text-textMuted">
              PDF resumes only. Keep the file clear, text-based, and under your browser upload limit.
            </p>
          </>
        )}
      </button>

      <div className="mt-3 flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-panelBorder pt-3">
        {selectedFile ? (
          <>
            <div className="min-w-0 text-xs text-textMuted">
              <span className="block truncate text-zinc-300">{selectedFile.name}</span>
              <span>{formatFileSize(selectedFile.size)}</span>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dangerRed/25 bg-dangerRed/5 px-2.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-dangerRed/10 focus:outline-none focus:ring-2 focus:ring-dangerRed/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </>
        ) : (
          <span className="text-xs text-textMuted">Waiting for resume PDF.</span>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-dangerRed/15 bg-dangerRed/5 p-3 text-xs text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
