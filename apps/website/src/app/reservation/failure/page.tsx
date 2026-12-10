import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, PhoneCall } from "lucide-react";

export default async function PaymentFailurePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="container-editorial max-w-xl py-24 text-center">
      <AlertTriangle className="mx-auto h-12 w-12 text-[#C05621]" />
      <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
        Payment Was Not Completed
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">
        {sp.ref
          ? `Reservation ${sp.ref} was not charged and the temporary plot block has been released back to Available.`
          : "Your payment attempt did not complete and no reservation was confirmed."}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-[#718096]">
        If money was debited by your bank, our hourly reconciliation check automatically verifies
        and issues a refund or confirms your booking.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/projects"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0A1E37]"
        >
          <span>Return to Live Plots</span>
          <ArrowRight className="h-4 w-4 text-[#B8923D]" />
        </Link>
        <a
          href="tel:+917502751555"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#CBD5E0] bg-white px-5 py-2.5 text-sm font-semibold tabular-nums text-[#0F2C4F] hover:border-[#0F2C4F]"
        >
          <PhoneCall className="h-4 w-4 text-[#B8923D]" />
          <span>Call 75027 51555</span>
        </a>
      </div>
    </div>
  );
}
