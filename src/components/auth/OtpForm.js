"use client";

import { useRef, useState } from "react";
import { FaArrowRight } from "react-icons/fa6";
import { Button, Field, FormError, Input } from "@/components/ui";
import useAsyncAction from "@/hooks/useAsyncAction";
import { useCountdown } from "@/hooks/useCountdown";
import { sendKwikpassOtp, verifyKwikpassOtp } from "@/lib/kwikpass";
import { digitsOnly, validate } from "@/lib/validation";
import { kwikpassLogin, sendOtp, verifyOtp } from "@/services/AuthService";
import { useAuthStore } from "@/store/authStore";
import AuthHeading from "./AuthHeading";
import KwikpassButton from "./KwikpassButton";
import OtpStep from "./OtpStep";

export default function OtpForm({ onSuccess, onRegister }) {
    const startSession = useAuthStore((s) => s.startSession);
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [otpToken, setOtpToken] = useState("");
    const [kwikpassOtp, setKwikpassOtp] = useState(false);
    const [offerWhatsapp, setOfferWhatsapp] = useState(false);
    const loggingIn = useRef(false);
    const { run, busy: loading, error, errorCode, setError } = useAsyncAction();
    const { seconds: cooldown, start: startCooldown } = useCountdown(0);

    const sendCode = () =>
        run(async () => {
            const res = await sendOtp(phone);
            setOtpToken(res.otpVerifyToken);
            setOtp("");
            startCooldown(30);
        });

    const sendKwikpassCode = () =>
        run(
            async () => {
                await sendKwikpassOtp(phone);
                setKwikpassOtp(true);
                setOtp("");
                startCooldown(30);
            },
            { onError: () => setOfferWhatsapp(true) }
        );

    const logIn = (getToken) => {
        // Verifying a KwikPass OTP can also fire the one-tap event.
        if (loggingIn.current) return;
        loggingIn.current = true;
        run(async () => {
            const profile = await startSession(await getToken());
            onSuccess?.(profile);
        }).finally(() => {
            loggingIn.current = false;
        });
    };

    const requestOtp = (e) => {
        e.preventDefault();
        const message = validate({ phone });
        if (message) return setError(message);
        sendKwikpassCode();
    };

    const confirmOtp = (e) => {
        e.preventDefault();
        if (kwikpassOtp) return logIn(async () => kwikpassLogin(await verifyKwikpassOtp(phone, otp)));
        const message = validate({ otp });
        if (message) return setError(message);
        logIn(async () => (await verifyOtp(otp, otpToken)).token);
    };

    if (!otpToken && !kwikpassOtp) {
        return (
            <div>
                <AuthHeading>Enter your mobile number to receive an OTP</AuthHeading>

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

                            {offerWhatsapp && (
                                <Button variant="link" size="sm" full disabled={loading || phone.length !== 10} onClick={sendCode} className="mt-3">
                                    Get the OTP on WhatsApp instead
                                </Button>
                            )}
                        </>
                    )}
                </form>

                {/* Outside the form: GoKwik's button would submit it. */}
                {errorCode !== "NOT_REGISTERED" && (
                    <KwikpassButton
                        onToken={(kpToken) => logIn(() => kwikpassLogin(kpToken))}
                        onFail={() => setError("Your saved login has expired. Please enter your mobile number.")}
                    />
                )}
            </div>
        );
    }

    return (
        <OtpStep
            id="auth-otp"
            phone={phone}
            length={kwikpassOtp ? 4 : 6}
            channel={kwikpassOtp ? "" : undefined}
            otp={otp}
            onOtpChange={(val) => {
                setOtp(val);
                if (error) setError();
            }}
            onSubmit={confirmOtp}
            onBack={() => {
                // Going back may mean GoKwik's OTP never arrived.
                setOfferWhatsapp(kwikpassOtp);
                setOtpToken("");
                setKwikpassOtp(false);
                setOtp("");
                setError();
            }}
            onResend={kwikpassOtp ? sendKwikpassCode : sendCode}
            cooldown={cooldown}
            loading={loading}
            loadingText="Verifying…"
            error={error}
        />
    );
}
