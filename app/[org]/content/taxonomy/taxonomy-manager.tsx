"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Can } from "@/components/shared/can";
import { toast } from "sonner";
import type { Term } from "@/lib/data/content";

function TermList({ title, kind, initial }: { title: string; kind: "category" | "tag"; initial: Term[] }) {
  // ponytail: local state only, per the brief — no backing store to sync add/delete to.
  const [terms, setTerms] = useState(initial);
  const [value, setValue] = useState("");

  function add() {
    const name = value.trim();
    if (!name) return;
    setTerms((prev) => [...prev, { id: `${kind}-${Date.now()}`, name, slug: name.toLowerCase().replace(/\s+/g, "-"), kind, count: 0 }]);
    setValue("");
    toast.success(`${kind === "category" ? "Category" : "Tag"} added (demo)`);
  }

  function remove(id: string) {
    setTerms((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {terms.map((term) => (
          <div key={term.id} className="group flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted">
            <span className="text-sm">{term.name}</span>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{term.count}</Badge>
              <Can permission="content.edit">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="opacity-0 group-hover:opacity-100"
                  onClick={() => remove(term.id)}
                  aria-label={`Remove ${term.name}`}
                >
                  <X />
                </Button>
              </Can>
            </div>
          </div>
        ))}
        {terms.length === 0 && <p className="px-2 py-1.5 text-sm text-muted-foreground">No {kind === "category" ? "categories" : "tags"} yet.</p>}
        <Can permission="content.edit">
          <div className="flex items-center gap-2 pt-2">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`Add ${kind}...`}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  add();
                }
              }}
              className="h-8"
            />
            <Button type="button" size="icon-sm" variant="outline" onClick={add} aria-label={`Add ${kind}`}>
              <Plus />
            </Button>
          </div>
        </Can>
      </CardContent>
    </Card>
  );
}

export function TaxonomyManager({ terms }: { terms: Term[] }) {
  const categories = terms.filter((t) => t.kind === "category");
  const tags = terms.filter((t) => t.kind === "tag");

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <TermList title="Categories" kind="category" initial={categories} />
      <TermList title="Tags" kind="tag" initial={tags} />
    </div>
  );
}
