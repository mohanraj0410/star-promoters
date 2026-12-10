"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, ShieldCheck, X } from "lucide-react";
import { PLOT_STATUS_TOKENS } from "@star-promoters/design-tokens";
import type { InventoryCounts, PublicPlotStatus } from "@star-promoters/types";
import { Button } from "./primitives";
import { cn } from "./lib";

export function BrandWordmark({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#0F2C4F] text-[#B8923D] shadow-sm">
        <span className="text-lg font-extrabold tracking-tight">SP</span>
      </div>
      <div>
        <div className="text-base font-bold leading-tight tracking-tight text-[#0F2C4F]">
          Star Promoters
        </div>
        <div className="text-[11px] font-medium uppercase tracking-wider text-[#4A5568]">
          {subtitle ?? "Town City Developers"}
        </div>
      </div>
    </div>
  );
}

export function PlotStatusBadge({ status, showShortCode = false }: { status: PublicPlotStatus; showShortCode?: boolean }) {
  const token = PLOT_STATUS_TOKENS[status] ?? PLOT_STATUS_TOKENS.AVAILABLE;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        token.bgClass,
        token.textClass
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-90" />
      {token.label}
      {showShortCode ? ` (${token.shortCode})` : null}
    </span>
  );
}

export function PlotStatusLegend({ counts }: { counts?: InventoryCounts }) {
  const entries: Array<{ key: PublicPlotStatus; count?: number }> = [
    { key: "AVAILABLE", count: counts?.available },
    { key: "BLOCKED", count: counts?.blocked },
    { key: "ON_HOLD", count: counts?.onHold },
    { key: "BOOKED", count: counts?.booked },
    { key: "SOLD", count: counts?.sold },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3" role="list" aria-label="Plot status legend">
      {entries.map((item) => {
        const token = PLOT_STATUS_TOKENS[item.key];
        return (
          <div
            key={item.key}
            role="listitem"
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#2D3748]"
          >
            <span
              className="h-3 w-3 shrink-0 rounded-[3px]"
              style={{ backgroundColor: token.hex }}
              aria-hidden="true"
            />
            <span>{token.label}</span>
            {typeof item.count === "number" && (
              <span className="rounded bg-[#F7FAFC] px-1.5 py-0.5 font-bold text-[#0F2C4F]">
                {item.count}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ApprovalBadge({
  dtcpNo,
  reraNo,
  compact = false,
}: {
  dtcpNo?: string | null;
  reraNo?: string | null;
  compact?: boolean;
}) {
  if (!dtcpNo && !reraNo) return null;
  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      {dtcpNo && (
        <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#2F855A]/30 bg-[#E6F4EC] px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#1E5B3A]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          DTCP{compact ? "" : `: ${dtcpNo}`}
        </span>
      )}
      {reraNo && (
        <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D8C18B] bg-[#F7F1E1] px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#6B4F12]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          RERA{compact ? "" : `: ${reraNo}`}
        </span>
      )}
    </div>
  );
}

export function DialogModal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2C4F]/50 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={cn(
          "max-h-[90vh] w-full overflow-y-auto rounded-t-[12px] border border-[#E2E8F0] bg-white shadow-xl sm:rounded-[8px]",
          maxWidthClass
        )}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#EDF2F7] bg-white px-6 py-4">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-[#0F2C4F]">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-sm text-[#4A5568]">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#4A5568] hover:bg-[#F7FAFC] hover:text-[#0F2C4F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "primary",
  loading,
  onCancel,
  onConfirm,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "primary" | "gold" | "danger";
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  children?: React.ReactNode;
}) {
  return (
    <DialogModal open={open} onClose={onCancel} title={title} description={description} maxWidthClass="max-w-md">
      {children && <div className="mb-4">{children}</div>}
      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="button" variant={confirmVariant} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </DialogModal>
  );
}

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}

interface ToastContextValue {
  notify: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 sm:bottom-5"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "flex items-start gap-3 rounded-[8px] border bg-white p-4 shadow-lg",
              t.variant === "success" && "border-[#2F855A]/40",
              t.variant === "error" && "border-[#C53030]/40",
              t.variant === "info" && "border-[#0F2C4F]/30"
            )}
          >
            {t.variant === "success" && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2F855A]" />}
            {t.variant === "error" && <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C53030]" />}
            {t.variant === "info" && <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2C4F]" />}
            <div className="flex-1">
              <div className="text-sm font-semibold text-[#0F2C4F]">{t.title}</div>
              {t.description && <p className="mt-0.5 text-xs text-[#4A5568]">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              aria-label="Dismiss notification"
              className="text-[#718096] hover:text-[#2D3748]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      notify: () => undefined,
    };
  }
  return ctx;
}
