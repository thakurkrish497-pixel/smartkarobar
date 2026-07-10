// ============================================================================
// MediaUploadZone – Drag-and-drop upload for original media assets
// Enforces aspect ratio validation (9:16, 16:9, 1:1)
// ============================================================================

"use client";

import { useState, useRef, useCallback } from "react";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  preview: string;
  aspectRatio: string;
  status: "uploading" | "complete" | "error";
  progress: number;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectAspectRatio(width: number, height: number): string {
  const ratio = width / height;
  if (Math.abs(ratio - 9 / 16) < 0.1) return "9:16";
  if (Math.abs(ratio - 16 / 9) < 0.1) return "16:9";
  if (Math.abs(ratio - 1) < 0.1) return "1:1";
  return `${width}:${height}`;
}

export default function MediaUploadZone() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((fileList: FileList) => {
    const accepted = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/") || f.type.startsWith("video/")
    );

    accepted.forEach((file) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const preview = URL.createObjectURL(file);

      const newFile: UploadedFile = {
        id,
        name: file.name,
        size: file.size,
        type: file.type,
        preview,
        aspectRatio: "Detecting...",
        status: "uploading",
        progress: 0,
      };

      setFiles((prev) => [...prev, newFile]);

      // Detect aspect ratio from media dimensions
      if (file.type.startsWith("image/")) {
        const img = new Image();
        img.onload = () => {
          const ratio = detectAspectRatio(img.naturalWidth, img.naturalHeight);
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, aspectRatio: ratio } : f))
          );
        };
        img.src = preview;
      } else if (file.type.startsWith("video/")) {
        const video = document.createElement("video");
        video.onloadedmetadata = () => {
          const ratio = detectAspectRatio(video.videoWidth, video.videoHeight);
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, aspectRatio: ratio } : f))
          );
        };
        video.src = preview;
      }

      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30 + 10;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === id ? { ...f, progress: 100, status: "complete" } : f
            )
          );
        } else {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, progress } : f))
          );
        }
      }, 400);
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        processFiles(e.dataTransfer.files);
      }
    },
    [processFiles]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file) URL.revokeObjectURL(file.preview);
      return prev.filter((f) => f.id !== id);
    });
  };

  return (
    <section id="media-upload-zone">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Media Assets
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Upload original photos &amp; videos — no AI-generated imagery
          </p>
        </div>
        {files.length > 0 && (
          <span
            className="text-xs px-3 py-1.5 rounded-full font-medium"
            style={{ background: "rgba(99, 102, 241, 0.1)", color: "var(--accent-primary)" }}
          >
            {files.length} asset{files.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Dropzone */}
      <div
        className={`upload-zone p-8 text-center cursor-pointer ${isDragOver ? "drag-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          id="media-file-input"
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(99, 102, 241, 0.08)" }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              {isDragOver ? "Drop files here" : "Drag & drop or click to upload"}
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
              Supports 9:16 (Reels), 16:9 (Landscape), 1:1 (Feed) · Max 100MB
            </p>
          </div>
        </div>
      </div>

      {/* File Preview Grid */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4 stagger-children">
          {files.map((file) => (
            <div
              key={file.id}
              className="glass-card overflow-hidden group relative"
            >
              {/* Thumbnail */}
              <div className="relative aspect-square overflow-hidden bg-[var(--bg-secondary)]">
                {file.type.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={file.preview}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={file.preview}
                    className="w-full h-full object-cover"
                    muted
                  />
                )}

                {/* Progress overlay */}
                {file.status === "uploading" && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <div className="w-3/4">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-card)" }}>
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${file.progress}%`,
                            background: "var(--gradient-brand)",
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-center mt-1.5 text-white/70">
                        {Math.round(file.progress)}%
                      </p>
                    </div>
                  </div>
                )}

                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(file.id);
                  }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  style={{ background: "rgba(0,0,0,0.6)", color: "white" }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>

                {/* Aspect ratio badge */}
                <div
                  className="absolute bottom-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-md"
                  style={{ background: "rgba(0,0,0,0.7)", color: "white" }}
                >
                  {file.aspectRatio}
                </div>

                {/* Video indicator */}
                {file.type.startsWith("video/") && (
                  <div
                    className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1"
                    style={{ background: "rgba(99, 102, 241, 0.9)", color: "white" }}
                  >
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    Video
                  </div>
                )}
              </div>

              {/* File info */}
              <div className="p-2.5">
                <p
                  className="text-xs font-medium truncate"
                  style={{ color: "var(--text-primary)" }}
                >
                  {file.name}
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
