"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, selectColumn } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Can } from "@/components/shared/can";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { currentUser } from "@/lib/data/orgs";
import type { Contact } from "@/lib/data/crm";

const STATUS_INTENT = { lead: "info", active: "ok", churned: "neutral" } as const;

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter a valid phone number"),
  company: z.string().min(1, "Select a company"),
  title: z.string().min(2, "Title is required"),
  status: z.enum(["lead", "active", "churned"]),
});
type FormValues = z.infer<typeof schema>;

function NewContactSheet({ companies, onCreate }: { companies: string[]; onCreate: (values: FormValues) => void }) {
  const [open, setOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", company: companies[0] ?? "", title: "", status: "lead" },
  });

  function onSubmit(values: FormValues) {
    onCreate(values);
    toast.success("Contact created (demo)");
    reset();
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Can permission="crm.edit">
        <SheetTrigger asChild>
          <Button size="sm">
            <UserPlus /> New contact
          </Button>
        </SheetTrigger>
      </Can>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>New contact</SheetTitle>
          <SheetDescription>Add a person at one of your companies.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
            <FieldError errors={errors.name ? [errors.name] : undefined} />
          </Field>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} />
            <FieldError errors={errors.email ? [errors.email] : undefined} />
          </Field>
          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="phone">Phone</FieldLabel>
            <Input id="phone" {...register("phone")} aria-invalid={!!errors.phone} />
            <FieldError errors={errors.phone ? [errors.phone] : undefined} />
          </Field>
          <Field data-invalid={!!errors.company}>
            <FieldLabel htmlFor="company">Company</FieldLabel>
            <Controller
              name="company"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="company" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={errors.company ? [errors.company] : undefined} />
          </Field>
          <Field data-invalid={!!errors.title}>
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <Input id="title" {...register("title")} aria-invalid={!!errors.title} />
            <FieldError errors={errors.title ? [errors.title] : undefined} />
          </Field>
          <Field data-invalid={!!errors.status}>
            <FieldLabel>Status</FieldLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <RadioGroup value={field.value} onValueChange={field.onChange} className="flex flex-row gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="lead" /> Lead
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="active" /> Active
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value="churned" /> Churned
                  </label>
                </RadioGroup>
              )}
            />
            <FieldError errors={errors.status ? [errors.status] : undefined} />
          </Field>
          <SheetFooter className="px-0">
            <Button type="submit">Create contact</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export function ContactsTable({ data }: { data: Contact[] }) {
  // ponytail: local state seeded from server data, same demo-mutation convention as
  // posts-table.tsx — no backend, so create just needs to look convincing.
  const [contacts, setContacts] = useState(data);
  const companies = Array.from(new Set(data.map((c) => c.company)));
  const owners = Array.from(new Set(data.map((c) => c.owner)));

  function addContact(values: FormValues) {
    const contact: Contact = {
      id: `c-${Date.now()}`,
      ...values,
      owner: currentUser.name,
      lastActivity: new Date().toISOString().slice(0, 10),
    };
    setContacts((prev) => [contact, ...prev]);
  }

  const columns: ColumnDef<Contact>[] = [
    selectColumn<Contact>(),
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => (
        <Link href={`contacts/${row.original.id}`} className="flex items-center gap-3 hover:underline" onClick={(e) => e.stopPropagation()}>
          <Avatar size="sm">
            <AvatarFallback>{initials(row.original.name)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">{row.original.email}</span>
          </div>
        </Link>
      ),
    },
    {
      accessorKey: "company",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />,
    },
    {
      accessorKey: "title",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Title" />,
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={STATUS_INTENT[row.original.status]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "owner",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Owner" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "lastActivity",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Last activity" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.lastActivity), "MMM d, yyyy")}</span>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={contacts}
      searchKey="name"
      searchPlaceholder="Search contacts..."
      facets={[
        {
          column: "status",
          title: "Status",
          options: [
            { label: "Lead", value: "lead" },
            { label: "Active", value: "active" },
            { label: "Churned", value: "churned" },
          ],
        },
        { column: "owner", title: "Owner", options: owners.map((o) => ({ label: o, value: o })) },
      ]}
      exportName="contacts"
      toolbarSlot={<NewContactSheet companies={companies} onCreate={addContact} />}
    />
  );
}
