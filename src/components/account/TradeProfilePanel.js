"use client";

import { useState } from "react";
import clsx from "clsx";
import { FiEdit2, FiSave } from "react-icons/fi";
import { Button, DetailList, FormActions, FormError, FormFields, Notice, PanelHeader } from "@/components/ui";
import { ACCOUNT_FIELDS, DETAILS_FIELDS } from "@/constants/forms";
import useAsyncAction from "@/hooks/useAsyncAction";
import useForm from "@/hooks/useForm";
import useIsTradeVerified from "@/hooks/useIsTradeVerified";
import { accountToForm, formatAddress, profileToBilling } from "@/lib/formHelpers";
import { updateBusinessAccount } from "@/services/AccountService";
import { useAccountStore, selectIsOwner } from "@/store/accountStore";
import { useAuthStore, selectHasDetails } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";

function DetailsForm({ onDone }) {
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
            <Notice>This address is used for Pay on Credit orders. For online payments you choose the address in GoKwik.</Notice>
            <FormError>{error}</FormError>
            <FormActions onCancel={onDone} busy={busy} submitLabel="Save Details" icon={<FiSave />} />
        </form>
    );
}

function AccountForm({ onDone }) {
    const account = useAccountStore((s) => s.account);
    const refresh = useAccountStore((s) => s.refresh);
    const loadProfile = useAuthStore((s) => s.loadProfile);
    const notify = useUiStore((s) => s.notify);
    const { values, errors, onChange, validate } = useForm(() => accountToForm(account));
    const { run, busy, error, setError } = useAsyncAction();

    // Accounts created from the dashboard can have a type that is not in the portal's list.
    const fields = ACCOUNT_FIELDS.map((field) =>
        field.name === "businessType" && account.businessType && !field.options.includes(account.businessType)
            ? { ...field, options: [account.businessType, ...field.options] }
            : field
    );

    const submit = (e) => {
        e.preventDefault();
        if (!validate(fields)) return setError("Please fix the highlighted fields.");

        run(() => updateBusinessAccount(values), {
            fallback: "Could not save your business account. Please try again.",
            onSuccess: async () => {
                notify("success", "Your business account is updated.");
                await Promise.all([refresh(), loadProfile()]);
                onDone();
            },
        });
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <FormFields fields={fields} values={values} errors={errors} onChange={onChange} idPrefix="account-" />
            <FormError>{error}</FormError>
            <FormActions onCancel={onDone} busy={busy} submitLabel="Save Account" icon={<FiSave />} />
        </form>
    );
}

export default function TradeProfilePanel() {
    const profile = useAuthStore((s) => s.profile);
    const hasDetails = useAuthStore(selectHasDetails);
    const account = useAccountStore((s) => s.account);
    const accountStatus = useAccountStore((s) => s.accountStatus);
    const isOwner = useAccountStore(selectIsOwner);
    const [editing, setEditing] = useState(false);
    const [editingAccount, setEditingAccount] = useState(false);
    const verified = useIsTradeVerified();

    if (!hasDetails) {
        return (
            <Notice tone="orange">
                You have not added your business details yet.{" "}
                <Button href="/register" variant="outline" size="sm" className="ml-2"> Register for Trade</Button>
            </Notice>
        );
    }

    return (
        <div className={clsx("grid grid-cols-1 gap-6", account && "lg:grid-cols-2 lg:gap-8")}>
            {!verified && accountStatus === "ready" && (
                <Notice tone="amber" className="col-span-full">Our team activates trade prices and ordering after verifying your GSTIN.</Notice>
            )}

            {account && (
                <section className="min-w-0 space-y-4">
                    <PanelHeader
                        title="Business Account"
                        description={isOwner ? "Printed on every invoice." : "Printed on every invoice. Only the account owner can change it."}
                        action={
                            isOwner &&
                            !editingAccount && (
                                <Button variant="soft" size="sm" icon={<FiEdit2 size={13} />} onClick={() => setEditingAccount(true)}>
                                    Edit Account
                                </Button>
                            )
                        }
                    />
                    {editingAccount ? (
                        <AccountForm onDone={() => setEditingAccount(false)} />
                    ) : (
                        <DetailList
                            items={[
                                ["Business", account.businessName],
                                ["Business type", account.businessType],
                                ["GSTIN", account.gstin],
                                ["Contact number", account.contactNumber],
                                ["Account owner", account.primaryOwner?.name || account.primaryOwner?.phone],
                                ["Billing address", formatAddress(account.billingAddress), true],
                            ]}
                        />
                    )}
                </section>
            )}

            <section className="min-w-0 space-y-4">
                <PanelHeader
                    title="Your Details"
                    description="Your login and the billing address used for Pay on Credit orders."
                    action={
                        !editing && (
                            <Button variant="soft" size="sm" icon={<FiEdit2 size={13} />} onClick={() => setEditing(true)}>
                                Edit Details
                            </Button>
                        )
                    }
                />
                {editing ? (
                    <DetailsForm onDone={() => setEditing(false)} />
                ) : (
                    <DetailList
                        items={[
                            ["Business", profile.address?.businessName],
                            ["Contact person", profile.address?.contactName || profile.name],
                            ["Login mobile", profile.phone],
                            ["Email", profile.email],
                            ["GSTIN", profile.gstin || profile.address?.gstin],
                            ["Billing address", formatAddress(profile.address), true],
                        ]}
                    />
                )}
            </section>
        </div>
    );
}
