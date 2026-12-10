"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  PhoneCall,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { apiRequest, getApiBaseUrl } from "@star-promoters/api-client";
import { Badge, Button, Skeleton } from "@star-promoters/ui";
import { formatIstDateTime, formatPaiseToInr } from "@star-promoters/utils";

interface ReservationReceiptPayload {
  reservation: {
    id: string;
    ref: string;
    type: "PLOT" | "LAUNCH";
    status: string;
    buyerName: string;
    buyerMobileMasked: string;
    buyerEmailMasked: string;
    buyerCity: string;
    buyerCountry: string;
    nri: boolean;
    amountPaise: number;
    paidAt?: string | null;
    validUntil?: string | null;
    cancelReason?: string | null;
    project: {
      id: string;
      name: string;
      slug: string;
      area: string;
      city: string;
      dtcpNo?: string | null;
      reraNo?: string | null;
    };
    plot?: {
      id: string;
      plotNo: string;
      sizeCents: number;
      sizeSqft: number;
      facing: string;
      roadWidthFt?: number | null;
      totalPricePaise: number;
    } | null;
    payment?: {
      gatewayOrderId: string;
      gatewayPaymentId?: string | null;
      method?: string | null;
      status: string;
      refundStatus?: string | null;
    } | null;
  };
}

