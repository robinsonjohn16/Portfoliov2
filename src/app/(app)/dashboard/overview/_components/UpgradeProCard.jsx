import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";

export default function UpgradeProCard() {
  return (
    <Link
      href="/dashboard/pricing"
      className="group relative flex h-full min-h-[240px] overflow-hidden rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      style={{
        boxShadow:
          "0 14px 36px rgba(90, 80, 140, 0.16), inset 0 1px 0 rgba(255,255,255,0.28)",
      }}
      aria-label="Upgrade to Pro — unlock more features"
    >
      <Image
        src="/upgrade-pro-card-bg.png"
        alt=""
        fill
        sizes="(max-width: 1280px) 100vw, 380px"
        className="object-cover object-[70%_50%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        aria-hidden
      />

      {/* Tiny left tint for white type — keeps the art seamless */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#6d5cad]/40 via-[#6d5cad]/10 to-transparent sm:via-[#6d5cad]/15"
        aria-hidden
      />

      <div className="relative z-10 flex w-full max-w-[15.5rem] flex-col justify-center p-6 md:p-7">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-white/20 text-white ring-1 ring-white/35 backdrop-blur-md">
            <Crown className="h-4 w-4" strokeWidth={2.25} />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
            Pro
          </span>
        </div>

        <h3 className="font-builder text-[18px] font-bold leading-[1.25] tracking-[-0.02em] text-white md:text-[19px]">
          Unlock more. Achieve more.
        </h3>
        <p className="mt-2 text-[12.5px] font-medium leading-relaxed text-white/85">
            Advanced analytics, premium templates, and unlimited AI.
        </p>

        <span className="mt-5 inline-flex h-10 w-fit items-center gap-1.5 rounded-full bg-[#5b66d8] px-5 text-[13px] font-bold text-white shadow-[0_10px_22px_rgba(91,102,216,0.45)] transition-[transform,background] duration-200 group-hover:-translate-y-0.5 group-hover:bg-[#4f5ad0]">
          Upgrade to Pro
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
