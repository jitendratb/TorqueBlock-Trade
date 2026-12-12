import Button from "./Button";

// Cancel + submit row at the bottom of every inline form. `compact`: small buttons side by side (cart address sheet).
export default function FormActions({ onCancel, busy = false, submitLabel = "Save", busyLabel = "Saving…", icon, compact = false }) {
    const size = compact ? "sm" : "md";

    return (
        <div className={compact ? "flex justify-end gap-2" : "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"}>
            {onCancel && (
                <Button variant="ghost" size={size} onClick={onCancel} disabled={busy}>
                    Cancel
                </Button>
            )}
            <Button type="submit" size={size} icon={icon} loading={busy} loadingText={busyLabel}>
                {submitLabel}
            </Button>
        </div>
    );
}
