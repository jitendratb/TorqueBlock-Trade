"use client";

import { Card, FormActions, FormError, FormFields } from "@/components/ui";
import { ADDRESS_FIELDS, ADDRESS_KEYS } from "@/constants/forms";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { useForm } from "@/hooks/useForm";
import { trimValues } from "@/lib/formHelpers";
import { addBranch, updateBranch } from "@/services/AccountService";
import { useAccountStore } from "@/store/accountStore";
import { useUiStore } from "@/store/uiStore";

const BRANCH_CODE = /^[A-Z0-9_-]{1,20}$/;

const CODE_FIELD = {
    name: "branchCode",
    label: "Branch code",
    placeholder: "e.g. KOR",
    maxLength: 20,
    upper: true,
    required: true,
};

const DETAIL_FIELDS = [
    { name: "branchName", label: "Branch name", placeholder: "e.g. Koramangala Store", required: true },
    { name: "contactPerson", label: "Contact person", placeholder: "Optional" },
    { name: "phone", label: "Phone", placeholder: "10-digit mobile", type: "tel", inputMode: "numeric", maxLength: 10, digits: true },
    { name: "email", label: "Email", placeholder: "Optional", type: "email" },
    { name: "gstin", label: "GSTIN", placeholder: "If different from head office", maxLength: 15, upper: true, span: true },
    ...ADDRESS_FIELDS,
];

const toForm = (branch) => ({
    branchCode: branch?.branchCode || "",
    branchName: branch?.branchName || "",
    contactPerson: branch?.contactPerson || "",
    phone: branch?.phone || "",
    email: branch?.email || "",
    gstin: branch?.gstin || "",
    ...Object.fromEntries(ADDRESS_KEYS.map((key) => [key, branch?.address?.[key] || ""])),
});

const DETAIL_KEYS = ["branchName", "contactPerson", "phone", "email", "gstin"];

const addressChanged = (values, branch) =>
    ADDRESS_KEYS.some((key) => String(values[key] ?? "").trim() !== (branch?.address?.[key] || ""));

// Extra rules for a new branch code on top of the field rules.
const branchCodeError = (code) => {
    if (code === "ALL") return '"ALL" is reserved. Choose another code.';
    if (code && !BRANCH_CODE.test(code)) return 'Use letters, numbers, "-" or "_" (up to 20 characters).';
    return null;
};

// Add or edit a branch (used on the Branches tab and in the checkout address picker).
export default function BranchForm({ branch, onDone, compact = false }) {
    const refresh = useAccountStore((s) => s.refresh);
    const notify = useUiStore((s) => s.notify);
    const isEdit = Boolean(branch);
    const fields = isEdit ? DETAIL_FIELDS : [CODE_FIELD, ...DETAIL_FIELDS];
    const { values, errors, onChange, validate } = useForm(() => toForm(branch));
    const { run, busy, error } = useAsyncAction();

    const submit = (e) => {
        e.preventDefault();
        const address = trimValues(values, ADDRESS_KEYS);
        // Editing a branch that never had an address: the address fields stay optional.
        const skipAddress = isEdit && !branch.address && Object.values(address).every((v) => !v);
        const code = values.branchCode.trim();
        const codeError = isEdit ? null : branchCodeError(code);
        const valid = validate(
            skipAddress ? fields.filter((f) => !ADDRESS_KEYS.includes(f.name)) : fields,
            codeError ? { branchCode: codeError } : {}
        );
        if (!valid) return;

        const payload = {
            ...trimValues(values, DETAIL_KEYS),
            ...(!isEdit || addressChanged(values, branch) ? { address } : {}),
        };

        run(() => (isEdit ? updateBranch(branch.branchCode, payload) : addBranch({ branchCode: code, ...payload })), {
            fallback: "Could not save the branch.",
            onSuccess: async (res) => {
                notify("success", res?.message || `Branch ${payload.branchName} saved.`);
                await refresh();
                onDone();
            },
        });
    };

    return (
        <Card variant="glass" className="shadow-sm">
            <form onSubmit={submit} className="space-y-4">
                {isEdit && (
                    <p className="text-xs font-bold text-zinc-300">
                        Editing{" "}
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                            {branch.branchCode}
                        </span>
                    </p>
                )}
                <FormFields
                    fields={fields}
                    values={values}
                    errors={errors}
                    onChange={onChange}
                    idPrefix={isEdit ? `branch-${branch.branchCode}-` : "branch-"}
                />
                <FormError>{error}</FormError>
                <FormActions onCancel={onDone} busy={busy} submitLabel={isEdit ? "Save Branch" : "Add Branch"} compact={compact} />
            </form>
        </Card>
    );
}
