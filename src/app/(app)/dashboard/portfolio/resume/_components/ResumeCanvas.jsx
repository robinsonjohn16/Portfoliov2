'use client';

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Trash2 } from "lucide-react";
import { RESUME_BLOCKS } from "@/lib/resume/blocks";
import { ResumeBlockIcon } from "./resumeIcons";

function BlockChip({ block, selected, onSelect, onToggleHidden, onRemove }) {
  const def = RESUME_BLOCKS[block.type];
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : block.hidden ? 0.55 : 1,
    zIndex: isDragging ? 30 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onSelect(block.id)}
      className={`flex items-center gap-2.5 rounded-[14px] border bg-white dark:bg-white/[0.03] px-3 py-2.5 cursor-pointer transition-colors ${
        selected
          ? "border-accent/60 ring-2 ring-accent/20"
          : "border-border dark:border-white/[0.08] hover:border-accent/30"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Drag to reorder ${def?.label || block.type}`}
        className="text-muted/50 hover:text-muted cursor-grab active:cursor-grabbing shrink-0"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="w-7 h-7 rounded-[10px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
        <ResumeBlockIcon name={def?.icon} className="w-3.5 h-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12.5px] font-semibold text-ink truncate">{def?.label || block.type}</p>
      </div>
      <span
        className={`text-[9.5px] font-bold uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[6px] shrink-0 ${
          def?.family === "bound"
            ? "bg-accent-soft text-accent dark:bg-accent-muted"
            : "bg-subtle text-muted dark:bg-white/[0.06]"
        }`}
      >
        {def?.family || "free"}
      </span>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onToggleHidden(block.id); }}
        aria-label={block.hidden ? `Show ${def?.label}` : `Hide ${def?.label}`}
        className="p-1.5 rounded-[8px] text-muted hover:text-ink hover:bg-subtle dark:hover:bg-white/[0.06] transition-colors shrink-0"
      >
        {block.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onRemove(block.id); }}
        aria-label={`Remove ${def?.label || block.type} block`}
        className="p-1.5 rounded-[8px] text-muted hover:text-danger hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function DropZone({ id, title, blocks, selectedId, onSelect, onToggleHidden, onRemove }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted mb-2.5 px-0.5">{title}</p>
      <div
        ref={setNodeRef}
        className={`space-y-2 min-h-[96px] rounded-[16px] p-2.5 border-2 border-dashed transition-colors ${
          isOver ? "border-accent/50 bg-accent-soft/25 dark:bg-accent-muted/15" : "border-transparent"
        }`}
      >
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.map((block) => (
            <BlockChip
              key={block.id}
              block={block}
              selected={selectedId === block.id}
              onSelect={onSelect}
              onToggleHidden={onToggleHidden}
              onRemove={onRemove}
            />
          ))}
        </SortableContext>
        {!blocks.length && (
          <p className="text-[12px] text-muted text-center py-6">
            Drop a block here, or add one from the palette.
          </p>
        )}
      </div>
    </div>
  );
}

/** Center pane — two dnd-kit sortable drop zones (`main` / `sidebar`) matching doc.page columns. */
export default function ResumeCanvas({ blocks, selectedId, onSelect, onToggleHidden, onRemove }) {
  const main = blocks.filter((b) => b.area !== "sidebar");
  const sidebar = blocks.filter((b) => b.area === "sidebar");

  return (
    <div className="builder-card p-4 md:p-5 space-y-6">
      <DropZone
        id="main"
        title="Main column"
        blocks={main}
        selectedId={selectedId}
        onSelect={onSelect}
        onToggleHidden={onToggleHidden}
        onRemove={onRemove}
      />
      <DropZone
        id="sidebar"
        title="Sidebar"
        blocks={sidebar}
        selectedId={selectedId}
        onSelect={onSelect}
        onToggleHidden={onToggleHidden}
        onRemove={onRemove}
      />
    </div>
  );
}
