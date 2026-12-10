import { FileText, Trash2 } from "lucide-react";

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";

interface UploadFileRowProps {
  file: File;
  percentage: number;
  isActive: boolean;
  isUploading: boolean;
  uploadError: string;
  onRemove: () => void;
}

const formatFileSize = (size: number) => {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const UploadFileRow = ({
  file,
  percentage,
  isActive,
  isUploading,
  uploadError,
  onRemove,
}: UploadFileRowProps) => {
  let attachmentState: "done" | "idle" | "uploading" | "processing" | "error";
  let uploadDescription: string;

  if (uploadError) {
    attachmentState = "error";
    uploadDescription = uploadError;
  } else if (isActive) {
    attachmentState = "uploading";
    uploadDescription =
      percentage === 0
        ? `Starting upload... · ${formatFileSize(file.size)}`
        : `Uploading... · ${percentage}% · ${formatFileSize(file.size)}`;
  } else if (percentage === 100) {
    attachmentState = "done";
    uploadDescription = `Uploaded · ${formatFileSize(file.size)}`;
  } else {
    attachmentState = "idle";
    uploadDescription = `Ready to upload · ${formatFileSize(file.size)}`;
  }

  return (
    <li className="space-y-2">
      <Attachment
        state={attachmentState}
        className="w-full border-0 bg-transparent shadow-none hover:bg-transparent"
      >
        <AttachmentMedia className="size-11 rounded-xl">
          <FileText className="size-6" aria-hidden="true" />
        </AttachmentMedia>
        <AttachmentContent className="flex h-10 flex-col justify-between">
          <AttachmentTitle>{file.name}</AttachmentTitle>
          <AttachmentDescription>{uploadDescription}</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions className="flex-col items-end gap-2">
          <AttachmentAction
            aria-label={`Remove ${file.name}`}
            disabled={isUploading}
            onClick={onRemove}
            variant={"outline"}
          >
            <Trash2 className="size-3" aria-hidden="true" />
          </AttachmentAction>
          <span
            aria-hidden="true"
            className="text-sm text-muted-foreground tabular-nums"
          >
            {isActive && percentage === 0 ? "…" : `${percentage}%`}
          </span>
        </AttachmentActions>
        <div
          role="progressbar"
          aria-label={`${file.name} upload progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={isActive && percentage === 0 ? undefined : percentage}
          className="relative mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full bg-foreground transition-[width] duration-300"
            style={{ width: `${percentage}%` }}
          />
          {isActive && (
            <div
              aria-hidden="true"
              className="upload-progress-indeterminate absolute inset-y-0 left-0 w-1/3 bg-primary"
            />
          )}
        </div>
      </Attachment>
    </li>
  );
};
