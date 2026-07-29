"use client";
import { type Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DataTableColumnHeader<TData, TValue>({ column, title }: { column: Column<TData, TValue>; title: string }) {
  if (!column.getCanSort()) {
    return <div className="text-sm font-medium">{title}</div>;
  }
  const sorted = column.getIsSorted();
  return (
    <Button variant="ghost" size="sm" className="-ml-2.5 h-8" onClick={() => column.toggleSorting()}>
      {title}
      {sorted === "asc" ? <ArrowUp /> : sorted === "desc" ? <ArrowDown /> : <ChevronsUpDown />}
    </Button>
  );
}
