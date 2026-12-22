"use client";

import { useActionState } from "react";
import { moderateProfileAction, type ModerationFormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

type ModerationOption = "APPROVED" | "REJECTED" | "SUSPENDED";

const BUTTON_LABELS: Record<ModerationOption, string> = {
  APPROVED: "Aprobar",
  REJECTED: "Rechazar",
  SUSPENDED: "Suspender",
};

const initialState: ModerationFormState = { error: null };

export function ProfileModerationForm({
  profileId,
  actions,
  reasonPlaceholder,
}: {
  profileId: string;
  actions: ModerationOption[];
  reasonPlaceholder: string;
}) {
  const [state, formAction, pending] = useActionState(moderateProfileAction, initialState);
  const reasonId = `reason-${profileId}`;

  return (
    <form action={formAction} className="rounded-2xl border border-border bg-white/[0.03] p-4">
      <input type="hidden" name="profileId" value={profileId} />
      <label htmlFor={reasonId} className="mb-2 block text-sm text-muted">
        Motivo
      </label>
      <textarea
        id={reasonId}
        name="reason"
        rows={3}
        maxLength={500}
        placeholder={reasonPlaceholder}
        className="w-full rounded-2xl border border-border bg-white/[0.04] px-4 py-3 text-sm text-white"
      />
      {state.error ? (
        <p role="alert" className="mt-2 text-sm text-secondary">
          {state.error}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-3">
        {actions.map((action, index) => (
          <Button
            key={action}
            type="submit"
            name="action"
            value={action}
            variant={index === 0 ? "default" : "outline"}
            disabled={pending}
          >
            {BUTTON_LABELS[action]}
          </Button>
        ))}
      </div>
    </form>
  );
}
