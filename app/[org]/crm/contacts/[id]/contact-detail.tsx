"use client";

import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Handshake, Mail, Pencil, Phone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/shared/status-badge";
import { Timeline } from "@/components/shared/timeline";
import { EmptyState } from "@/components/shared/empty-state";
import { Can } from "@/components/shared/can";
import { formatMoney } from "@/lib/data/core";
import { DEAL_STAGES, type Contact, type ContactActivity, type Deal } from "@/lib/data/crm";

const STATUS_INTENT = { lead: "info", active: "ok", churned: "neutral" } as const;

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

type Note = { id: string; body: string; timestamp: string };

const SEED_NOTES: Note[] = [{ id: "seed-1", body: "Prefers email over phone for scheduling. Best reached mornings.", timestamp: "2026-06-02" }];

export function ContactDetail({ contact, activity, deals }: { contact: Contact; activity: ContactActivity[]; deals: Deal[] }) {
  const [notes, setNotes] = useState<Note[]>(SEED_NOTES);
  const [draft, setDraft] = useState("");

  function addNote() {
    if (!draft.trim()) return;
    setNotes((prev) => [{ id: `note-${Date.now()}`, body: draft.trim(), timestamp: new Date().toISOString().slice(0, 10) }, ...prev]);
    setDraft("");
    toast.success("Note added (demo)");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="text-xl">{initials(contact.name)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h1 className="font-display text-2xl tracking-tight">{contact.name}</h1>
              <p className="text-muted-foreground">
                {contact.title} @ {contact.company}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {contact.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="size-3.5" /> {contact.phone}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={contact.status} intent={STATUS_INTENT[contact.status]} />
            <Can permission="crm.edit">
              <Button variant="outline" onClick={() => toast("Contact editing isn't wired up in this demo")}>
                <Pencil /> Edit
              </Button>
            </Can>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="activity">
        <TabsList>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="deals">Deals</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="pt-4">
          {activity.length ? <Timeline items={activity} /> : <EmptyState icon={Handshake} title="No activity yet" />}
        </TabsContent>

        <TabsContent value="deals" className="pt-4">
          {deals.length ? (
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deal</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Close date</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deals.map((deal) => (
                    <TableRow key={deal.id}>
                      <TableCell className="font-medium">{deal.name}</TableCell>
                      <TableCell>{DEAL_STAGES.find((s) => s.id === deal.stage)?.label}</TableCell>
                      <TableCell>{deal.owner}</TableCell>
                      <TableCell>{format(new Date(deal.closeDate), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-right font-mono">{formatMoney(deal.value)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState icon={Handshake} title="No deals with this company" />
          )}
        </TabsContent>

        <TabsContent value="notes" className="space-y-4 pt-4">
          <div className="space-y-2">
            <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a note..." rows={3} />
            <Button size="sm" onClick={addNote}>
              Add note
            </Button>
          </div>
          <ul className="space-y-3">
            {notes.map((note) => (
              <li key={note.id} className="rounded-lg border p-3 text-sm">
                <p>{note.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">{note.timestamp}</p>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}
