/* eslint-disable max-lines */
import { cn } from "cn";
import { CircleHelp, Cloud, Filter, Plus, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getWorkspaceDocuments, uploadDocument } from "@/api/documentsApi";
import { createWorkspace, getWorkspaces } from "@/api/workspacesApi";
import { UploadFilesDialog } from "@/components/organisms/UploadFilesDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WorkspaceDocument } from "@/types/workspaceDocument";

export interface DocumentItem {
  id: string;
  filename: string;
  format: string;
  date: string;
  status: string;
}

const mapWorkspaceDocument = (document: WorkspaceDocument): DocumentItem => {
  let status = "Processing";
  if (document.status === "processed") {
    status = "Ready";
  } else if (document.status === "failed") {
    status = "Error";
  }

  const extension = document.filename.split(".").pop();
  const createdAt = new Date(document.created_at);

  return {
    id: document.id,
    filename: document.filename,
    format: extension ? extension.toUpperCase() : "FILE",
    date: Number.isNaN(createdAt.getTime())
      ? ""
      : createdAt.toLocaleDateString(),
    status,
  };
};

interface DocumentsPageProps {
  documents?: DocumentItem[];
  isLoading?: boolean;
  handleAttachFiles?: (
    files: File[],
    onProgress: (file: File, percentage: number) => void,
  ) => void | Promise<void>;
}

