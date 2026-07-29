"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, selectColumn } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import type { Post } from "@/lib/data/content";

const STATUS_INTENT = { published: "ok", review: "warn", draft: "neutral" } as const;

export function PostsTable({ data, categories }: { data: Post[]; categories: string[] }) {
  // ponytail: local state seeded from server data — Duplicate/Delete only need to look
  // convincing in a mock-data demo, no backend to actually mutate.
  const [posts, setPosts] = useState(data);

  function duplicate(post: Post) {
    const copy: Post = { ...post, id: `${post.id}-copy-${Date.now()}`, title: `${post.title} (copy)`, status: "draft" };
    setPosts((prev) => [copy, ...prev]);
    toast.success("Post duplicated (demo)");
  }

  function remove(id: string) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    toast.success("Post deleted (demo)");
  }

  const columns: ColumnDef<Post>[] = [
    selectColumn<Post>(),
    {
      accessorKey: "title",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Title" />,
      cell: ({ row }) => (
        <Link href={`posts/${row.original.id}`} className="font-semibold hover:underline">
          {row.original.title}
        </Link>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={STATUS_INTENT[row.original.status]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "category",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "author",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Author" />,
    },
    {
      accessorKey: "updatedAt",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Updated" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.updatedAt), "MMM d, yyyy")}</span>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const post = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" onClick={(e) => e.stopPropagation()} aria-label="Row actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <Can permission="content.edit">
                <DropdownMenuItem asChild>
                  <Link href={`posts/${post.id}`}>
                    <Pencil /> Edit
                  </Link>
                </DropdownMenuItem>
              </Can>
              <DropdownMenuItem onClick={() => duplicate(post)}>
                <Copy /> Duplicate
              </DropdownMenuItem>
              <Can permission="content.edit">
                <DropdownMenuSeparator />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                      <Trash2 /> Delete
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete &ldquo;{post.title}&rdquo;?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This can&apos;t be undone. (Demo only — no data leaves your browser.)
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove(post.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </Can>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={posts}
      searchKey="title"
      searchPlaceholder="Search posts..."
      facets={[
        {
          column: "status",
          title: "Status",
          options: [
            { label: "Published", value: "published" },
            { label: "In review", value: "review" },
            { label: "Draft", value: "draft" },
          ],
        },
        { column: "category", title: "Category", options: categories.map((c) => ({ label: c, value: c })) },
      ]}
      exportName="posts"
    />
  );
}
