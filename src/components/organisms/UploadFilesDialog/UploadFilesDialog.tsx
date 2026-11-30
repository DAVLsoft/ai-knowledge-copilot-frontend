import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UploadFileRow } from "@/components/molecules/UploadFileRow";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];
const ZIP_END_OF_CENTRAL_DIRECTORY = 0x06054b50;
const ZIP_CENTRAL_DIRECTORY_FILE_HEADER = 0x02014b50;

interface UploadFilesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAttachFiles?: (
    files: File[],
    onProgress: (file: File, percentage: number) => void,
  ) => void | Promise<void>;
}

async function isAcceptedFile(file: File) {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    return false;
  }

  if (extension === ".pdf") {
    const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    for (
      let offset = 0;
      offset <= header.length - PDF_SIGNATURE.length;
      offset++
    ) {
      if (
        PDF_SIGNATURE.every(
          (byte, signatureIndex) => header[offset + signatureIndex] === byte,
        )
      ) {
        return true;
      }
    }

    return false;
  }

  const bytes = await file.arrayBuffer();
  const view = new DataView(bytes);
  const searchStart = Math.max(0, view.byteLength - 22 - 0xffff);
  let endOfCentralDirectory = -1;

  for (let offset = view.byteLength - 22; offset >= searchStart; offset -= 1) {
    if (
      view.getUint32(offset, true) === ZIP_END_OF_CENTRAL_DIRECTORY &&
      offset + 22 + view.getUint16(offset + 20, true) === view.byteLength
    ) {
      endOfCentralDirectory = offset;
      break;
    }
  }

  if (endOfCentralDirectory < 0) {
    return false;
  }

  const entryCount = view.getUint16(endOfCentralDirectory + 10, true);
  const centralDirectorySize = view.getUint32(endOfCentralDirectory + 12, true);
  const centralDirectoryOffset = view.getUint32(
    endOfCentralDirectory + 16,
    true,
  );
  const centralDirectoryEnd = centralDirectoryOffset + centralDirectorySize;

  if (
    entryCount === 0xffff ||
    centralDirectorySize === 0xffffffff ||
    centralDirectoryOffset === 0xffffffff ||
    centralDirectoryEnd > endOfCentralDirectory
  ) {
    return false;
  }

  const decoder = new TextDecoder();
  const requiredEntries = new Set(["[Content_Types].xml", "word/document.xml"]);
  let offset = centralDirectoryOffset;

  for (let entry = 0; entry < entryCount; entry += 1) {
    if (
      offset + 46 > centralDirectoryEnd ||
      view.getUint32(offset, true) !== ZIP_CENTRAL_DIRECTORY_FILE_HEADER
    ) {
      return false;
    }

    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const entryEnd = offset + 46 + fileNameLength + extraLength + commentLength;

    if (entryEnd > centralDirectoryEnd) {
      return false;
    }

    const fileName = decoder.decode(
      new Uint8Array(bytes, offset + 46, fileNameLength),
    );
    requiredEntries.delete(fileName);
    offset = entryEnd;
  }

  return requiredEntries.size === 0;
}

