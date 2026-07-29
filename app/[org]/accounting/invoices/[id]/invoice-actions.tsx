"use client";

import { toast } from "sonner";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Can } from "@/components/shared/can";
import type { Invoice } from "@/lib/data/accounting";

export function InvoiceActions({ status }: { status: Invoice["status"] }) {
  return (
    <div className="flex items-center gap-2 print:hidden">
      {status !== "paid" && (
        <Can permission="accounting.edit">
          <Button size="sm" onClick={() => toast.success("Invoice marked paid (demo)")}>
            Mark paid
          </Button>
        </Can>
      )}
      <Button variant="outline" size="sm" onClick={() => window.print()}>
        <Printer /> Print / PDF
      </Button>
    </div>
  );
}
