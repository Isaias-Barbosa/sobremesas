"use client";

import type { ReactNode } from "react";

export function ConfirmSubmit({
  action,
  children,
  confirmMessage,
  className = "btn-secondary",
}: {
  action: (formData: FormData) => Promise<void> | void;
  children: ReactNode;
  confirmMessage: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
