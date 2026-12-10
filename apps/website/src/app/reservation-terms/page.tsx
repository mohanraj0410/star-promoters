import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "../../components/PageHero";
import { fetchActiveTerms } from "../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Online Reservation Terms & Conditions",
};

export default async function ReservationTermsPage() {
  const { terms } = await fetchActiveTerms().catch(() => ({ terms: null }));

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow={`Terms Version ${terms?.version || "v1.1"}`}
        title={terms?.title || "Online Plot Reservation Terms & Conditions"}
        breadcrumbs={[{ label: "Reservation Terms" }]}
      />

      <div className="container-editorial max-w-4xl py-12 lg:py-16">
        <div className="whitespace-pre-line rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] p-7 text-sm leading-relaxed text-[#2D3748] sm:p-10">
          {terms?.body ||
            "Rs. 10,000 online reservation holds your selected plot for 5 days from payment confirmation and is adjusted against plot price upon signing the Agreement for Sale."}
        </div>
        <div className="mt-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F2C4F] hover:text-[#B8923D]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Browse Current Projects</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
