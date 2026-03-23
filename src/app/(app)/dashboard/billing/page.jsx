'use client';

import { motion } from "motion/react";
import { CheckCircle2, Download, CreditCard, ShieldCheck, Zap, History, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function BillingPage() {
  return (
    <div className="space-y-10 pb-10 w-full transition-colors">
      <div>
        <h1 className="font-sans text-4xl font-extrabold text-ink mb-2 tracking-tight">Subscription</h1>
        <p className="text-muted font-medium text-lg">Manage your plan, payments, and billing history.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-700 dark:bg-stone-950 rounded-2xl p-8 text-white relative overflow-hidden group shadow-lg shadow-indigo-900/20 dark:shadow-none transition-colors border border-indigo-600/30 dark:border-stone-800"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Zap className="w-32 h-32 fill-current" />
          </div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center justify-between mb-8">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/20">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-200" />
                Active Subscription
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold tracking-tight">$9</span>
                <span className="text-sm font-medium text-white/70">/month</span>
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-3 tracking-tight">FolioCraft Pro</h2>
            <p className="text-white/80 mb-8 font-medium leading-relaxed">
              Unlock the full potential of your brand with unlimited custom domains and premium templates.
            </p>
            <div className="space-y-4 mb-8">
              {["Unlimited Custom Domains", "Advanced AI Customization", "HD Image Exports", "Priority Support 24/7"].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-sm font-semibold text-white/90">
                  <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-white">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  {feature}
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-auto">
              <Button className="flex-1 h-14 bg-white text-indigo-700 hover:bg-indigo-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200 border-0 rounded-xl font-bold transition-all shadow-sm">
                Switch to Yearly
              </Button>
              <Button variant="outline" className="flex-1 h-14 border-white/30 text-white hover:bg-white/10 rounded-xl font-bold transition-all">
                Cancel Plan
              </Button>
            </div>
          </div>
        </motion.div>

        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-surface p-8 rounded-2xl border border-border shadow-sm flex flex-col group transition-colors"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-ink tracking-tight">Payment Method</h2>
              <div className="w-12 h-12 bg-subtle rounded-xl flex items-center justify-center text-muted group-hover:text-accent transition-colors shadow-sm border border-border">
                <CreditCard className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center gap-6 p-6 bg-subtle/80 border border-border rounded-xl mb-8 flex-1 group-hover:border-accent/30 transition-colors">
              <div className="w-16 h-10 bg-surface rounded-lg flex items-center justify-center border border-border shadow-sm overflow-hidden">
                <span className="font-black text-blue-700 dark:text-blue-400 text-sm tracking-tighter italic">VISA</span>
              </div>
              <div>
                <p className="font-bold text-ink text-lg tracking-tight">•••• 4242</p>
                <p className="text-xs text-muted font-bold uppercase tracking-widest">Expires 12/26</p>
              </div>
              <div className="ml-auto">
                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-200 dark:border-emerald-800">Default</span>
              </div>
            </div>
            <Button variant="outline" className="w-full h-14 rounded-xl font-bold border-border text-ink hover:bg-subtle group-hover:border-accent transition-all shadow-sm">
              Update Billing Method
            </Button>
          </motion.div>

          <div className="bg-accent/5 dark:bg-indigo-900/10 rounded-2xl p-8 border border-accent/20 dark:border-indigo-900/30 transition-colors shadow-sm">
            <h3 className="text-xl font-bold text-ink dark:text-indigo-50 mb-2 tracking-tight">Need help with billing?</h3>
            <p className="text-muted dark:text-indigo-400/80 mb-6 font-medium text-sm leading-relaxed">
              If you have any questions about your invoices or subscription, our support team is here to help.
            </p>
            <Button className="bg-accent hover:bg-accent-hover text-white border-0 rounded-xl px-8 font-bold flex items-center gap-2 transition-all shadow-sm">
              Contact Support <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden transition-colors">
        <div className="p-8 border-b border-border flex items-center justify-between bg-subtle/50 transition-colors">
          <div>
            <h2 className="text-2xl font-bold text-ink mb-1 tracking-tight">Billing History</h2>
            <p className="text-muted text-sm font-medium">Download and manage your past invoices</p>
          </div>
          <div className="w-12 h-12 bg-surface rounded-xl border border-border flex items-center justify-center text-muted shadow-sm">
            <History className="w-6 h-6" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-[10px] text-muted uppercase tracking-[0.2em] font-black border-b border-border">
                <th className="px-8 py-5 font-black">Date</th>
                <th className="px-8 py-5 font-black">Description</th>
                <th className="px-8 py-5 font-black">Amount</th>
                <th className="px-8 py-5 font-black">Status</th>
                <th className="px-8 py-5 font-black text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { date: "Mar 1, 2026", desc: "Pro Subscription (Monthly)", amount: "$9.00", status: "Paid" },
                { date: "Feb 1, 2026", desc: "Pro Subscription (Monthly)", amount: "$9.00", status: "Paid" },
                { date: "Jan 1, 2026", desc: "Pro Subscription (Monthly)", amount: "$9.00", status: "Paid" },
              ].map((invoice, i) => (
                <tr key={i} className="hover:bg-subtle/50 transition-colors group">
                  <td className="px-8 py-6 text-ink font-bold">{invoice.date}</td>
                  <td className="px-8 py-6 text-muted font-medium">{invoice.desc}</td>
                  <td className="px-8 py-6 text-ink font-black tracking-tight text-lg">{invoice.amount}</td>
                  <td className="px-8 py-6">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-3 h-3" /> {invoice.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="w-10 h-10 rounded-lg bg-subtle text-muted hover:bg-accent hover:text-white transition-all flex items-center justify-center ml-auto border border-border hover:border-accent">
                      <Download className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
