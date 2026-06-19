'use client';
import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Crown, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getTemplateById } from "@/lib/templates";
import { APP_CONFIG } from "@/lib/config";

export default function PaymentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template");
  const template = getTemplateById(templateId);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-12 md:py-20 max-w-5xl"
    >
      <button 
        onClick={() => router.back()}
        className="flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to templates
      </button>

      <div className="grid md:grid-cols-2 gap-12 lg:gap-24 items-center">
        {/* Left: Template Preview */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 px-4 py-2 rounded-full text-sm font-semibold shadow-sm border border-indigo-200 dark:border-indigo-800 transition-colors">
            <Crown className="w-4 h-4" />
            Premium Template Selected
          </div>
          
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-zinc-900">
            {template?.name || "Premium Template"}
          </h1>
          
          <p className="text-lg text-zinc-500">
            Unlock this exclusive design and elevate your professional presence.
          </p>

          <div className="relative rounded-2xl overflow-hidden border border-zinc-200 shadow-2xl shadow-zinc-200/50 aspect-video">
            <img 
              src={template?.image || "https://picsum.photos/seed/premium/800/600"} 
              alt="Premium Template Preview"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
              <span className="text-white font-medium">Live Preview</span>
            </div>
          </div>
        </div>

        {/* Right: Payment Options */}
        <div className="bg-white rounded-3xl p-8 md:p-10 border border-zinc-200 shadow-xl shadow-zinc-200/50">
          <h2 className="text-2xl font-semibold text-zinc-900 mb-6">Choose your plan</h2>
          
          <div className="space-y-4 mb-8">
            {/* Single Purchase */}
            <label className="relative flex flex-col p-6 border-2 border-zinc-900 rounded-2xl cursor-pointer bg-zinc-50/50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-[5px] border-zinc-900 bg-white"></div>
                  <span className="font-semibold text-zinc-900">Single Template</span>
                </div>
                <span className="text-xl font-bold text-zinc-900">$19</span>
              </div>
              <p className="text-sm text-zinc-500 ml-8">
                Lifetime access to {template?.name || "this template"} and all its future updates.
              </p>
            </label>

            {/* Pro Subscription */}
            <label className="relative flex flex-col p-6 border border-zinc-200 rounded-2xl cursor-pointer hover:border-zinc-300 transition-colors">
              <div className="absolute -top-3 right-6 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">
                Best Value
              </div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border border-zinc-300"></div>
                  <span className="font-semibold text-zinc-900">Pro Subscription</span>
                </div>
                <span className="text-xl font-bold text-zinc-900">$9<span className="text-sm font-normal text-zinc-500">/mo</span></span>
              </div>
              <p className="text-sm text-zinc-500 ml-8">
                Access to ALL premium templates, custom domains, and analytics.
              </p>
            </label>
          </div>

          <div className="space-y-4 mb-8">
            <h3 className="text-sm font-medium text-zinc-900">What's included:</h3>
            <ul className="space-y-3">
              {[
                "Fully customizable layout & colors",
                `Remove ${APP_CONFIG.appName} branding`,
                "SEO optimization tools",
                "Priority email support"
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-zinc-600">
                  <Check className="w-5 h-5 text-emerald-500 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <Button 
            className="w-full h-12 text-base"
            onClick={() => router.push("/builder")}
          >
            Continue to Payment
          </Button>
          
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4" />
            Secure payment powered by Stripe
          </div>
        </div>
      </div>
    </motion.div>
  );
}
