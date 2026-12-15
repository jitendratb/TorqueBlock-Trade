"use client";

import { FiAlertCircle } from "react-icons/fi";
import { Button, Modal, StatusHeader } from "@/components/ui";
import { formatMobile } from "@/lib/format";

// Codes the backend returns when the mobile number already belongs to a trade profile
export const ALREADY_REGISTERED_CODES = ["ACCOUNT_EXISTS", "MOBILE_ALREADY_REGISTERED", "MEMBER_OF_ANOTHER_ACCOUNT", "ACCOUNT_PENDING_APPROVAL", "ACCOUNT_REJECTED", "ACCOUNT_INACTIVE"];
const CAN_LOG_IN = ["ACCOUNT_EXISTS", "MOBILE_ALREADY_REGISTERED", "MEMBER_OF_ANOTHER_ACCOUNT"];

export default function AlreadyRegisteredModal({ code, message, phone, onClose, onLogin }) {
    const canLogIn = CAN_LOG_IN.includes(code);
    return (
        <Modal open={Boolean(code)} onClose={onClose} label="Business already registered">
            <div className="space-y-6 py-2 text-center">
                <StatusHeader
                    icon={<FiAlertCircle aria-hidden="true" className="mx-auto mb-3 text-5xl text-[#F59E0B]" />}
                    title="Already Registered"
                >
                    {message}
                </StatusHeader>
                {canLogIn && phone && (
                    <p className="text-xs text-zinc-300">
                        Log in with <span className="font-bold text-white">{formatMobile(phone)}</span> to use your existing account.
                    </p>
                )}
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                    {canLogIn && (
                        <Button variant="brand" onClick={onLogin}>
                            Log In
                        </Button>
                    )}
                    <Button variant="outline" onClick={onClose}>
                        {canLogIn ? "Not Now" : "OK"}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