export function UploadFilesDialog({
  open,
  onOpenChange,
  onAttachFiles,
}: UploadFilesDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Map<File, number>>(
    () => new Map(),
  );
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [hasUploaded, setHasUploaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");

  const closeDialog = () => {
    onOpenChange(false);
    setSelectedFiles([]);
    setUploadProgress(new Map());
    setActiveFile(null);
    setIsUploading(false);
    setHasUploaded(false);
    setError("");
    setUploadError("");
    setIsDragging(false);
  };

  const uploadFiles = async (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    setError("");
    setUploadError("");
    setIsUploading(true);
    setHasUploaded(false);
    setActiveFile(files[0]);
    setUploadProgress((currentProgress) => {
      const nextProgress = new Map(currentProgress);
      files.forEach((file) => nextProgress.set(file, 0));
      return nextProgress;
    });

    try {
      if (onAttachFiles) {
        await onAttachFiles(files, (file, percentage) => {
          if (!Number.isFinite(percentage) || !files.includes(file)) {
            return;
          }

          const progress = Math.max(0, Math.min(100, percentage));
          const fileIndex = files.indexOf(file);
          setActiveFile(progress < 100 ? file : (files[fileIndex + 1] ?? null));
          setUploadProgress((currentProgress) => {
            const nextProgress = new Map(currentProgress);
            nextProgress.set(file, progress);
            return nextProgress;
          });
        });
      } else {
        for (const file of files) {
          setActiveFile(file);

          for (let percentage = 5; percentage <= 100; percentage += 10) {
            await new Promise((resolve) => window.setTimeout(resolve, 100));
            setUploadProgress((currentProgress) => {
              const nextProgress = new Map(currentProgress);
              nextProgress.set(file, percentage);
              return nextProgress;
            });
          }
        }
      }

      setUploadProgress((currentProgress) => {
        const nextProgress = new Map(currentProgress);
        files.forEach((file) => nextProgress.set(file, 100));
        return nextProgress;
      });
      setActiveFile(null);
      setIsUploading(false);
      setHasUploaded(true);
    } catch (uploadFailure) {
      setUploadError(
        uploadFailure instanceof Error
          ? uploadFailure.message
          : "Unable to upload selected files.",
      );
      setActiveFile(null);
      setIsUploading(false);
    }
  };

  const addFiles = async (files: FileList | File[]) => {
    const acceptedFiles: File[] = [];
    const rejectedFiles: string[] = [];

    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_SIZE) {
        rejectedFiles.push(`${file.name}: file must be 50 MB or smaller.`);
      } else {
        try {
          if (await isAcceptedFile(file)) {
            acceptedFiles.push(file);
          } else {
            rejectedFiles.push(
              `${file.name}: only valid PDF and DOCX files are supported.`,
            );
          }
        } catch {
          rejectedFiles.push(`${file.name}: the file could not be read.`);
        }
      }
    }

    if (acceptedFiles.length > 0) {
      const newFiles = acceptedFiles.filter(
        (file) =>
          !selectedFiles.some(
            (currentFile) =>
              currentFile.name === file.name &&
              currentFile.size === file.size &&
              currentFile.lastModified === file.lastModified,
          ),
      );

      if (newFiles.length > 0) {
        setSelectedFiles((currentFiles) => [...currentFiles, ...newFiles]);
        void uploadFiles(newFiles);
      }
    }

    setError(rejectedFiles.join(" "));
  };

  const handleAttach = () => {
    closeDialog();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          onOpenChange(true);
        } else if (!isUploading) {
          closeDialog();
        }
      }}
    >
      <DialogContent className="max-w-md">
        <div className="relative p-4 pr-14">
          <DialogTitle>Upload and attach files</DialogTitle>
          <DialogDescription className="mt-2">
            Upload and attach files to this project.
          </DialogDescription>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close upload dialog"
            className="absolute top-4 right-4"
            disabled={isUploading}
            onClick={closeDialog}
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ×
            </span>
          </Button>
        </div>

        <div className="p-4">
          <div
            className={`flex flex-col items-center justify-center rounded-2xl border border-dashed py-6 text-center transition-colors ${
              isDragging
                ? "border-primary bg-muted"
                : "border-border hover:bg-muted/30"
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              if (!isUploading) {
                setIsDragging(true);
              }
            }}
            onDragLeave={(event) => {
              const nextTarget = event.relatedTarget;
              if (
                !(nextTarget instanceof Node) ||
                !event.currentTarget.contains(nextTarget)
              ) {
                setIsDragging(false);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              if (!isUploading) {
                addFiles(event.dataTransfer.files);
              }
            }}
          >
            <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted">
              <Upload className="size-8" aria-hidden="true" />
            </div>
            <p className="font-medium">Drag and drop files here</p>
            <p className="mt-1 text-sm text-muted-foreground">
              PDF or DOCX (max. 50 MB each)
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              multiple
              className="sr-only"
              disabled={isUploading}
              onChange={(event) => {
                if (event.currentTarget.files) {
                  addFiles(event.currentTarget.files);
                  event.currentTarget.value = "";
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
            >
              Browse files
            </Button>
            {error && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-center px-10">
          {selectedFiles.length > 0 && (
            <>
              <span className="">
                {hasUploaded
                  ? "All files are uploaded"
                  : `${selectedFiles.length} ${
                      selectedFiles.length === 1 ? "file" : "files"
                    } waiting to upload`}
              </span>
              <ul
                aria-label="Selected files"
                className="upload-file-list mt-2.25 max-h-48 w-full space-y-3 overflow-y-auto"
              >
                {selectedFiles.map((file) => (
                  <UploadFileRow
                    key={`${file.name}-${file.size}-${file.lastModified}`}
                    file={file}
                    percentage={Math.round(uploadProgress.get(file) ?? 0)}
                    isActive={activeFile === file}
                    isUploading={isUploading}
                    uploadError={uploadError}
                    onRemove={() =>
                      setSelectedFiles((currentFiles) =>
                        currentFiles.filter(
                          (currentFile) => currentFile !== file,
                        ),
                      )
                    }
                  />
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t bg-muted/20 px-6 py-5">
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={closeDialog}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={selectedFiles.length === 0 || isUploading || !hasUploaded}
            onClick={handleAttach}
          >
            {`Attach ${selectedFiles.length > 1 ? "files" : "file"}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
