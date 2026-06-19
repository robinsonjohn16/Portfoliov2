'use client';
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Sparkles, Zap, Layout, Globe } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";

const PERKS = [
  { icon: Zap,    label: "Instant setup",      desc: "Live in under 60 seconds" },
  { icon: Layout, label: "Fully customizable",  desc: "Every detail editable" },
  { icon: Globe,  label: "Custom domain ready", desc: "Connect your own domain" },
];

export default function TemplatesPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">

      {/* ── Hero ── */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.04)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full blur-[130px] opacity-10 bg-violet-500 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 text-violet-600 dark:text-violet-400 text-sm font-semibold mb-8">
            <Sparkles className="w-4 h-4" />
            {TEMPLATES.length} professionally designed templates
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[var(--color-ink)] mb-5 leading-[1.1]">
            Find your perfect{" "}
            <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              template
            </span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-[var(--color-muted)] max-w-2xl mx-auto mb-12 leading-relaxed">
            Every template is fully customizable. Pick one that speaks to you and make it yours in minutes — no design skills needed.
          </motion.p>

          {/* Perks row */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }}
            className="flex flex-wrap justify-center gap-3">
            {PERKS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm text-sm text-[var(--color-muted)]">
                <div className="w-6 h-6 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                </div>
                <span className="font-semibold text-[var(--color-ink)]">{label}</span>
                <span className="hidden sm:inline text-[var(--color-muted)]">— {desc}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Grid ── */}
      <section className="pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEMPLATES.map((template, i) => (
              <motion.div key={template.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="group relative flex flex-col rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] hover:shadow-2xl hover:border-violet-300/60 dark:hover:border-violet-500/40 hover:-translate-y-2 transition-all duration-300">

                {/* Image */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-subtle)]">
                  <img
                    src={template.image}
                    alt={template.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Hover overlay CTA */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                    <button
                      onClick={() => router.push("/builder")}
                      className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-white hover:bg-slate-50 text-slate-900 text-sm font-bold shadow-xl transition-all active:scale-[0.98]">
                      Use this template <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Free badge */}
                  <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-full">
                    Free
                  </span>
                </div>

                {/* Card body */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-lg text-[var(--color-ink)] group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors mb-1">
                    {template.name}
                  </h3>
                  <p className="text-sm text-[var(--color-muted)] leading-relaxed flex-1">
                    {template.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)]">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      Fully customizable
                    </span>
                    <button
                      onClick={() => router.push("/builder")}
                      className="flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline underline-offset-2 shrink-0">
                      Use <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="mt-20 rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-10 md:p-14 text-center relative overflow-hidden shadow-2xl shadow-violet-500/25">
            <div className="absolute top-0 right-0 w-56 h-56 rounded-full blur-3xl bg-white/10 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full blur-3xl bg-white/10 translate-y-1/2 -translate-x-1/4 pointer-events-none" />
            <div className="relative z-10">
              <p className="text-white/70 text-sm font-medium mb-3">Can't decide?</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 tracking-tight">Start with any template — switch anytime.</h2>
              <p className="text-white/70 mb-8 max-w-md mx-auto">You can always change your template later from the dashboard. Nothing is permanent.</p>
              <button
                onClick={() => router.push("/builder")}
                className="inline-flex items-center gap-2.5 h-13 px-9 py-3 rounded-2xl bg-white hover:bg-slate-50 text-violet-700 font-bold text-base shadow-xl transition-all hover:-translate-y-0.5">
                Start building now <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
