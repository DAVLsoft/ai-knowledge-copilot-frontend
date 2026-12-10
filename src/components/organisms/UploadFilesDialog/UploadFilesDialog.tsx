/* eslint-disable max-lines */
import { Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { UploadFileRow } from "@/components/molecules/UploadFileRow/UploadFileRow";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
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
    onFileError?: (file: File, message: string) => void,
  ) => void | Promise<void>;
}

const isAcceptedFile = async (file: File) => {
  const dotIndex = file.name.lastIndexOf(".");
  const extension = dotIndex > 0 ? file.name.slice(dotIndex).toLowerCase() : "";
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    return false;
  }

  if (extension === ".pdf") {
    const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    for (
      let offset = 0;
      offset <= header.length - PDF_SIGNATURE.length;
      offset += 1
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
  const requiredEntries = new Set(["[content_types].xml", "word/document.xml"]);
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

    const fileName = decoder
      .decode(new Uint8Array(bytes, offset + 46, fileNameLength))
      .toLowerCase();
    requiredEntries.delete(fileName);
    offset = entryEnd;
  }

  return requiredEntries.size === 0;
};

export const UploadFilesDialog = ({
  open,
  onOpenChange,
  onAttachFiles,
}: UploadFilesDialogProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Map<File, number>>(
    () => new Map(),
  );
  const [fileErrors, setFileErrors] = useState<Map<File, string>>(
    () => new Map(),
  );
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [hasUploaded, setHasUploaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const isMounted = () => isMountedRef.current;

  const wait = async (duration: number) => {
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, duration);
    });
  };

  const uploadOneFile = async (file: File, percentage = 5): Promise<void> => {
    if (percentage > 100 || !isMounted()) {
      return;
    }

    await wait(100);
    if (!isMounted()) return;
    setUploadProgress((currentProgress) => {
      const nextProgress = new Map(currentProgress);
      nextProgress.set(file, percentage);
      return nextProgress;
    });
    await uploadOneFile(file, percentage + 10);
  };

  const closeDialog = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    onOpenChange(false);
    setSelectedFiles([]);
    setUploadProgress(new Map());
    setFileErrors(new Map());
    setActiveFile(null);
    setIsUploading(false);
    setHasUploaded(false);
    setError("");
    setIsDragging(false);
  };

  const uploadFiles = async (files: File[]): Promise<boolean> => {
    const pendingFiles = files.filter(
      (file) => (uploadProgress.get(file) ?? 0) < 100,
    );

    if (pendingFiles.length === 0) {
      return files.length > 0;
    }

    setError("");
    setFileErrors((currentErrors) => {
      const nextErrors = new Map(currentErrors);
      pendingFiles.forEach((file) => nextErrors.delete(file));
      return nextErrors;
    });
    setIsUploading(true);
    setHasUploaded(false);
    setActiveFile(pendingFiles[0]);
    setUploadProgress((currentProgress) => {
      const nextProgress = new Map(currentProgress);
      pendingFiles.forEach((file) => nextProgress.set(file, 0));
      return nextProgress;
    });

    const failedFiles = new Map<File, string>();
    const completedFiles = new Set<File>();

    try {
      if (onAttachFiles) {
        await onAttachFiles(
          pendingFiles,
          (file, percentage) => {
            if (
              !isMountedRef.current ||
              !Number.isFinite(percentage) ||
              !pendingFiles.includes(file)
            ) {
              return;
            }

            const progress = Math.max(0, Math.min(100, percentage));
            if (progress >= 100) {
              completedFiles.add(file);
            }
            const fileIndex = pendingFiles.indexOf(file);
            setActiveFile(
              progress < 100 ? file : (pendingFiles[fileIndex + 1] ?? null),
            );
            setUploadProgress((currentProgress) => {
              const nextProgress = new Map(currentProgress);
              nextProgress.set(file, progress);
              return nextProgress;
            });
          },
          (file, message) => {
            failedFiles.set(file, message);
            if (!isMountedRef.current) return;

            setFileErrors((currentErrors) => {
              const nextErrors = new Map(currentErrors);
              nextErrors.set(file, message);
              return nextErrors;
            });
            setUploadProgress((currentProgress) => {
              const nextProgress = new Map(currentProgress);
              nextProgress.set(file, 0);
              return nextProgress;
            });
          },
        );
      } else {
        await pendingFiles.reduce(async (previousUpload, file) => {
          await previousUpload;
          if (!isMounted()) return;
          setActiveFile(file);
          await uploadOneFile(file);
          completedFiles.add(file);
        }, Promise.resolve());
      }

      if (!isMounted()) return false;

      if (failedFiles.size > 0) {
        setActiveFile(null);
        setIsUploading(false);
        return false;
      }

      setUploadProgress((currentProgress) => {
        const nextProgress = new Map(currentProgress);
        pendingFiles.forEach((file) => nextProgress.set(file, 100));
        return nextProgress;
      });
      setActiveFile(null);
      setIsUploading(false);
      setHasUploaded(true);
      return true;
    } catch (uploadFailure) {
      if (!isMountedRef.current) return false;

      const message =
        uploadFailure instanceof Error
          ? uploadFailure.message
          : "Unable to upload selected files.";

      setFileErrors((currentErrors) => {
        const nextErrors = new Map(currentErrors);
        pendingFiles.forEach((file) => {
          if (!completedFiles.has(file) && !nextErrors.has(file)) {
            nextErrors.set(file, message);
          }
        });
        return nextErrors;
      });
      setActiveFile(null);
      setIsUploading(false);
      return false;
    }
  };

  const validateSingleFile = async (
    file: File,
  ): Promise<{ acceptedFile: File | null; rejectedFile: string | null }> => {
    if (file.size > MAX_FILE_SIZE) {
      return {
        acceptedFile: null,
        rejectedFile: `${file.name}: file must be 10 MB or smaller.`,
      };
    }

    try {
      if (await isAcceptedFile(file)) {
        return { acceptedFile: file, rejectedFile: null };
      }

      return {
        acceptedFile: null,
        rejectedFile: `${file.name}: only valid PDF and DOCX files are supported.`,
      };
    } catch {
      return {
        acceptedFile: null,
        rejectedFile: `${file.name}: the file could not be read.`,
      };
    }
  };

  const addFiles = async (files: FileList | File[]) => {
    const acceptedFiles: File[] = [];
    const rejectedFiles: string[] = [];

    await Array.from(files).reduce(async (previousValidation, file) => {
      await previousValidation;
      const result = await validateSingleFile(file);
      if (result.acceptedFile) {
        acceptedFiles.push(result.acceptedFile);
      }
      if (result.rejectedFile) {
        rejectedFiles.push(result.rejectedFile);
      }
    }, Promise.resolve());

    if (!isMounted()) return;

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
        setUploadProgress((currentProgress) => {
          const nextProgress = new Map(currentProgress);
          newFiles.forEach((file) => nextProgress.set(file, 0));
          return nextProgress;
        });
        setHasUploaded(false);
      }
    }

    setError(rejectedFiles.join(" "));
  };

  const handleAttach = async () => {
    const uploaded = await uploadFiles(selectedFiles);
    if (uploaded && isMountedRef.current) {
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        if (isMountedRef.current) {
          closeDialog();
        }
      }, 500);
    }
  };

  const pendingCount = selectedFiles.filter(
    (file) => (uploadProgress.get(file) ?? 0) < 100,
  ).length;

  let selectedFilesStatus = `${pendingCount} ${
    pendingCount === 1 ? "file" : "files"
  } ready to upload`;
  if (isUploading) {
    selectedFilesStatus = `Uploading ${
      pendingCount === 1 ? "file" : "files"
    }...`;
  } else if (hasUploaded || (selectedFiles.length > 0 && pendingCount === 0)) {
    selectedFilesStatus = "All files uploaded";
  } else if (fileErrors.size > 0) {
    selectedFilesStatus = `${fileErrors.size} ${
      fileErrors.size === 1 ? "file" : "files"
    } failed to upload`;
  }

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
      <DialogContent showCloseButton={false} className="max-w-md">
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
            onDrop={async (event) => {
              event.preventDefault();
              setIsDragging(false);
              if (!isUploading) {
                await addFiles(event.dataTransfer.files);
              }
            }}
          >
            <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted">
              <Upload className="size-8" aria-hidden="true" />
            </div>
            <p className="font-medium">Drag and drop files here</p>
            <p className="mt-1 text-sm text-muted-foreground">
              PDF or DOCX (max. 10 MB each)
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              multiple
              className="sr-only"
              disabled={isUploading}
              onChange={async (event) => {
                const input = event.currentTarget;
                if (input.files) {
                  const selectedFileList = input.files;
                  await addFiles(selectedFileList);
                  input.value = "";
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
              <span className="">{selectedFilesStatus}</span>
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
                    uploadError={fileErrors.get(file) ?? ""}
                    onRemove={() => {
                      const remainingFiles = selectedFiles.filter(
                        (currentFile) => currentFile !== file,
                      );
                      setSelectedFiles(remainingFiles);
                      setUploadProgress((currentProgress) => {
                        const nextProgress = new Map(currentProgress);
                        nextProgress.delete(file);
                        return nextProgress;
                      });
                      setFileErrors((currentErrors) => {
                        const nextErrors = new Map(currentErrors);
                        nextErrors.delete(file);
                        return nextErrors;
                      });
                      setHasUploaded(
                        remainingFiles.length > 0 &&
                          remainingFiles.every(
                            (remainingFile) =>
                              uploadProgress.get(remainingFile) === 100,
                          ),
                      );
                    }}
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
            disabled={selectedFiles.length === 0 || isUploading}
            onClick={handleAttach}
          >
            {fileErrors.size > 0
              ? `Retry ${pendingCount > 1 ? "files" : "file"}`
              : `Attach ${selectedFiles.length > 1 ? "files" : "file"}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
