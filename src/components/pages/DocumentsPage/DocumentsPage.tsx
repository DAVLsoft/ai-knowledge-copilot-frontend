/* eslint-disable max-lines */
import axios from "axios";
import { cn } from "cn";
import { CircleHelp, Cloud, Filter, Plus, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useParams, useSearchParams } from "react-router-dom";

import { getWorkspaceDocuments, uploadDocument } from "@/api/documentsApi";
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
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { WorkspaceDocument } from "@/types/workspaceDocument";
import { isWorkspaceId } from "@/utils/workspaceId";

export interface DocumentItem {
  id: string;
  filename: string;
  format: string;
  date: string;
  status: string;
  failureReason?: string | null;
}

interface BackendDocumentsState {
  workspaceId: string | null;
  documents: DocumentItem[];
  isLoading: boolean;
  error: string;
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
    failureReason: document.failure_reason,
  };
};

const parseSourcePage = (pageParam: string | null): number | null => {
  const parsed = Number(pageParam);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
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
  const { workspaceId: routeWorkspaceId } = useParams<{
    workspaceId: string;
  }>();
  const currentWorkspace = useWorkspaceStore((state) => state.currentWorkspace);
  const workspaceId = routeWorkspaceId ?? currentWorkspace?.id;
  const validWorkspaceId = isWorkspaceId(workspaceId) ? workspaceId : null;
  const [searchParams] = useSearchParams();
  const sourceDocumentId = searchParams.get("documentId");
  const sourcePage = parseSourcePage(searchParams.get("page"));
  const [backendState, setBackendState] = useState<BackendDocumentsState>(
    () => ({
      workspaceId: validWorkspaceId,
      documents: [],
      isLoading: documents === undefined && validWorkspaceId !== null,
      error: "",
    }),
  );
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [activeErrorDocumentId, setActiveErrorDocumentId] = useState<
    string | null
  >(null);
  const activeWorkspaceIdRef = useRef(validWorkspaceId);
  const hasCurrentBackendState = backendState.workspaceId === validWorkspaceId;
  const backendDocuments = hasCurrentBackendState ? backendState.documents : [];
  const documentError = hasCurrentBackendState ? backendState.error : "";
  const displayedDocuments = documents ?? backendDocuments;
  const selectedSource = displayedDocuments.find(
    (document) => document.id === sourceDocumentId,
  );
  const displayedLoading =
    isLoading ??
    (validWorkspaceId !== null &&
      (!hasCurrentBackendState || backendState.isLoading));
  const hasPendingDocuments =
    validWorkspaceId !== null &&
    documents === undefined &&
    backendDocuments.some((document) => document.status === "Processing");
  let documentState: ReactNode = null;

  useEffect(() => {
    activeWorkspaceIdRef.current = validWorkspaceId;
  }, [validWorkspaceId]);

  useEffect(() => {
    if (!sourceDocumentId || displayedLoading) return;

    document
      .getElementById(`document-${sourceDocumentId}`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [displayedLoading, sourceDocumentId]);

  useEffect(() => {
    if (!validWorkspaceId || documents !== undefined) {
      return undefined;
    }

    const controller = new AbortController();

    getWorkspaceDocuments(validWorkspaceId, controller.signal)
      .then((response) => {
        if (
          !controller.signal.aborted &&
          activeWorkspaceIdRef.current === validWorkspaceId
        ) {
          setBackendState({
            workspaceId: validWorkspaceId,
            documents: response.map(mapWorkspaceDocument),
            isLoading: false,
            error: "",
          });
        }
      })
      .catch((error: unknown) => {
        if (
          controller.signal.aborted ||
          activeWorkspaceIdRef.current !== validWorkspaceId ||
          axios.isCancel(error)
        ) {
          return;
        }

        setBackendState((current) => ({
          workspaceId: validWorkspaceId,
          documents:
            current.workspaceId === validWorkspaceId ? current.documents : [],
          isLoading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load documents.",
        }));
      });

    return () => {
      controller.abort();
    };
  }, [documents, validWorkspaceId]);

  const refreshDocuments = useCallback(
    async (signal?: AbortSignal) => {
      if (!validWorkspaceId || documents !== undefined) return;

      try {
        const response = await getWorkspaceDocuments(validWorkspaceId, signal);
        if (
          signal?.aborted ||
          activeWorkspaceIdRef.current !== validWorkspaceId
        ) {
          return;
        }

        setBackendState({
          workspaceId: validWorkspaceId,
          documents: response.map(mapWorkspaceDocument),
          isLoading: false,
          error: "",
        });
      } catch (error) {
        if (
          signal?.aborted ||
          activeWorkspaceIdRef.current !== validWorkspaceId ||
          axios.isCancel(error)
        ) {
          return;
        }

        setBackendState((current) => ({
          workspaceId: validWorkspaceId,
          documents:
            current.workspaceId === validWorkspaceId ? current.documents : [],
          isLoading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to refresh documents.",
        }));
      }
    },
    [documents, validWorkspaceId],
  );

  useEffect(() => {
    if (!hasPendingDocuments) {
      return undefined;
    }

    let activeController: AbortController | null = null;

    const intervalId = window.setInterval(() => {
      activeController?.abort();
      activeController = new AbortController();
      refreshDocuments(activeController.signal).catch(() => undefined);
    }, 2000);

    return () => {
      window.clearInterval(intervalId);
      activeController?.abort();
    };
  }, [hasPendingDocuments, refreshDocuments]);

  const attachFiles = async (
    files: File[],
    onProgress: (file: File, percentage: number) => void,
  ) => {
    if (!validWorkspaceId) {
      throw new Error("Workspace is not ready yet. Please try again.");
    }

    if (handleAttachFiles) {
      await handleAttachFiles(files, onProgress);
      if (activeWorkspaceIdRef.current === validWorkspaceId) {
        await refreshDocuments();
      }
      return;
    }

    const uploadWorkspaceId = validWorkspaceId;
    const uploaded = await files.reduce<Promise<WorkspaceDocument[]>>(
      async (previousUploads, file) => {
        const uploadedDocuments = await previousUploads;
        if (activeWorkspaceIdRef.current !== uploadWorkspaceId) {
          return uploadedDocuments;
        }

        const document = await uploadDocument(
          uploadWorkspaceId,
          file,
          (percentage) => onProgress(file, percentage),
        );
        if (activeWorkspaceIdRef.current !== uploadWorkspaceId) {
          return [...uploadedDocuments, document];
        }

        const nextDocuments = [...uploadedDocuments, document];
        setBackendState((current) => {
          if (activeWorkspaceIdRef.current !== uploadWorkspaceId) {
            return current;
          }

          const byId = new Map(
            (current.workspaceId === uploadWorkspaceId
              ? current.documents
              : []
            ).map((currentDocument) => [currentDocument.id, currentDocument]),
          );
          byId.set(document.id, mapWorkspaceDocument(document));
          return {
            workspaceId: uploadWorkspaceId,
            documents: Array.from(byId.values()),
            isLoading: false,
            error: "",
          };
        });
        return nextDocuments;
      },
      Promise.resolve([]),
    );

    if (
      uploaded.length > 0 &&
      activeWorkspaceIdRef.current === uploadWorkspaceId
    ) {
      await refreshDocuments();
    }
  };

  if (!validWorkspaceId) {
    documentState = (
      <div className="flex flex-1 items-center justify-center">
        <p role="alert" className="text-sm text-destructive">
          This workspace link is invalid. Return to Workspaces to open a valid
          workspace.
        </p>
      </div>
    );
  } else if (displayedLoading) {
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

      <div className="relative flex min-h-0 flex-1 flex-col gap-3 bg-muted/40 px-10 py-6 main:bg-transparent">
        {sourceDocumentId && (
          <div
            role="status"
            className="rounded-lg border bg-background px-4 py-3 text-sm"
          >
            {selectedSource ? (
              <>
                <p className="font-medium">
                  Selected source: {selectedSource.filename}
                  {sourcePage && ` · Page ${sourcePage}`}
                </p>
                <p className="mt-1 text-muted-foreground">
                  The document preview is not available here yet; the selected
                  document is highlighted in the list.
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">
                This source could not be found in the current workspace.
              </p>
            )}
          </div>
        )}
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
                  <TableRow
                    key={document.id}
                    id={`document-${document.id}`}
                    className={
                      document.id === sourceDocumentId
                        ? "scroll-mt-6 bg-primary/10"
                        : undefined
                    }
                  >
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
                          <Badge className="h-5.5 gap-1.5 bg-destructive/15 text-destructive">
                            {document.status}
                            <PopoverTrigger
                              render={
                                <button
                                  type="button"
                                  aria-label="Show upload error details"
                                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-1"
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
                                  Document processing failed
                                </CardTitle>
                                <CardDescription className="text-xs">
                                  {document.failureReason ??
                                    "The document could not be processed. Please check that it uses a supported format and meets the file size limit."}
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
                            "bg-warning/15 text-warning":
                              document.status === "Processing",
                            "bg-success/15 text-success":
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
