'use client';
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TEMPLATES } from "@/lib/templates";

export default function TemplatesPage() {
  const router = useRouter();

  const handleSelect = (template) => {
    const params = new URLSearchParams({ template: template.id });
    router.push(`/customize?${params.toString()}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]"
    >
      <div className="container mx-auto px-4 py-12 md:py-24">
        <div className="max-w-3xl mx-auto text-center mb-14 md:mb-16">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-subtle)] border border-[var(--color-border)] text-[var(--color-muted)] text-sm font-medium mb-6"
          >
            <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
            <span>Curated Collection</span>
          </motion.div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tighter text-[var(--color-ink)] mb-4 md:mb-6">
            Choose your <span className="text-[var(--color-accent)]">aesthetic</span>
          </h1>
          <p className="text-lg md:text-xl text-[var(--color-muted)] font-light">
            Select a starting point. You can customize everything later.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 max-w-6xl mx-auto">
          {TEMPLATES.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="group relative flex flex-col rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-300 hover:shadow-xl hover:border-[color-mix(in_oklab,var(--color-accent)_25%,transparent)] hover:-translate-y-1"
            >
              <div className="relative w-full overflow-hidden bg-[var(--color-subtle)] aspect-[4/3]">
                <img
                  src={template.image}
                  alt={template.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/80 via-[var(--color-ink)]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5 md:p-6">
                  <Button
                    onClick={() => handleSelect(template)}
                    className="w-full bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-subtle)] shadow-xl border-0"
                  >
                    Select Template <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="p-5 md:p-6 flex flex-col flex-1 min-h-0 relative z-20">
                <h3 className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[var(--color-ink)] mb-2">
                  {template.name}
                </h3>
                <p className="text-[var(--color-muted)] text-sm leading-relaxed font-light flex-1 line-clamp-2">
                  {template.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-muted)]">
                    <div className="w-6 h-6 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    </div>
                    <span>Fully customizable</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="md:hidden shrink-0 text-[var(--color-ink)] hover:bg-[var(--color-subtle)]"
                    onClick={() => handleSelect(template)}
                  >
                    Select
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
