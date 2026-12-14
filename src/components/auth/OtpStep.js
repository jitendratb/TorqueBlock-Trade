"use client";

import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import { Button, FormError, OtpInput } from "@/components/ui";
import { formatMobile } from "@/lib/format";
import AuthHeading from "./AuthHeading";

/**
 * Reusable OTP verification step (6-digit WhatsApp by default) shared by Login (OtpForm) and RegistrationForm.
 */
export default function OtpStep({
    id = "auth-otp",
    phone,
    description,
    otp,
    onOtpChange,
    onSubmit,
    onBack,
    backLabel = "Change number",
    onResend,
    cooldown = 0,
    loading = false,
    loadingText = "Verifying…",
    submitLabel = "Verify & Proceed",
    error = "",
    length = 6,
    channel = "on WhatsApp",
}) {
    return (
        <div>
            <AuthHeading>
                {description || `Enter the ${length}-digit code sent to ${formatMobile(phone)} ${channel}`.trim()}
            </AuthHeading>

            <form onSubmit={onSubmit} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <label htmlFor={id} className="text-xs font-bold uppercase text-white">Verification Code</label>
                    <Button variant="link" size="xs" uppercase disabled={loading} onClick={onBack} icon={<FaArrowLeft className="text-[9px]" />}>
                        {backLabel}
                    </Button>
                </div>

                <OtpInput id={id} value={otp} onChange={onOtpChange} length={length} error={error} disabled={loading} />

                <FormError className="text-center">{error}</FormError>

                <Button
                    type="submit"
                    size="lg"
                    full
                    loading={loading}
                    loadingText={loadingText}
                    disabled={otp.length !== length}
                    rightIcon={<FaArrowRight className="text-xs" />}
                >
                    {submitLabel}
                </Button>

                <div className="flex min-h-5 items-center justify-center text-[11px] font-medium text-zinc-200">
                    {cooldown > 0 ? (
                        <p>Resend code in <span className="font-bold text-orange-500">{cooldown}s</span></p>
                    ) : (
                        <Button variant="link" size="xs" uppercase disabled={loading} onClick={onResend}>
                            Resend Code
                        </Button>
                    )}
                </div>
            </form>
        </div>
    );
}
