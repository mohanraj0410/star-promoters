import React from "react";
import { PageHero } from "../../components/PageHero";

export const metadata = {
  title: "Terms of Use",
};

export default function TermsOfUsePage() {
  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Website Legal Notices"
        title="Terms of Use"
        breadcrumbs={[{ label: "Terms of Use" }]}
      />

      <div className="container-editorial max-w-4xl py-12 lg:py-16">
        <div className="space-y-6 rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] p-7 text-sm leading-relaxed text-[#2D3748] sm:p-10">
          <p>
            This website is operated by{" "}
            <strong>Star Promoters and Town City Developers Pvt. Ltd.</strong>, Pothanur,
            Chettipalayam Road, Coimbatore.
          </p>
          <div className="border-t border-[#E2E8F0] pt-5">
            <h2 className="text-base font-bold text-[#0F2C4F]">1. Illustrative Loan Estimates</h2>
            <p className="mt-2">
              The Loan Estimate (EMI) Calculator provides illustrative reducing-balance calculations
              only. Actual loan eligibility, interest rates, processing charges, and tenures depend
              exclusively on the lending bank or financial institution.
            </p>
          </div>
          <div className="border-t border-[#E2E8F0] pt-5">
            <h2 className="text-base font-bold text-[#0F2C4F]">
              2. Photo &amp; Illustration Labelling
            </h2>
            <p className="mt-2">
              Actual project photographs show the capture date and real on-site state. Artistic
              architectural elevations or planned layout concepts are explicitly labelled as
              &ldquo;Illustration&rdquo; or &ldquo;Planned Feature&rdquo;.
            </p>
          </div>
          <div className="border-t border-[#E2E8F0] pt-5">
            <h2 className="text-base font-bold text-[#0F2C4F]">
              3. Authoritative Plot Availability
            </h2>
            <p className="mt-2">
              Plot availability is served directly from the authoritative Star Promoters inventory
              database. Online reservations take effect only upon verified server-side payment
              gateway confirmation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
