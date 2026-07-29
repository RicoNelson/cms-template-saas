"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CalendarIcon, Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, selectColumn } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatMoney } from "@/lib/data/core";
import type { Expense } from "@/lib/data/accounting";
import { cn } from "@/lib/utils";

const STATUS_INTENT = { pending: "warn", approved: "info", reimbursed: "ok" } as const;
const CATEGORIES = ["Travel", "Meals & Entertainment", "Office Supplies", "Software & Subscriptions", "Freight & Logistics", "Utilities", "Professional Services", "Equipment", "Marketing", "Fuel"];

const schema = z.object({
  vendor: z.string().min(2, "Vendor is required"),
  amount: z.number({ error: "Enter an amount" }).positive("Enter an amount greater than 0"),
  category: z.string().min(1, "Select a category"),
  date: z.date({ error: "Select a date" }),
  method: z.enum(["card", "transfer", "cash"]),
});
type FormValues = z.infer<typeof schema>;

function NewExpenseSheet({ onCreate }: { onCreate: (values: FormValues) => void }) {
  const [open, setOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { vendor: "", amount: 0, category: CATEGORIES[0], date: new Date(), method: "card" },
  });

  function onSubmit(values: FormValues) {
    onCreate(values);
    toast.success("Expense added (demo)");
    reset();
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Can permission="accounting.edit">
        <SheetTrigger asChild>
          <Button size="sm">
            <Plus /> Add expense
          </Button>
        </SheetTrigger>
      </Can>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Add expense</SheetTitle>
          <SheetDescription>Log a new vendor expense for reimbursement or approval.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <Field data-invalid={!!errors.vendor}>
            <FieldLabel htmlFor="vendor">Vendor</FieldLabel>
            <Input id="vendor" {...register("vendor")} aria-invalid={!!errors.vendor} />
            <FieldError errors={errors.vendor ? [errors.vendor] : undefined} />
          </Field>
          <Field data-invalid={!!errors.amount}>
            <FieldLabel htmlFor="amount">Amount</FieldLabel>
            <Input id="amount" type="number" step="0.01" min="0" {...register("amount", { valueAsNumber: true })} aria-invalid={!!errors.amount} />
            <FieldError errors={errors.amount ? [errors.amount] : undefined} />
          </Field>
          <Field data-invalid={!!errors.category}>
            <FieldLabel htmlFor="category">Category</FieldLabel>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="category" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={errors.category ? [errors.category] : undefined} />
          </Field>
          <Field data-invalid={!!errors.date}>
            <FieldLabel htmlFor="date">Date</FieldLabel>
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button id="date" variant="outline" className={cn("w-full justify-start font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon />
                      {field.value ? format(field.value, "MMM d, yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} />
                  </PopoverContent>
                </Popover>
              )}
            />
            <FieldError errors={errors.date ? [errors.date] : undefined} />
          </Field>
          <Field data-invalid={!!errors.method}>
            <FieldLabel>Method</FieldLabel>
            <Controller
              name="method"
              control={control}
              render={({ field }) => (
                <RadioGroup value={field.value} onValueChange={field.onChange} className="flex flex-row gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="card" /> Card
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="transfer" /> Transfer
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="cash" /> Cash
                  </label>
                </RadioGroup>
              )}
            />
            <FieldError errors={errors.method ? [errors.method] : undefined} />
          </Field>
          <SheetFooter className="px-0">
            <Button type="submit">Add expense</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export function ExpensesTable({ data }: { data: Expense[] }) {
  // ponytail: local state seeded from server data, same demo-mutation convention as
  // contacts-table.tsx — no backend, so create just needs to look convincing.
  const [expenses, setExpenses] = useState(data);
  const categories = Array.from(new Set(data.map((e) => e.category)));

  function addExpense(values: FormValues) {
    const expense: Expense = {
      id: `e-${Date.now()}`,
      vendor: values.vendor,
      category: values.category,
      amount: Math.round(values.amount * 100),
      date: values.date.toISOString().slice(0, 10),
      method: values.method,
      status: "pending",
    };
    setExpenses((prev) => [expense, ...prev]);
  }

  const columns: ColumnDef<Expense>[] = [
    selectColumn<Expense>(),
    {
      accessorKey: "vendor",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Vendor" />,
    },
    {
      accessorKey: "category",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "date",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.date), "MMM d, yyyy")}</span>,
    },
    {
      accessorKey: "method",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Method" />,
      cell: ({ row }) => <span className="font-mono text-xs capitalize">{row.original.method}</span>,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={STATUS_INTENT[row.original.status]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "amount",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
      cell: ({ row }) => <div className="text-right font-mono">{formatMoney(row.original.amount)}</div>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={expenses}
      searchKey="vendor"
      searchPlaceholder="Search expenses..."
      facets={[
        { column: "category", title: "Category", options: categories.map((c) => ({ label: c, value: c })) },
        {
          column: "method",
          title: "Method",
          options: [
            { label: "Card", value: "card" },
            { label: "Transfer", value: "transfer" },
            { label: "Cash", value: "cash" },
          ],
        },
        {
          column: "status",
          title: "Status",
          options: [
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Reimbursed", value: "reimbursed" },
          ],
        },
      ]}
      exportName="expenses"
      toolbarSlot={<NewExpenseSheet onCreate={addExpense} />}
    />
  );
}
