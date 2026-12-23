import { useId, useRef, useState } from "react";
import { FaImage, FaSpinner, FaTimes, FaUpload } from "react-icons/fa";
import { useStorage } from "wxz-web-builder-react-components/supabase";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function safeFileName(name: string): string {
  const cleaned = name.replace(/[^\w.-]+/g, "_").replace(/_+/g, "_");
  return cleaned.slice(-80) || "wechat-qr.jpg";
}

export function WechatQrUpload({
  value,
  onChange,
  error,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const { upload, getPublicUrl, uploadState } = useStorage(supabase, "images", {
    defaultCacheControl: "31536000",
    defaultUpsert: false,
  });

  const pick = async (file: File) => {
    setUploadError("");
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("图片不能超过 8MB");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setUploadError("请选择微信二维码截图或图片");
      return;
    }

    setUploading(true);
    try {
      const path = `survey/qr/${Date.now()}_${safeFileName(file.name)}`;
      const result = await upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type || "image/jpeg",
        upsert: false,
      });
      if (!result.success) {
        setUploadError(result.error || "上传失败，请稍后重试");
        return;
      }
      const url = result.url || getPublicUrl(result.path || path);
      if (!url) {
        setUploadError("上传成功但未获取到图片地址，请重试");
        return;
      }
      onChange(url);
    } catch (uploadFailure) {
      setUploadError(uploadFailure instanceof Error ? uploadFailure.message : "上传失败，请稍后重试");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="mt-2">
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void pick(file);
        }}
      />

      {value ? (
        <div className="flex flex-wrap items-start gap-3">
          <div className="relative w-[150px] overflow-hidden rounded-[10px] border-2 border-content-hi/20 bg-white p-1.5">
            <img
              src={value}
              alt="微信二维码预览"
              className="aspect-square w-full rounded-[6px] object-contain"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
              aria-label="移除微信二维码"
              disabled={disabled || uploading}
            >
              <FaTimes className="h-3 w-3" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border-2 border-content-hi bg-white px-3.5 text-small font-medium text-content-hi shadow-[2px_2px_0_rgba(61,39,51,0.85)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={disabled || uploading}
            >
              {uploading ? <FaSpinner className="h-3.5 w-3.5 animate-spin" /> : <FaImage className="h-3.5 w-3.5" />}
              {uploading ? "上传中" : "重新上传"}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-[120px] w-full max-w-[300px] flex-col items-center justify-center gap-2 rounded-[10px] border-2 border-dashed border-content-hi/30 bg-base-soft/60 px-4 text-center transition hover:border-brand hover:bg-brand-soft/30 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={disabled || uploading}
        >
          {uploading ? <FaSpinner className="h-5 w-5 animate-spin text-brand" /> : <FaUpload className="h-5 w-5 text-brand" />}
          <span className="text-small font-medium text-content-hi">
            {uploading ? "正在上传二维码" : "上传微信二维码"}
          </span>
          <span className="text-micro text-content-low">支持 JPG、PNG 等图片，最大 8MB</span>
        </button>
      )}

      <div className="mt-3 rounded-[10px] border-2 border-content-hi/10 bg-base-soft/60 p-3">
        <p className="text-micro font-medium text-content-hi">怎么找到微信二维码？</p>
        <ol className="mt-1.5 space-y-1 text-micro leading-[1.6] text-content-mid">
          <li>1. 打开微信「我」</li>
          <li>2. 点击头像旁的二维码图标</li>
          <li>3. 截图保存后上传，确认图片能扫码</li>
        </ol>
      </div>

      {uploading ? (
        <div className="mt-2 flex items-center gap-2 text-micro text-content-mid">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-soft">
            <span
              className="block h-full bg-brand transition-all"
              style={{ width: `${Math.max(8, uploadState.progress)}%` }}
            />
          </span>
          <span className="tabular-nums">{uploadState.progress}%</span>
        </div>
      ) : null}

      <p className={cn("mt-1.5 text-micro", error || uploadError ? "text-magenta" : "hidden")}>
        {error || uploadError}
      </p>
    </div>
  );
}