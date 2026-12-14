"use client";

import { Suspense } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiCheckCircle, FiClock, FiEdit2 } from "react-icons/fi";
import { ProfileStatus } from "@/components/auth";
import { Button, Card, LoadingState, StatusHeader } from "@/components/ui";
import { useSettings } from "@/context/SettingsContext";
import { useProfileStatus } from "@/hooks/useProfileStatus";
import { whatsappLink } from "@/lib/format";
import { useAuthStore, selectHasDetails } from "@/store/authStore";
import RegistrationForm from "./RegistrationForm";

const STATUS_VIEW = {
    approved: {
        Icon: FiCheckCircle,
        tone: "text-emerald-400",
        title: "Trade Account Active",
        text: "Trade wholesale prices and instant ordering are live across all tyre stock.",
    },
    awaiting: {
        Icon: FiClock,
        tone: "text-[#F59E0B]",
        title: "Awaiting Activation",
        text: "Our team verifies your GSTIN and activates trade prices and ordering. Message us on WhatsApp to speed it up.",
    },
};

function StatusPanel({ profile }) {
    const { contact } = useSettings();
    const view = profile.isApproved ? STATUS_VIEW.approved : STATUS_VIEW.awaiting;
    const { Icon } = view;
    const address = profile.address || {};
    const activationLink = whatsappLink(
        contact?.whatsapp,
        `Hi Torque Block! Please activate my trade account for ${address.businessName || "my business"} (GSTIN ${address.gstin || profile.gstin || "-"}, mobile ${profile.phone}).`
    );

    return (
        <div className="space-y-6 text-center py-2">
            <StatusHeader icon={<Icon aria-hidden="true" className={`mx-auto mb-4 text-6xl ${view.tone}`} />} title={view.title}>
                {view.text}
            </StatusHeader>
            <dl className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-[#2D323B] p-4 text-left text-xs sm:text-sm sm:grid-cols-2">
                {[
                    ["Business", address.businessName],
                    ["Contact", address.contactName || profile.name],
                    ["GSTIN", address.gstin || profile.gstin],
                    ["City", address.city && `${address.city}, ${address.state}`],
                ].map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                            {label}
                        </dt>
                        <dd className="font-bold text-white mt-0.5">{value || "—"}</dd>
                    </div>
                ))}
            </dl>
            <div className="flex flex-col justify-center gap-3 sm:flex-row pt-2">
                {!profile.isApproved && activationLink && (
                    <Button
                        href={activationLink}
                        variant="brand"
                        icon={<FaWhatsapp className="text-lg" />}
                    >
                        Message Us on WhatsApp
                    </Button>
                )}
                <Button href="/#stock" variant="outline">
                    Check Stock
                </Button>
                <Button href="/orders" variant="outline">
                    My Orders
                </Button>
                <Button href="/account" variant="ghost" icon={<FiEdit2 />}>
                    Edit Profile
                </Button>
            </div>
        </div>
    );
}

export default function TradeRegistration() {
    const status = useProfileStatus();
    const profile = useAuthStore((s) => s.profile);
    const hasDetails = useAuthStore(selectHasDetails);

    if (status === "loading" || status === "error") {
        return (
            <ProfileStatus
                status={status}
                loadingMessage="Loading your trade account…"
                errorTitle="Account Unavailable"
                errorMessage="We couldn't retrieve your trade profile. Please verify your connection or try again."
            />
        );
    }

    return (
        <Card variant="surface" className="w-full p-4 min-[360px]:p-6 sm:p-8 md:p-10 text-white">
            {hasDetails ? (
                <StatusPanel profile={profile} />
            ) : (
                <Suspense fallback={<LoadingState message="Loading registration form…" />}>
                    <RegistrationForm />
                </Suspense>
            )}
        </Card>
    );
}
