import type { ReactNode } from "react";

import { statusLabels, type OrderStatus } from "@/lib/types";

const toneClasses: Record<string, string> = {
  neutral: "bg-stone-100 text-stone-700",
  caramel: "bg-amber-50 text-amber-800",
  berry: "bg-pink-50 text-berry",
  mint: "bg-emerald-50 text-mint",
  cocoa: "bg-[#f5e9e4] text-cocoa",
};

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: keyof typeof toneClasses;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses[tone] ?? toneClasses.neutral}`}
    >
      {children}
    </span>
  );
}

const statusTone: Record<OrderStatus, keyof typeof toneClasses> = {
  pendente: "caramel",
  em_producao: "berry",
  pronta: "mint",
  entregue: "neutral",
  cancelada: "cocoa",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={statusTone[status]}>{statusLabels[status]}</Badge>;
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-cocoa-light">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "cocoa",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof toneClasses;
}) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-cocoa-light">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-cocoa-light">{hint}</p>}
      <div className={`mt-4 h-1 w-10 rounded-full ${toneClasses[tone] ?? toneClasses.cocoa}`} />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
      <p className="text-base font-semibold">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-cocoa-light">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SectionTitle({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold">{title}</h2>
      {action}
    </div>
  );
}
