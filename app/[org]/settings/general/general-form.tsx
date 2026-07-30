"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Can } from "@/components/shared/can";
import { useOrg } from "@/components/shared/org-context";

const TIMEZONES = ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Stockholm", "Asia/Singapore", "Asia/Tokyo"];
const CURRENCIES = ["USD", "EUR", "GBP", "SEK", "SGD"];

const schema = z.object({
  name: z.string().min(2, "Organization name is required"),
  timezone: z.string(),
  currency: z.string(),
});
type FormValues = z.infer<typeof schema>;

export function GeneralForm() {
  const org = useOrg();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: org.name, timezone: "Europe/Stockholm", currency: "USD" },
  });

  function onSubmit() {
    toast.success("Settings saved (demo)");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Organization</CardTitle>
          <CardDescription>Basic details about your workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="general-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="org-name">Name</FieldLabel>
              <Input id="org-name" {...register("name")} aria-invalid={!!errors.name} />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>
            <Field>
              <FieldLabel htmlFor="org-slug">Slug</FieldLabel>
              <Input id="org-slug" value={org.slug} disabled className="font-mono" />
              <FieldDescription>The slug is set at creation and appears in every URL.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="org-timezone">Timezone</FieldLabel>
              <Controller
                name="timezone"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="org-timezone" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="org-currency">Currency</FieldLabel>
              <Controller
                name="currency"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="org-currency" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </form>
        </CardContent>
        <CardFooter className="justify-end">
          <Can permission="settings.edit">
            <Button type="submit" form="general-form">
              Save changes
            </Button>
          </Can>
        </CardFooter>
      </Card>

      <Can permission="settings.edit">
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="font-display text-xl">Danger zone</CardTitle>
            <CardDescription>Irreversible actions. Proceed with care.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">Permanently delete this organization and all of its data.</p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete organization</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {org.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently removes the organization, its members, and all data. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => toast("Organization deletion is disabled in the demo")}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </Can>
    </div>
  );
}