export const DocumentsPage = ({
  documents,
  isLoading,
  handleAttachFiles,
}: DocumentsPageProps) => {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [backendDocuments, setBackendDocuments] = useState<DocumentItem[]>([]);
  const [isLoadingBackend, setIsLoadingBackend] = useState(
    documents === undefined,
  );
  const [documentError, setDocumentError] = useState("");
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [activeErrorDocumentId, setActiveErrorDocumentId] = useState<
    string | null
  >(null);
  const workspaceRequest = useRef<Promise<string> | null>(null);
  const displayedDocuments = documents ?? backendDocuments;
  const displayedLoading = isLoading ?? isLoadingBackend;
  const hasPendingDocuments =
    documents === undefined &&
    backendDocuments.some((document) => document.status === "Processing");
  let documentState: ReactNode = null;

  useEffect(() => {
    if (documents !== undefined) {
      return undefined;
    }

    workspaceRequest.current ??= getWorkspaces().then(async (workspaces) => {
      if (workspaces.length > 0) {
        return workspaces[0].id;
      }

      const workspace = await createWorkspace("My Workspace");
      return workspace.id;
    });

    let cancelled = false;
    workspaceRequest.current
      .then((id) => {
        if (!cancelled) setWorkspaceId(id);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setDocumentError(
            error instanceof Error
              ? error.message
              : "Unable to load workspace.",
          );
          setIsLoadingBackend(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [documents]);

  useEffect(() => {
    if (!workspaceId || documents !== undefined) {
      return undefined;
    }

    let cancelled = false;
    getWorkspaceDocuments(workspaceId)
      .then((response) => {
        if (!cancelled) {
          setBackendDocuments(response.map(mapWorkspaceDocument));
          setDocumentError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setDocumentError(
            error instanceof Error
              ? error.message
              : "Unable to load documents.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBackend(false);
      });

    return () => {
      cancelled = true;
    };
  }, [documents, workspaceId]);

  const refreshDocuments = useCallback(async () => {
    if (!workspaceId || documents !== undefined) return;

    try {
      const response = await getWorkspaceDocuments(workspaceId);
      setBackendDocuments(response.map(mapWorkspaceDocument));
      setDocumentError("");
    } catch (error) {
      setDocumentError(
        error instanceof Error ? error.message : "Unable to refresh documents.",
      );
    }
  }, [documents, workspaceId]);

  useEffect(() => {
    if (!hasPendingDocuments) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      refreshDocuments().catch(() => undefined);
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [hasPendingDocuments, refreshDocuments]);

  const attachFiles = async (
    files: File[],
    onProgress: (file: File, percentage: number) => void,
  ) => {
    if (handleAttachFiles) {
      await handleAttachFiles(files, onProgress);
      await refreshDocuments();
      return;
    }

    if (!workspaceId) {
      throw new Error("Workspace is not ready yet. Please try again.");
    }

    const uploaded = await files.reduce<Promise<WorkspaceDocument[]>>(
      async (previousUploads, file) => {
        const uploadedDocuments = await previousUploads;
        const document = await uploadDocument(workspaceId, file, (percentage) =>
          onProgress(file, percentage),
        );
        const nextDocuments = [...uploadedDocuments, document];
        setBackendDocuments((currentDocuments) => {
          const byId = new Map(
            currentDocuments.map((currentDocument) => [
              currentDocument.id,
              currentDocument,
            ]),
          );
          byId.set(document.id, mapWorkspaceDocument(document));
          return Array.from(byId.values());
        });
        return nextDocuments;
      },
      Promise.resolve([]),
    );

    if (uploaded.length > 0) {
      await refreshDocuments();
    }
  };

  if (displayedLoading) {
    documentState = (
      <div className="flex flex-1 items-center justify-center">
        Loading documents...
      </div>
    );
  } else if (displayedDocuments.length === 0) {
    documentState = (
      <div className="flex flex-1 items-center justify-center py-8">
        <Card className="mx-auto w-full max-w-109.5 border border-dashed shadow-none ring-0">
          <Empty className="min-h-48 border-0 p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Cloud className="text-muted-foreground" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Cloud Storage Empty</EmptyTitle>
              <EmptyDescription className="max-w-56">
                Upload files to your cloud storage to access them anywhere.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsUploadDialogOpen(true)}
              >
                Upload Files
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      </div>
    );
  }

  return (
    <section className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
        <h1 className="text-2xl font-semibold tracking-tight">All Documents</h1>
        <Button
          type="button"
          className="gap-1.5 rounded-lg"
          onClick={() => setIsUploadDialogOpen(true)}
        >
          <Plus aria-hidden="true" />
          Upload Files
        </Button>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col gap-3 bg-muted/40 px-10 py-6">
        <div className="relative">
          {documentError && (
            <p role="alert" className="mb-3 text-sm text-destructive">
              {documentError}
            </p>
          )}
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-75 text-muted-foreground">
                  Filename
                </TableHead>
                <TableHead className="w-30 text-muted-foreground">
                  Format
                </TableHead>
                <TableHead className="w-46.25 text-muted-foreground">
                  Date
                </TableHead>
                <TableHead className="w-38 text-right text-muted-foreground">
                  Status
                </TableHead>
                <TableHead aria-hidden="true" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {!displayedLoading &&
                displayedDocuments.map((document) => (
                  <TableRow key={document.id}>
                    <TableCell>{document.filename}</TableCell>
                    <TableCell>{document.format}</TableCell>
                    <TableCell>{document.date}</TableCell>
                    <TableCell className="text-right">
                      {document.status === "Error" ? (
                        <Popover
                          open={activeErrorDocumentId === document.id}
                          onOpenChange={(open) =>
                            setActiveErrorDocumentId(open ? document.id : null)
                          }
                        >
                          <Badge className="h-5.5 gap-1.5 bg-red-50 text-red-700">
                            {document.status}
                            <PopoverTrigger
                              render={
                                <button
                                  type="button"
                                  aria-label="Show upload error details"
                                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-1"
                                />
                              }
                            >
                              <CircleHelp className="w-3" aria-hidden="true" />
                            </PopoverTrigger>
                          </Badge>
                          <PopoverContent
                            side="right"
                            align="center"
                            sideOffset={12}
                            className="relative w-92 p-0"
                          >
                            <Card className="w-full gap-0 rounded-2xl border-0 py-4 shadow-none ring-0">
                              <CardHeader className="relative flex flex-col pr-12.25 pl-2.25">
                                <CardTitle className="text-sm">
                                  Upload failed
                                </CardTitle>
                                <CardDescription className="text-xs">
                                  Please check that your file is in a supported
                                  format and doesn&apos;t exceed the maximum
                                  file size.
                                </CardDescription>
                              </CardHeader>
                              <CardAction className="absolute top-1/2 right-2.25 -translate-y-1/2">
                                <Button
                                  className="size-7"
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label="Close upload error details"
                                  onClick={() => setActiveErrorDocumentId(null)}
                                >
                                  <X aria-hidden="true" />
                                </Button>
                              </CardAction>
                            </Card>
                          </PopoverContent>
                        </Popover>
                      ) : (
                        <Badge
                          className={cn("h-5.5", {
                            "bg-amber-50 text-amber-700":
                              document.status === "Processing",
                            "bg-emerald-50 text-emerald-700":
                              document.status === "Ready",
                          })}
                        >
                          {document.status}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell aria-hidden="true" />
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  className="absolute top-0 right-0"
                  type="button"
                  variant="outline"
                  size="sm"
                />
              }
            >
              <Filter aria-hidden="true" />
              Filters
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side="bottom"
              sideOffset={8}
              className="max-w-32 rounded-lg p-1"
            >
              <DropdownMenuRadioGroup>
                <DropdownMenuRadioItem
                  value="name-asc"
                  className="rounded-lg px-2 py-1 text-sm"
                >
                  A to Z
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="date-desc"
                  className="rounded-lg px-2 py-1 text-sm"
                >
                  Newest first
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {documentState}
      </div>
      <UploadFilesDialog
        open={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        onAttachFiles={attachFiles}
      />
    </section>
  );
};
