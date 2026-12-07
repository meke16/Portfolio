import React, { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { uploadAssetFile } from "../../lib/uploadAsset";

export default function UploadToCpanelButton({
  folder,
  onUploaded,
  onError,
  className = "",
  label = "Upload",
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const openPicker = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadAssetFile(file, { folder });
      onUploaded?.(url);
    } catch (error) {
      onError?.(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={openPicker}
        disabled={uploading}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-on-accent text-xs font-semibold hover:bg-accent-hover transition-all disabled:opacity-50 shadow-premium-accent ${className}`}
      >
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> : <Upload className="w-4 h-4" strokeWidth={2} />}
        {uploading ? "Uploading..." : label}
      </button>
    </>
  );
}
