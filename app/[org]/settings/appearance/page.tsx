"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useOrg } from "@/components/shared/org-context";
import { orgs } from "@/lib/data/orgs";
import { cn } from "@/lib/utils";

function ThemeThumb({ variant }: { variant: "light" | "dark" | "system" }) {
  const pane = (dark: boolean) => (
    <div className={cn("flex h-full flex-1 gap-1 p-1.5", dark ? "bg-zinc-900" : "bg-zinc-50")}>
      <div className={cn("w-1/4 rounded-sm", dark ? "bg-zinc-800" : "bg-zinc-200")} />
      <div className="flex flex-1 flex-col gap-1">
        <div className={cn("h-1.5 w-3/4 rounded-sm", dark ? "bg-zinc-700" : "bg-zinc-300")} />
        <div className={cn("h-1.5 w-1/2 rounded-sm", dark ? "bg-zinc-700" : "bg-zinc-300")} />
        <div className="h-1.5 w-1/3 rounded-sm bg-primary" />
      </div>
    </div>
  );
  return (
    <div className="flex aspect-video w-full overflow-hidden rounded-md border">
      {variant === "system" ? (
        <>
          {pane(false)}
          {pane(true)}
        </>
      ) : (
        pane(variant === "dark")
      )}
    </div>
  );
}

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

export default function AppearancePage() {
  const { theme, setTheme } = useTheme();
  const org = useOrg();
  const [density, setDensity] = useState("comfortable");

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Theme</CardTitle>
          <CardDescription>How the interface looks on this device.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {THEMES.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-label={`${t.label} theme`}
              onClick={() => setTheme(t.value)}
              className={cn(
                "space-y-2 rounded-lg border p-2 text-left transition-colors hover:bg-accent/50",
                theme === t.value && "border-primary ring-1 ring-primary",
              )}
            >
              <ThemeThumb variant={t.value} />
              <p className="px-1 text-sm font-medium">{t.label}</p>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Accent</CardTitle>
          <CardDescription>Each organization carries its own accent color.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-4">
          {orgs.map((o) => (
            <button
              key={o.slug}
              type="button"
              aria-label={`${o.name} accent`}
              onClick={() => toast("Accent is set per organization — see docs/theming.md")}
              className={cn(
                "flex flex-col items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-accent/50",
                o.slug === org.slug && "border-primary",
              )}
            >
              <span className="size-8 rounded-full" style={{ backgroundColor: o.accent }} />
              <span className="text-xs text-muted-foreground">{o.name}</span>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Density</CardTitle>
          <CardDescription>How much breathing room tables and lists get.</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={density}
            onValueChange={(v) => {
              setDensity(v);
              toast("Density is a demo preference");
            }}
            className="gap-3"
          >
            <label className="flex items-center gap-2 text-sm">
              <RadioGroupItem value="comfortable" /> Comfortable
            </label>
            <label className="flex items-center gap-2 text-sm">
              <RadioGroupItem value="compact" /> Compact
            </label>
          </RadioGroup>
        </CardContent>
      </Card>
    </div>
  );
}
