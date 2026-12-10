import React from "react";
import { PageHero } from "../../components/PageHero";

export const metadata = {
  title: "Privacy Policy (DPDP Act 2023)",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Digital Personal Data Protection Act 2023"
        title="Privacy Policy"
        breadcrumbs={[{ label: "Privacy Policy" }]}
      />

      <div className="container-editorial max-w-4xl py-12 lg:py-16">
        <div className="space-y-6 rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] p-7 text-sm leading-relaxed text-[#2D3748] sm:p-10">
          <p>
            <strong>Star Promoters and Town City Developers Pvt. Ltd.</strong> (&ldquo;Star
            Promoters&rdquo;) collects only the contact and transaction details strictly required to
            confirm site visits, answer property enquiries, verify buyer mobile OTPs, and issue
            ₹10,000 reservation receipts.
          </p>
          <div className="border-t border-[#E2E8F0] pt-5">
            <h2 className="text-base font-bold text-[#0F2C4F]">What Data We Collect &amp; Why</h2>
            <p className="mt-2">
              Name, mobile number, email address, city/country, NRI declaration, and optional
              property preferences are stored securely on servers located in India solely to fulfill
              your property enquiry or online reservation.
            </p>
          </div>
          <div className="border-t border-[#E2E8F0] pt-5">
            <h2 className="text-base font-bold text-[#0F2C4F]">Payment Security</h2>
            <p className="mt-2">
              Card, UPI, and net-banking credentials never touch Star Promoters servers and are
              processed exclusively by our authorized Indian payment gateway using verified
              server-side webhooks.
            </p>
          </div>
          <div className="border-t border-[#E2E8F0] pt-5">
            <h2 className="text-base font-bold text-[#0F2C4F]">
              Data Retention &amp; Deletion Requests
            </h2>
            <p className="mt-2">
              Lead contact records follow configurable retention policies (standard 36 months unless
              renewed), while statutory payment &amp; reservation records are preserved as required
              by Indian accounting and RERA laws even after a deletion request. To request data
              access or deletion, write to <strong>admin@starpromoters.in</strong> or call{" "}
              <strong>75027 51555</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
