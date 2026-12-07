import React from "react";
import { Trash2 } from "lucide-react";

import UploadToCpanelButton from "./UploadToCpanelButton";

export default function ImageUploadField({
  label,
  folder,
  value = "",
  onChange,
  values = [],
  onValuesChange,
  multiple = false,
  helperText = "",
  buttonLabel = "Upload",
}) {
  const hasValue = Boolean(value);

  const uploadButton = (
    <UploadToCpanelButton
      folder={folder}
      label={buttonLabel}
      onUploaded={(url) => {
        if (multiple) {
          onValuesChange?.([...values, url]);
          return;
        }
        onChange?.(url);
      }}
      onError={(error) => window.alert(error?.message || "Upload failed")}
    />
  );

  if (multiple) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <label className="block text-xs font-medium text-gray-400">{label}</label>
            {helperText && <p className="text-[10px] text-gray-600">{helperText}</p>}
          </div>
          {uploadButton}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {values.length > 0 ? (
            values.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="group relative aspect-square overflow-hidden rounded-lg bg-white/5 border border-white/10 shadow-premium-sm"
              >
                <img src={url} alt="" className="h-full w-full object-cover transition-all duration-300" />
                <button
                  type="button"
                  onClick={() => onValuesChange?.(values.filter((_, i) => i !== index))}
                  className="absolute right-2 top-2 rounded-lg bg-black/80 p-2 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-8 text-center">
              <span className="text-xs font-medium text-gray-500">No images uploaded yet.</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <label className="block text-xs font-medium text-gray-400">{label}</label>
          {helperText && <p className="text-[10px] text-gray-600">{helperText}</p>}
        </div>
        <div className="flex items-center gap-4">
          {hasValue && onChange && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-4 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all border border-white/5"
            >
              Remove
            </button>
          )}
          {uploadButton}
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="w-40 h-40 rounded-lg bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center shadow-premium-sm">
          {hasValue ? (
            <img src={value} alt="" className="h-full w-full object-cover transition-all" />
          ) : (
            <span className="text-xs font-medium text-gray-600 text-center px-4">No image selected.</span>
          )}
        </div>
      </div>
    </div>
  );
}
