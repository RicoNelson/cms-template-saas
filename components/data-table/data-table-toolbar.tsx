"use client";
import { type Table } from "@tanstack/react-table";
import { Download, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { exportCsv } from "./export-csv";

export type Facet = {
  column: string;
  title: string;
  options: { label: string; value: string }[];
};

export function DataTableToolbar<TData>({ table, searchKey, searchPlaceholder, facets, exportName, toolbarSlot }: {
  table: Table<TData>; searchKey?: string; searchPlaceholder?: string;
  facets?: Facet[]; exportName?: string; toolbarSlot?: React.ReactNode;
}) {
  const isFiltered = table.getState().columnFilters.length > 0;
  const selectedCount = table.getFilteredSelectedRowModel().rows.length;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {searchKey ? (
          <Input
            placeholder={searchPlaceholder ?? "Search..."}
            value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
            onChange={(e) => table.getColumn(searchKey)?.setFilterValue(e.target.value)}
            className="h-8 w-[150px] lg:w-[250px]"
          />
        ) : null}
        {facets?.map((facet) => {
          const column = table.getColumn(facet.column);
          if (!column) return null;
          const selected = new Set((column.getFilterValue() as string[] | undefined) ?? []);
          return (
            <DropdownMenu key={facet.column}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-dashed">
                  {facet.title}
                  {selected.size > 0 ? <span className="rounded-sm bg-muted px-1 text-xs">{selected.size}</span> : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>{facet.title}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {facet.options.map((option) => (
                  <DropdownMenuCheckboxItem
                    key={option.value}
                    checked={selected.has(option.value)}
                    onSelect={(e) => e.preventDefault()}
                    onCheckedChange={(checked) => {
                      const next = new Set(selected);
                      if (checked) next.add(option.value);
                      else next.delete(option.value);
                      const values = Array.from(next);
                      column.setFilterValue(values.length ? values : undefined);
                    }}
                  >
                    {option.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        })}
        {isFiltered ? (
          <Button variant="ghost" size="sm" onClick={() => table.resetColumnFilters()}>
            Reset
            <X />
          </Button>
        ) : null}
        {toolbarSlot}
      </div>
      <div className="flex items-center gap-2">
        {selectedCount > 0 ? <span className="text-sm text-muted-foreground">{selectedCount} selected</span> : null}
        {exportName ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportCsv(table.getFilteredRowModel().rows.map((r) => r.original as Record<string, unknown>), exportName)}
          >
            <Download />
            Export
          </Button>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <SlidersHorizontal />
              View
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(checked) => column.toggleVisibility(!!checked)}
                  className="capitalize"
                >
                  {column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
