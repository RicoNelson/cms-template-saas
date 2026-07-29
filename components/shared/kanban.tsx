"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type KanbanItem = { id: string; content: React.ReactNode };
export type KanbanColumn = {
  id: string;
  label: string;
  items: KanbanItem[];
  headerClassName?: string;
  footer?: React.ReactNode;
};

function KanbanCard({ item }: { item: KanbanItem }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: item.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={0}
      aria-roledescription="draggable deal"
      className={cn(
        "cursor-grab touch-none rounded-lg border bg-card p-3 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:cursor-grabbing",
        isDragging && "opacity-50"
      )}
    >
      {item.content}
    </div>
  );
}

function KanbanColumnView({ column }: { column: KanbanColumn }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <div className="flex w-72 min-w-72 shrink-0 flex-col gap-3 rounded-xl bg-muted/40 p-3">
      <div className="flex items-center justify-between px-1">
        <h3 className={cn("text-sm font-semibold", column.headerClassName)}>{column.label}</h3>
        <Badge variant="outline">{column.items.length}</Badge>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-16 flex-1 flex-col gap-2 rounded-lg p-1 transition-colors",
          isOver && "bg-primary/5 ring-1 ring-primary/20"
        )}
      >
        {column.items.map((item) => (
          <KanbanCard key={item.id} item={item} />
        ))}
      </div>
      {column.footer}
    </div>
  );
}

export function Kanban({ columns, onMove }: { columns: KanbanColumn[]; onMove: (itemId: string, toColumnId: string) => void }) {
  const [activeItem, setActiveItem] = useState<KanbanItem | null>(null);
  // ponytail: PointerSensor only, per brief's own snippet — full keyboard drag needs a
  // KeyboardSensor + coordinate getter; cards stay focusable/labeled (aria-roledescription)
  // for screen readers, add KeyboardSensor if keyboard-operable reordering is ever required.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function handleDragStart(event: DragStartEvent) {
    const item = columns.flatMap((c) => c.items).find((i) => i.id === event.active.id);
    setActiveItem(item ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over) onMove(String(active.id), String(over.id));
    setActiveItem(null);
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {columns.map((column) => (
          <KanbanColumnView key={column.id} column={column} />
        ))}
      </div>
      <DragOverlay>{activeItem ? <div className="w-72 rounded-lg border bg-card p-3 shadow-lg">{activeItem.content}</div> : null}</DragOverlay>
    </DndContext>
  );
}
