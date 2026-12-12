"use client";

import { FiSave } from "react-icons/fi";
import { FormActions, FormError, FormFields, Notice } from "@/components/ui";
import { DETAILS_FIELDS } from "@/constants/forms";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { useForm } from "@/hooks/useForm";
import { profileToBilling } from "@/lib/formHelpers";
import { useAccountStore } from "@/store/accountStore";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";

// Head office billing & delivery details (Profile tab and the checkout address picker).
export default function DetailsForm({ onDone, compact = false }) {
    const profile = useAuthStore((s) => s.profile);
    const saveDetails = useAuthStore((s) => s.saveDetails);
    const account = useAccountStore((s) => s.account);
    const notify = useUiStore((s) => s.notify);
    const { values, errors, onChange, validate } = useForm(() => profileToBilling(profile, account));
    const { run, busy, error, setError } = useAsyncAction();

    const submit = (e) => {
        e.preventDefault();
        if (!validate(DETAILS_FIELDS)) return setError("Please fix the highlighted fields.");

        run(() => saveDetails(values), {
            fallback: "Could not save your details. Please try again.",
            onSuccess: () => {
                notify("success", "Your details are updated.");
                onDone();
            },
        });
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <FormFields fields={DETAILS_FIELDS} values={values} errors={errors} onChange={onChange} idPrefix="profile-" />
            <Notice>This address is used for billing and delivery on all your orders.</Notice>
            <FormError>{error}</FormError>
            <FormActions onCancel={onDone} busy={busy} submitLabel="Save Details" icon={<FiSave />} compact={compact} />
        </form>
    );
}
