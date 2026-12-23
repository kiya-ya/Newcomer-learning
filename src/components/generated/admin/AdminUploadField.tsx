import { useId, useRef, useState } from "react";
import { FaImage, FaSpinner, FaTimes, FaUpload, FaVideo } from "react-icons/fa";
import { useStorage } from "wxz-web-builder-react-components/supabase";
import { supabase } from "@/lib/supabase";
import { adminInputClass, adminButtonSecondary } from "./adminUi";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 200 * 1024 * 1024;

function safeFileName(name: string): string {
  const cleaned = name.replace(/[^\w.-]+/g, "_").replace(/_+/g, "_");
  return cleaned.slice(-80) || "file";
}

export function AdminUploadField({
  kind,
  value,
  disabled,
  onChange,
}: {
  kind: "image" | "video";
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const { upload, getPublicUrl, uploadState } = useStorage(supabase, "images", {
    defaultCacheControl: "31536000",
    defaultUpsert: false,
  });

  const isImage = kind === "image";

  const pick = async (file: File) => {
    setError("");
    const limit = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
    if (file.size > limit) {
      setError(isImage ? "图片不能超过 8MB" : "视频不能超过 200MB");
      return;
    }
    const typeOk = isImage ? file.type.startsWith("image/") : file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    if (!typeOk) {
      setError(isImage ? "请选择图片文件" : "请选择 MP4、WebM 或 MOV 视频");
      return;
    }

    setUploading(true);
    try {
      const path = `admin/${isImage ? "covers" : "videos"}/${Date.now()}_${safeFileName(file.name)}`;
      const result = await upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type || (isImage ? "image/jpeg" : "video/mp4"),
        upsert: false,
      });
      if (!result.success) {
        setError(result.error || "上传失败，请稍后重试");
        return;
      }
      const url = result.url || getPublicUrl(result.path || path);
      if (!url) {
        setError("上传成功但未获取到访问地址，请重试");
        return;
      }
      onChange(url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "上传失败，请稍后重试");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          className={`${adminInputClass} min-w-0`}
          value={value}
          placeholder={isImage ? "上传后自动填入，也可粘贴图片地址" : "上传后自动填入，也可粘贴视频地址"}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled || uploading}
        />
        <button
          type="button"
          className={`${adminButtonSecondary} shrink-0 !px-3`}
          onClick={() => inputRef.current?.click()}
          disabled={disabled || uploading}
        >
          {uploading ? <FaSpinner className="animate-spin" aria-hidden="true" /> : <FaUpload aria-hidden="true" />}
          {uploading ? "上传中" : isImage ? "上传封面" : "上传视频"}
        </button>
      </div>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        className="hidden"
        accept={isImage ? "image/*" : "video/mp4,video/webm,video/quicktime,video/*"}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void pick(file);
        }}
      />

      {uploading ? (
        <div className="flex items-center gap-2 text-[12px] text-content-mid">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F0E3E7]">
            <span className="block h-full bg-brand transition-all" style={{ width: `${Math.max(8, uploadState.progress)}%` }} />
          </span>
          <span className="tabular-nums">{uploadState.progress}%</span>
        </div>
      ) : null}

      {error ? <p className="text-[12px] text-magenta">{error}</p> : null}

      {value ? (
        <div className="relative overflow-hidden rounded-[10px] border border-[#EADDE1] bg-[#FBF7F8]">
          {isImage ? (
            <img src={value} alt="封面预览" className="aspect-video w-full max-w-[320px] object-cover" />
          ) : (
            <video src={value} controls preload="metadata" className="max-h-[260px] w-full rounded-[10px] bg-black" />
          )}
          <button
            type="button"
            className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/75"
            onClick={() => onChange("")}
            aria-label="移除当前素材"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-[10px] border border-dashed border-[#DFC9D0] bg-[#FFFCFA] px-3 py-4 text-[12px] text-content-low">
          {isImage ? <FaImage aria-hidden="true" /> : <FaVideo aria-hidden="true" />}
          {isImage ? "尚未设置封面，建议使用 16:9 图片" : "尚未设置视频，支持 MP4、WebM、MOV"}
        </div>
      )}
    </div>
  );
}