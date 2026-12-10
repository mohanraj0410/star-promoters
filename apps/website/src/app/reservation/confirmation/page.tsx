import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default async function PaymentConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const sp = await searchParams;
  if (sp.ref) {
    redirect(`/reservation/${encodeURIComponent(sp.ref)}`);
  }

  return (
    <div className="container-editorial max-w-xl py-24 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-[#2F855A]" />
      <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
        Payment Confirmation
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">
        To check your live reservation receipt, open your unique reservation link (SP-RES-...) sent
        via WhatsApp and email, or call 75027 51555.
      </p>
      <Link
        href="/projects"
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0A1E37]"
      >
        <span>Explore Current Projects</span>
        <ArrowRight className="h-4 w-4 text-[#B8923D]" />
      </Link>
    </div>
  );
}
