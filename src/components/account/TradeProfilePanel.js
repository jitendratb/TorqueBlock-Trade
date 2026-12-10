"use client";

import { useState } from "react";
import clsx from "clsx";
import { FaWhatsapp } from "react-icons/fa";
import { FiEdit2 } from "react-icons/fi";
import { Button, DetailList, Notice, PanelHeader } from "@/components/ui";
import { useSettings } from "@/context/SettingsContext";
import { useIsTradeVerified } from "@/hooks/useIsTradeVerified";
import { whatsappLink } from "@/lib/format";
import { formatAddress } from "@/lib/formHelpers";
import { useAccountStore } from "@/store/accountStore";
import { useAuthStore, selectHasDetails } from "@/store/authStore";
import DetailsForm from "./DetailsForm";

const ACCOUNT_CHANGE_MESSAGE = "Hi Torque Block! I would like to update my trade business account details.";

export default function TradeProfilePanel() {
    const profile = useAuthStore((s) => s.profile);
    const hasDetails = useAuthStore(selectHasDetails);
    const account = useAccountStore((s) => s.account);
    const accountStatus = useAccountStore((s) => s.accountStatus);
    const [editing, setEditing] = useState(false);
    const { contact } = useSettings();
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
                        description="Printed on every invoice. Managed by Torque Block."
                        action={
                            <Button
                                href={whatsappLink(contact.whatsapp, ACCOUNT_CHANGE_MESSAGE)}
                                variant="soft"
                                size="sm"
                                icon={<FaWhatsapp size={13} />}
                            >
                                Request a Change
                            </Button>
                        }
                    />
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
