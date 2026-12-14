"use client";

import { ErrorState, LoadingState } from "@/components/ui";
import { useAuthStore } from "@/store/authStore";

const retry = () => useAuthStore.getState().loadProfile();

// Loading spinner or retryable error while the trader's profile is not ready (see useProfileStatus).
export default function ProfileStatus({ status, loadingMessage, errorTitle, errorMessage }) {
    if (status === "error") {
        return <ErrorState title={errorTitle} message={errorMessage} onRetry={retry} retryText="Retry" />;
    }
    return <LoadingState message={loadingMessage} />;
}
