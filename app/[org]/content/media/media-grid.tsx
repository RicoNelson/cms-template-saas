"use client";

import { useMemo, useState } from "react";
import { Eye, FileText, Image as ImageIcon, Trash2, Upload, Video } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Can } from "@/components/shared/can";
import { toast } from "sonner";
import type { MediaItem } from "@/lib/data/content";

const KIND_ICON = { image: ImageIcon, video: Video, doc: FileText } as const;

export function MediaGrid({ data }: { data: MediaItem[] }) {
  // ponytail: local state seeded from server data — delete only needs to feel real
  // in a mock-data demo, nothing persists server-side.
  const [items, setItems] = useState(data);
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<string[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch = !query || item.name.toLowerCase().includes(query);
      const matchesKind = kind.length === 0 || kind.includes(item.kind);
      return matchesSearch && matchesKind;
    });
  }, [items, search, kind]);

  function remove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("Media deleted (demo)");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Input placeholder="Search media..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 w-[200px]" />
          <ToggleGroup type="multiple" variant="outline" size="sm" value={kind} onValueChange={setKind}>
            <ToggleGroupItem value="image">Images</ToggleGroupItem>
            <ToggleGroupItem value="video">Video</ToggleGroupItem>
            <ToggleGroupItem value="doc">Docs</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <Can permission="content.edit">
          <Button size="sm" onClick={() => setUploadOpen(true)}>
            <Upload /> Upload
          </Button>
        </Can>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No media found" description="Try a different search or filter." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((item) => {
            const Icon = KIND_ICON[item.kind];
            return (
              <div key={item.id} className="overflow-hidden rounded-lg border">
                <div className="group relative aspect-video" style={{ background: item.tone }}>
                  <div className="flex h-full items-center justify-center">
                    <Icon className="size-8 text-foreground/40" />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/80 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button size="icon-sm" variant="outline" onClick={() => toast(item.name)} aria-label={`View ${item.name}`}>
                      <Eye />
                    </Button>
                    <Can permission="content.edit">
                      <Button size="icon-sm" variant="outline" onClick={() => remove(item.id)} aria-label={`Delete ${item.name}`}>
                        <Trash2 />
                      </Button>
                    </Can>
                  </div>
                </div>
                <div className="space-y-0.5 p-2">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.size}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload media</DialogTitle>
            <DialogDescription>Drag files here or browse — this is a demo, nothing is actually uploaded.</DialogDescription>
          </DialogHeader>
          <button
            type="button"
            onClick={() => {
              toast.success("File uploaded (demo)");
              setUploadOpen(false);
            }}
            className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
          >
            <Upload className="size-5" />
            Drop files or click to browse
          </button>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
