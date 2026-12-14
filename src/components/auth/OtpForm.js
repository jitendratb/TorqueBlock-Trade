"use client";

import { useState } from "react";
import { FaArrowRight } from "react-icons/fa6";
import { Button, Field, FormError, Input } from "@/components/ui";
import { useOtpFlow } from "@/hooks/useOtpFlow";
import { digitsOnly, validate } from "@/lib/validation";
import { sendOtp, verifyOtp } from "@/services/AuthService";
import { useAuthStore } from "@/store/authStore";
import AuthHeading from "./AuthHeading";
import OtpStep from "./OtpStep";

export default function OtpForm({ onSuccess, onRegister }) {
    const startSession = useAuthStore((s) => s.startSession);
    const [phone, setPhone] = useState("");
    const otpFlow = useOtpFlow();
    const { busy: loading, error, errorCode, setError } = otpFlow;

    const sendCode = () => otpFlow.send(() => sendOtp(phone));

    const requestOtp = (e) => {
        e.preventDefault();
        const message = validate({ phone });
        if (message) return setError(message);
        sendCode();
    };

    const confirmOtp = (e) =>
        otpFlow.verify(e, async (otp, otpToken) => {
            const res = await verifyOtp(otp, otpToken);
            onSuccess?.(await startSession(res.token));
        });

    if (!otpFlow.sent) {
        return (
            <div>
                <AuthHeading>Enter your mobile number to receive an OTP on WhatsApp</AuthHeading>

                <form onSubmit={requestOtp}>
                    <Field label="Mobile Number" htmlFor="auth-mobile">
                        <Input
                            id="auth-mobile"
                            autoFocus
                            prefix={<span className="border-r border-white/10 pr-3">+91</span>}
                            wrapperClassName="!bg-white/[0.02] hover:!border-orange-500"
                            className="placeholder:!text-zinc-300"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="Enter 10-digit number"
                            value={phone}
                            onChange={(e) => {
                                setPhone(digitsOnly(e.target.value));
                                if (error) setError();
                            }}
                        />
                    </Field>

                    {errorCode === "NOT_REGISTERED" ? (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center space-y-2 mt-4">
                            <p className="text-xs sm:text-sm font-bold text-amber-300">
                                Business Not Registered
                            </p>
                            <p className="text-[11px] sm:text-xs text-zinc-300 leading-relaxed">
                                {error || "No business is registered with this mobile number."} Please register your business profile first to get trade access.
                            </p>
                            <Button
                                href={`/register?phone=${phone}`}
                                onClick={onRegister}
                                variant="brand"
                                full
                                className="mt-2"
                            >
                                Register Your Business →
                            </Button>
                        </div>
                    ) : (
                        <>
                            {error && <FormError className="mt-2">{error}</FormError>}

                            <Button
                                type="submit"
                                size="lg"
                                full
                                loading={loading}
                                loadingText="Sending OTP…"
                                disabled={phone.length !== 10}
                                rightIcon={<FaArrowRight className="text-xs" />}
                                className="mt-5"
                            >
                                GET ONE-TIME PASSWORD
                            </Button>
                        </>
                    )}
                </form>
            </div>
        );
    }

    return (
        <OtpStep {...otpFlow.stepProps} id="auth-otp" phone={phone} onSubmit={confirmOtp} onResend={sendCode} />
    );
}
