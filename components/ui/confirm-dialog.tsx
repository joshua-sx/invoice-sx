"use client";

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="animate-fade-in absolute inset-0 bg-black/20 backdrop-blur-[1px]" onClick={onCancel} />
      <div className="animate-fade-up relative w-full max-w-sm rounded-xl border border-n-border bg-white p-6 shadow-xl">
        <h2 className="text-sm font-semibold text-n-text">{title}</h2>
        <p className="mt-1.5 text-sm text-n-secondary">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className="rounded-md px-3 py-1.5 text-sm text-n-secondary transition hover:bg-n-hover hover:text-n-text"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className={`rounded-md px-3 py-1.5 text-sm font-medium text-white transition ${
              danger ? "bg-red-500 hover:bg-red-600" : "bg-n-text hover:bg-black"
            }`}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
