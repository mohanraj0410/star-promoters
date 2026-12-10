"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, CreditCard, Lock, QrCode, ShieldCheck } from "lucide-react";
import { apiRequest } from "@star-promoters/api-client";
import type { PlotDto } from "@star-promoters/types";
import { Button, DialogModal, Input, Label, useToast } from "@star-promoters/ui";
import { formatPaiseToInr } from "@star-promoters/utils";
import { captureUtmFromWindow, trackWebsiteEvent } from "../../hooks/useLeadTracking";
import { fetchActiveTerms } from "../../services/public-api";

export function ReservationModal({
  open,
  onClose,
  mode,
  projectId,
  projectName,
  projectSlug,
  plot,
  onBookedOrReleased,
}: {
  open: boolean;
  onClose: () => void;
  mode: "PLOT" | "LAUNCH";
  projectId: string;
  projectName: string;
  projectSlug: string;
  plot?: PlotDto | null;
  onBookedOrReleased?: () => void;
}) {
  const router = useRouter();
  const { notify } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [buyerName, setBuyerName] = useState("");
  const [buyerMobile, setBuyerMobile] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerCity, setBuyerCity] = useState("Coimbatore");
  const [buyerCountry, setBuyerCountry] = useState("India");
  const [nri, setNri] = useState(false);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devPreviewOtp, setDevPreviewOtp] = useState<string | null>(null);
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);

  // Terms state
  const [terms, setTerms] = useState<{
    id: string;
    version: string;
    title: string;
    body: string;
  } | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [blockingBusy, setBlockingBusy] = useState(false);

  // Gateway & 15-min lock state
  const [reservationRef, setReservationRef] = useState<string | null>(null);
  const [gatewayOrderId, setGatewayOrderId] = useState<string | null>(null);
  const [blockExpiresAt, setBlockExpiresAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [paymentMethod, setPaymentMethod] = useState<
    "UPI_QR" | "UPI_ID" | "CARD_INDIA" | "NET_BANKING"
  >("UPI_QR");
  const [payBusy, setPayBusy] = useState(false);

  useEffect(() => {
    if (open) {
      fetchActiveTerms()
        .then((res) => setTerms(res.terms))
        .catch(() => undefined);
    }
  }, [open]);

  useEffect(() => {
    if (!blockExpiresAt || step !== 3) return;
    const timer = setInterval(() => {
      const diff = Math.max(
        0,
        Math.floor((new Date(blockExpiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
    }, 1000);
    return () => clearInterval(timer);
  }, [blockExpiresAt, step]);

  const handleSendOtp = async () => {
    if (buyerMobile.replace(/\D/g, "").length < 8) {
      notify({ title: "Enter a valid mobile number", variant: "error" });
      return;
    }
    setOtpBusy(true);
    try {
      const res = await apiRequest<{ devPreviewOtp?: string; message: string }>("/api/otp/send", {
        method: "POST",
        body: JSON.stringify({ mobile: buyerMobile, purpose: "RESERVATION" }),
      });
      setOtpSent(true);
      setDevPreviewOtp(res.devPreviewOtp || null);
      notify({ title: "OTP Sent", description: res.message, variant: "info" });
    } catch (err) {
      notify({
        title: "OTP Failed",
        description: err instanceof Error ? err.message : "Try again",
        variant: "error",
      });
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.trim().length !== 6) {
      notify({ title: "Enter 6-digit OTP", variant: "error" });
      return;
    }
    setOtpBusy(true);
    try {
      const res = await apiRequest<{ verified: boolean; otpToken: string }>("/api/otp/verify", {
        method: "POST",
        body: JSON.stringify({
          mobile: buyerMobile,
          code: otpCode.trim(),
          purpose: "RESERVATION",
        }),
      });
      setOtpToken(res.otpToken);
      notify({ title: "Mobile verified", variant: "success" });
    } catch (err) {
      notify({
        title: "Verification failed",
        description: err instanceof Error ? err.message : "Wrong OTP",
        variant: "error",
      });
    } finally {
      setOtpBusy(false);
    }
  };

  const handleNextToTerms = () => {
    if (!buyerName.trim() || !buyerEmail.trim() || !buyerCity.trim() || !buyerCountry.trim()) {
      notify({ title: "Complete all required buyer details", variant: "error" });
      return;
    }
    if (!otpToken) {
      notify({ title: "Please verify your mobile number via OTP first", variant: "error" });
      return;
    }
    setStep(2);
  };

  const handleCreateBlockAndOrder = async () => {
    if (!termsAccepted || !terms || !otpToken) {
      notify({ title: "Accept reservation terms to continue", variant: "error" });
      return;
    }
    setBlockingBusy(true);
    try {
      const utm = captureUtmFromWindow();
      const res = await apiRequest<{
        reservation: { id: string; ref: string; blockExpiresAt?: string | null };
        gatewayOrder: { orderId: string; amountPaise: number };
      }>("/api/reservations", {
        method: "POST",
        body: JSON.stringify({
          type: mode,
          projectId,
          plotId: mode === "PLOT" ? plot?.id : null,
          buyerName,
          buyerMobile,
          buyerEmail,
          buyerCity,
          buyerCountry,
          nri,
          termsVersionId: terms.id,
          termsAccepted: true,
          otpToken,
          utmSource: utm.utmSource,
          utmMedium: utm.utmMedium,
          utmCampaign: utm.utmCampaign,
          pageUrl: utm.pageUrl,
        }),
      });

      setReservationRef(res.reservation.ref);
      setGatewayOrderId(res.gatewayOrder.orderId);
      setBlockExpiresAt(res.reservation.blockExpiresAt || null);
      setStep(3);
      trackWebsiteEvent("start_reservation", { projectSlug, plotNo: plot?.plotNo });
      onBookedOrReleased?.();
    } catch (err) {
      notify({
        title: "Plot could not be blocked",
        description:
          err instanceof Error ? err.message : "Someone may already be reserving this plot.",
        variant: "error",
      });
      onBookedOrReleased?.();
    } finally {
      setBlockingBusy(false);
    }
  };

  const handleSandboxCompletePayment = async () => {
    if (!gatewayOrderId || !reservationRef) return;
    setPayBusy(true);
    try {
      await apiRequest("/api/webhooks/sandbox-checkout/complete", {
        method: "POST",
        body: JSON.stringify({
          gatewayOrderId,
          method: nri && paymentMethod === "UPI_QR" ? "UPI_NRE" : paymentMethod,
        }),
      });
      trackWebsiteEvent("reservation_paid", { projectSlug, ref: reservationRef });
      onBookedOrReleased?.();
      router.push(`/reservation/${reservationRef}`);
      onClose();
    } catch (err) {
      notify({
        title: "Payment confirmation error",
        description: err instanceof Error ? err.message : "Please check status page",
        variant: "error",
      });
    } finally {
      setPayBusy(false);
    }
  };

  const handleCancelUnpaid = async () => {
    if (reservationRef) {
      await apiRequest(`/api/reservations/${encodeURIComponent(reservationRef)}/cancel-block`, {
        method: "POST",
      }).catch(() => undefined);
      onBookedOrReleased?.();
    }
    onClose();
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <DialogModal
      open={open}
      onClose={step === 3 ? handleCancelUnpaid : onClose}
      title={
        mode === "LAUNCH"
          ? `Reserve at Launch — ₹10,000`
          : `Reserve Plot ${plot?.plotNo} — ₹10,000`
      }
      description={`${projectName}${plot ? ` · ${plot.sizeCents} cents (${plot.sizeSqft} sq.ft) · ${formatPaiseToInr(plot.totalPricePaise)}` : ""}`}
      maxWidthClass="max-w-xl"
    >
      {/* Architectural Stepper */}
      <div className="mb-6 grid grid-cols-3 divide-x divide-[#E2E8F0] overflow-hidden rounded-[4px] border border-[#CBD5E0] text-center text-xs font-semibold">
        {[
          { num: 1, label: "Details & OTP" },
          { num: 2, label: "Accept Terms" },
          { num: 3, label: "₹10,000 Checkout" },
        ].map((s) => (
          <div
            key={s.num}
            className={`py-2.5 ${
              step === s.num
                ? "bg-[#0F2C4F] text-white"
                : step > s.num
                  ? "bg-[#E6F4EC] text-[#1E5B3A]"
                  : "bg-[#F7FAFC] text-[#718096]"
            }`}
          >
            0{s.num}. {s.label}
          </div>
        ))}
      </div>

      {/* Step 1: Buyer Details + Mobile OTP */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Full Name *</Label>
              <Input
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g. Karthik Natarajan"
              />
            </div>
            <div>
              <Label>Email Address *</Label>
              <Input
                type="email"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>City *</Label>
              <Input value={buyerCity} onChange={(e) => setBuyerCity(e.target.value)} />
            </div>
            <div>
              <Label>Country *</Label>
              <Input value={buyerCountry} onChange={(e) => setBuyerCountry(e.target.value)} />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-[4px] border border-[#E2E8F0] bg-[#F7FAFC] p-3 text-sm font-medium text-[#0F2C4F]">
            <input
              type="checkbox"
              checked={nri}
              onChange={(e) => {
                setNri(e.target.checked);
                if (e.target.checked && buyerCountry === "India") setBuyerCountry("UAE");
              }}
            />
            I am an NRI buyer (pays via Indian NRE / NRO UPI, Net Banking, or Indian Card)
          </label>

          {/* Mobile + OTP */}
          <div className="space-y-3 rounded-[4px] border border-[#CBD5E0] p-4">
            <Label>Mobile Number (OTP Verification Required) *</Label>
            <div className="flex gap-2">
              <Input
                value={buyerMobile}
                onChange={(e) => {
                  setBuyerMobile(e.target.value);
                  setOtpToken(null);
                }}
                placeholder="+91 98422 XXXXX"
                disabled={Boolean(otpToken)}
              />
              {!otpToken && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSendOtp}
                  loading={otpBusy}
                  className="shrink-0"
                >
                  {otpSent ? "Resend OTP" : "Send OTP"}
                </Button>
              )}
            </div>

            {otpSent && !otpToken && (
              <div className="space-y-2 pt-2">
                {devPreviewOtp && (
                  <p className="rounded-[4px] border border-[#D8C18B] bg-[#F7F1E1] px-3 py-1.5 text-xs font-semibold text-[#6B4F12]">
                    Sandbox SMS OTP Preview:{" "}
                    <span className="font-mono text-sm font-bold">{devPreviewOtp}</span>
                  </p>
                )}
                <div className="flex gap-2">
                  <Input
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                  />
                  <Button type="button" variant="primary" onClick={handleVerifyOtp} loading={otpBusy}>
                    Verify OTP
                  </Button>
                </div>
              </div>
            )}

            {otpToken && (
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#1E5B3A]">
                <CheckCircle2 className="h-4 w-4" /> Mobile number verified cleanly
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" variant="gold" onClick={handleNextToTerms}>
              Continue to Terms
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Reservation Terms Acceptance */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="max-h-60 overflow-y-auto whitespace-pre-line rounded-[4px] border border-[#E2E8F0] bg-[#F7FAFC] p-4 text-xs leading-relaxed text-[#2D3748]">
            {terms?.body ||
              "Rs. 10,000 holds the selected plot for 5 days and adjusts against plot price upon signing Agreement for Sale."}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-[4px] border border-[#0F2C4F]/25 bg-white p-3.5 text-sm text-[#0F2C4F]">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
            />
            <span className="font-medium">
              I have read and accept the Star Promoters Reservation Terms ({terms?.version || "v1.1"}
              ).
            </span>
          </label>

          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              type="button"
              variant="gold"
              onClick={handleCreateBlockAndOrder}
              loading={blockingBusy}
            >
              Block Plot &amp; Proceed to ₹10,000 Payment
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Payment Gateway Sandbox Checkout */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-[4px] border border-[#D69E2E] bg-[#FEF6DC] px-4 py-3 text-xs font-semibold text-[#744210]">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {mode === "PLOT"
                ? `Plot ${plot?.plotNo} is blocked exclusively for you`
                : `Launch priority slot created (${reservationRef})`}
            </span>
            {mode === "PLOT" && (
              <span className="tabular-metrics font-mono text-sm font-bold">
                {mins}:{secs}
              </span>
            )}
          </div>

          <div className="rounded-[4px] border border-[#CBD5E0] bg-[#F7FAFC] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4A5568]">
                Payable Reservation Fee
              </span>
              <span className="tabular-metrics text-xl font-bold text-[#0F2C4F]">₹10,000</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-[#718096]">
              <span>Order ID: {gatewayOrderId}</span>
              <span>Ref: {reservationRef}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Select Indian Payment Method (International cards disabled)</Label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "UPI_QR", label: "Dynamic UPI QR" },
                { id: "UPI_ID", label: "UPI ID / NRE UPI" },
                { id: "CARD_INDIA", label: "Indian Debit/Credit Card" },
                { id: "NET_BANKING", label: "Indian Net Banking" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                  className={`flex min-h-[44px] items-center gap-2 rounded-[4px] border px-3 py-2 text-xs font-semibold transition-colors ${
                    paymentMethod === m.id
                      ? "border-[#0F2C4F] bg-[#0F2C4F] text-white"
                      : "border-[#CBD5E0] bg-white text-[#2D3748] hover:border-[#0F2C4F]"
                  }`}
                >
                  <CreditCard className="h-4 w-4 shrink-0" />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === "UPI_QR" && (
            <div className="flex flex-col items-center rounded-[4px] border border-[#E2E8F0] bg-white p-4 text-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-[4px] border border-dashed border-[#0F2C4F]/40 bg-[#F7FAFC] text-[#0F2C4F]">
                <QrCode className="h-16 w-16" />
              </div>
              <p className="mt-2 text-xs font-medium text-[#4A5568]">
                Order-bound Dynamic UPI QR ({gatewayOrderId}) · Sandbox Test Mode
              </p>
            </div>
          )}

          <div className="rounded-[4px] border border-[#0F2C4F]/20 bg-[#0F2C4F]/5 p-3.5 text-xs text-[#0F2C4F]">
            <p className="flex items-center gap-1.5 font-semibold">
              <Lock className="h-3.5 w-3.5" /> Server-Verified Webhook Settlement
            </p>
            <p className="mt-1 text-[#4A5568]">
              Your plot transitions to Booked exclusively when the signed payment gateway webhook
              confirms payment on our backend.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleCancelUnpaid} disabled={payBusy}>
              Cancel &amp; Release Plot
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  await handleCancelUnpaid();
                  router.push(`/reservation/failure?ref=${encodeURIComponent(reservationRef || "")}`);
                }}
                disabled={payBusy}
              >
                <AlertTriangle className="h-4 w-4 text-[#C05621]" />
                Simulate Fail
              </Button>
              <Button
                type="button"
                variant="gold"
                onClick={handleSandboxCompletePayment}
                loading={payBusy}
              >
                <ShieldCheck className="h-4 w-4" />
                Pay ₹10,000 (Sandbox)
              </Button>
            </div>
          </div>
        </div>
      )}
    </DialogModal>
  );
}
