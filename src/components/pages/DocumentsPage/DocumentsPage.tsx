import { useState } from "react";
import { CircleHelp, Cloud, Filter, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UploadFilesDialog } from "@/components/organisms/UploadFilesDialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "cn";

export interface DocumentItem {
  id: number;
  filename: string;
  format: string;
  date: string;
  status: string;
}

interface DocumentsPageProps {
  documents?: DocumentItem[];
  isLoading?: boolean;
  onAttachFiles?: (
    files: File[],
    onProgress: (file: File, percentage: number) => void,
  ) => void | Promise<void>;
}

export function DocumentsPage({
  documents = [],
  isLoading = false,
  onAttachFiles,
}: DocumentsPageProps) {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [activeErrorDocumentId, setActiveErrorDocumentId] = useState<
    number | null
  >(null);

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
              {!isLoading &&
                documents.map((document) => (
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

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            Loading documents...
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-8">
            <Card className="mx-auto w-full max-w-109.5 border border-dashed shadow-none ring-0">
              <Empty className="min-h-48 border-0 p-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Cloud
                      className="text-muted-foreground"
                      aria-hidden="true"
                    />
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
        ) : null}
      </div>
      <UploadFilesDialog
        open={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        onAttachFiles={onAttachFiles}
      />
    </section>
  );
}
