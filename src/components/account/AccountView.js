"use client";

import { FiUser } from "react-icons/fi";
import { AuthGateCard, ProfileStatus } from "@/components/auth";
import { Card } from "@/components/ui";
import { useProfileStatus } from "@/hooks/useProfileStatus";
import BusinessAccount from "./BusinessAccount";

// /account — login gate around the business account.
export default function AccountView() {
    const status = useProfileStatus();

    if (status === "ready") return <BusinessAccount />;

    if (status === "guest") {
        return (
            <AuthGateCard
                icon={<FiUser className="text-2xl" />}
                title="Your Business Account"
                description="Log in with your trade mobile number to manage your profile, credit, branches and team."
            />
        );
    }

    return (
        <Card variant="frosted" className="p-8 text-center sm:p-12">
            <ProfileStatus
                status={status}
                loadingMessage="Loading your business account…"
                errorTitle="Failed to Load Account"
                errorMessage="We couldn't retrieve your business account. Please verify your connection or try again."
            />
        </Card>
    );
}
