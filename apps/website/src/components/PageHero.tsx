import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  tone = "navy",
  imageUrl,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  tone?: "navy" | "light";
  imageUrl?: string;
  children?: React.ReactNode;
}) {
  const isNavy = tone === "navy";

  return (
    <section
      className={
        isNavy
          ? "relative overflow-hidden border-b border-[#1B3F6B] bg-[#0F2C4F] text-white"
          : "relative overflow-hidden border-b border-[#E2E8F0] bg-[#F7FAFC] text-[#0F2C4F]"
      }
    >
      {imageUrl && isNavy && (
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2C4F] via-[#0F2C4F]/95 to-[#0F2C4F]/80" />
        </div>
      )}

      <div className="container-editorial relative py-12 sm:py-16 lg:py-20">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol
              className={
                isNavy
                  ? "flex flex-wrap items-center gap-1.5 text-xs text-[#CBD5E0]"
                  : "flex flex-wrap items-center gap-1.5 text-xs text-[#4A5568]"
              }
            >
              <li>
                <Link
                  href="/"
                  className={isNavy ? "transition-colors hover:text-white" : "transition-colors hover:text-[#0F2C4F]"}
                >
                  Home
                </Link>
              </li>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  <li>
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className={
                          isNavy ? "transition-colors hover:text-white" : "transition-colors hover:text-[#0F2C4F]"
                        }
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className={isNavy ? "font-medium text-white" : "font-medium text-[#0F2C4F]"}>
                        {crumb.label}
                      </span>
                    )}
                  </li>
                </React.Fragment>
              ))}
            </ol>
          </nav>
        )}

        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
              <p className="eyebrow-gold">{eyebrow}</p>
            </div>
            <h1
              className={
                isNavy
                  ? "text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl lg:text-[44px]"
                  : "text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-[#0F2C4F] sm:text-4xl lg:text-[44px]"
              }
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className={
                  isNavy
                    ? "mt-4 max-w-2xl text-base leading-relaxed text-[#CBD5E0] sm:text-lg"
                    : "mt-4 max-w-2xl text-base leading-relaxed text-[#4A5568] sm:text-lg"
                }
              >
                {subtitle}
              </p>
            )}
          </div>
          {children && <div className="lg:col-span-4 lg:flex lg:justify-end">{children}</div>}
        </div>
      </div>
    </section>
  );
}
