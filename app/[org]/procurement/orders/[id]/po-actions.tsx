"use client";

import { toast } from "sonner";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Can } from "@/components/shared/can";
import type { PoStatus } from "@/lib/data/procurement";

export function PoActions({ status }: { status: PoStatus }) {
  return (
    <div className="flex items-center gap-2">
      {status === "pending_approval" && (
        <Can permission="procurement.approve">
          <Button size="sm" onClick={() => toast.success("Purchase order approved (demo)")}>
            Approve
          </Button>
        </Can>
      )}
      <Button variant="ghost" size="sm" onClick={() => toast("Download isn't wired up in this demo")}>
        <Download /> Download PDF
      </Button>
    </div>
  );
}
