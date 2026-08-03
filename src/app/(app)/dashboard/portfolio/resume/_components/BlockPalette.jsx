'use client';

import { useDraggable } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { RESUME_BLOCKS } from "@/lib/resume/blocks";
import { ResumeBlockIcon } from "./resumeIcons";

const GROUPS = [
  { id: "bound", title: "Content blocks", hint: "Pulled live from your portfolio." },
  { id: "free", title: "Basic blocks", hint: "Freeform text you write yourself." },
];

function PaletteItem({ type, def, onAdd }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${type}`,
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`group flex items-center gap-2.5 rounded-[12px] border border-border dark:border-white/[0.08] bg-white dark:bg-white/[0.03] px-3 py-2.5 cursor-grab active:cursor-grabbing transition-opacity ${
        isDragging ? "opacity-40" : "hover:border-accent/40 hover:bg-accent-soft/30 dark:hover:bg-accent-muted/20"
      }`}
    >
      <div className="w-7 h-7 rounded-[10px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
        <ResumeBlockIcon name={def.icon} className="w-3.5 h-3.5" />
      </div>
      <span className="text-[12.5px] font-semibold text-ink flex-1 min-w-0 truncate">{def.label}</span>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onAdd(type); }}
        aria-label={`Add ${def.label} block`}
        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 w-6 h-6 rounded-[8px] bg-accent text-white flex items-center justify-center shrink-0 transition-opacity"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

/** Left pane — grouped list of block types. Drag onto the canvas, or click + to append. */
export default function BlockPalette({ onAdd }) {
  const byFamily = { bound: [], free: [] };
  for (const def of Object.values(RESUME_BLOCKS)) {
    (byFamily[def.family] || byFamily.free).push(def);
  }

  return (
    <div className="builder-card p-4 space-y-5 lg:sticky lg:top-4">
      {GROUPS.map((group) => (
        <div key={group.id}>
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted mb-0.5">{group.title}</p>
          <p className="text-[11px] text-muted mb-2.5">{group.hint}</p>
          <div className="space-y-1.5">
            {byFamily[group.id].map((def) => (
              <PaletteItem key={def.type} type={def.type} def={def} onAdd={onAdd} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