export default function ReservationStatusPage() {
  const params = useParams<{ reference: string }>();
  const ref = String(params.reference || "");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["reservation", ref],
    queryFn: () =>
      apiRequest<ReservationReceiptPayload>(`/api/reservations/${encodeURIComponent(ref)}`),
    refetchInterval: (q) =>
      q.state.data?.reservation?.status === "PENDING_PAYMENT" ? 3000 : false,
  });

  useEffect(() => {
    if (data?.reservation?.status !== "PENDING_PAYMENT") return;
    const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [data?.reservation?.status]);

  if (isLoading) {
    return (
      <div className="container-editorial max-w-3xl space-y-4 py-14">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isError || !data?.reservation) {
    return (
      <div className="container-editorial max-w-2xl py-24 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-[#C05621]" />
        <h1 className="mt-4 text-2xl font-bold text-[#0F2C4F]">
          Reservation Reference Not Found
        </h1>
        <p className="mt-2 text-sm text-[#4A5568]">
          Please double-check reference <strong>{ref}</strong> or call our Coimbatore support desk
          on <strong>75027 51555</strong>.
        </p>
        <Link
          href="/projects"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <span>Browse Projects</span>
          <ArrowRight className="h-4 w-4 text-[#B8923D]" />
        </Link>
      </div>
    );
  }

  const r = data.reservation;
  const isConfirmed = ["BOOKED", "CONVERTED", "SOLD"].includes(r.status);
  const isPending = r.status === "PENDING_PAYMENT";
  const isConflict = r.status === "PAID_CONFLICT";
  const pdfUrl = `${getApiBaseUrl()}/api/reservations/${encodeURIComponent(r.ref)}/receipt.pdf`;

  return (
    <div className="bg-[#F7FAFC] py-14 lg:py-20">
      <div className="container-editorial max-w-3xl">
        <div className="overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-white">
          {/* Status Header */}
          <div
            className={`px-6 py-7 text-white sm:px-8 ${
              isConfirmed ? "bg-[#0F2C4F]" : isPending ? "bg-[#2B6CB0]" : "bg-[#C05621]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8923D]">
                  Official Reservation Receipt &amp; Status
                </div>
                <h1 className="tabular-metrics mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  {r.ref}
                </h1>
              </div>
              <Badge tone={isConfirmed ? "gold" : isPending ? "outline-light" : "danger"}>
                {r.status.replace(/_/g, " ")}
              </Badge>
            </div>

            {isPending && (
              <div className="mt-5 flex items-center gap-2.5 rounded-[4px] bg-white/10 p-3.5 text-sm">
                <Clock className="h-5 w-5 shrink-0" />
                <span>
                  {elapsedSeconds >= 60
                    ? "Payment is being confirmed. You will get a WhatsApp message as soon as the gateway settles."
                    : "Confirming payment with gateway webhook..."}
                </span>
              </div>
            )}

            {isConflict && (
              <div className="mt-5 flex items-start gap-2.5 rounded-[4px] bg-white/10 p-3.5 text-sm">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <span>
                  Another buyer completed booking on this plot after your 15-minute lock expired. An
                  automatic full refund has been initiated to your original payment method.
                </span>
              </div>
            )}
          </div>

          {/* Receipt Body */}
          <div className="space-y-6 p-6 sm:p-8">
            {isConfirmed && (
              <div className="flex items-start gap-3 rounded-[4px] border border-[#2F855A]/30 bg-[#E6F4EC] p-4 text-sm text-[#1E5B3A]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-bold">Reservation Confirmed &amp; Plot Booked</p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    Your ₹10,000 receipt has been queued to WhatsApp ({r.buyerMobileMasked}) and
                    Email ({r.buyerEmailMasked}). Our sales executive will call you to schedule site
                    verification &amp; agreement signing.
                  </p>
                </div>
              </div>
            )}

            <div className="grid divide-y divide-[#E2E8F0] rounded-[4px] border border-[#CBD5E0] bg-[#F7FAFC] text-sm sm:grid-cols-2 sm:divide-x">
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Project
                </div>
                <div className="mt-1 font-bold text-[#0F2C4F]">
                  {r.project.name} ({r.project.area})
                </div>
                {r.project.dtcpNo && (
                  <div className="mt-0.5 text-xs text-[#4A5568]">DTCP: {r.project.dtcpNo}</div>
                )}
              </div>

              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Reserved Unit
                </div>
                {r.plot ? (
                  <>
                    <div className="mt-1 font-bold text-[#0F2C4F]">Plot {r.plot.plotNo}</div>
                    <div className="mt-0.5 text-xs text-[#4A5568]">
                      {r.plot.sizeCents} cents ({r.plot.sizeSqft} sq.ft) · {r.plot.facing} facing
                    </div>
                  </>
                ) : (
                  <div className="mt-1 font-bold text-[#0F2C4F]">Priority Launch Queue</div>
                )}
              </div>

              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Buyer
                </div>
                <div className="mt-1 font-semibold text-[#0F2C4F]">
                  {r.buyerName} {r.nri ? "(NRI)" : ""}
                </div>
                <div className="mt-0.5 text-xs text-[#4A5568]">
                  {r.buyerMobileMasked} · {r.buyerEmailMasked}
                </div>
              </div>

              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Amount Paid
                </div>
                <div className="tabular-metrics mt-1 text-lg font-bold text-[#0F2C4F]">
                  {formatPaiseToInr(r.amountPaise)}
                </div>
                {r.payment?.gatewayPaymentId && (
                  <div className="mt-0.5 text-xs text-[#4A5568]">
                    Payment ID: {r.payment.gatewayPaymentId}
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Confirmed At
                </div>
                <div className="tabular-metrics mt-1 font-medium text-[#2D3748]">
                  {formatIstDateTime(r.paidAt)}
                </div>
              </div>

              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Reservation Valid Until
                </div>
                <div className="tabular-metrics mt-1 font-bold text-[#C05621]">
                  {r.validUntil ? formatIstDateTime(r.validUntil) : "Priority Launch Queue"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
              <div className="flex flex-wrap gap-2">
                {isConfirmed && (
                  <>
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#B8923D] px-5 py-2 text-sm font-semibold text-[#0F2C4F] transition-colors hover:bg-[#C6A04B]"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download PDF Receipt</span>
                    </a>
                    <Button type="button" variant="outline" onClick={() => window.print()}>
                      <Printer className="h-4 w-4" />
                      Print Receipt
                    </Button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:+917502751555"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold tabular-nums text-[#0F2C4F]"
                >
                  <PhoneCall className="h-4 w-4 text-[#B8923D]" /> 75027 51555
                </a>
                <Link
                  href={`/projects/${r.project.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-[#CBD5E0] px-4 py-2 text-sm font-semibold text-[#0F2C4F] hover:border-[#0F2C4F]"
                >
                  <span>Back to Project</span>
                  <ShieldCheck className="h-4 w-4 text-[#2F855A]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
