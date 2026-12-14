"use client";

import { useState } from "react";
import { validate } from "@/lib/validation";
import { useAsyncAction } from "./useAsyncAction";
import { useCountdown } from "./useCountdown";

const RESEND_SECONDS = 30;

/**
 * State for a WhatsApp OTP step: send / resend with cooldown, verify, and going back.
 * `stepProps` spreads straight onto <OtpStep>.
 */
export function useOtpFlow() {
    const action = useAsyncAction();
    const { run, error, setError } = action;
    const [otp, setOtpValue] = useState("");
    const [verifyToken, setVerifyToken] = useState("");
    const { seconds: cooldown, start: startCooldown } = useCountdown(0);

    const send = (request, onSent) =>
        run(async () => {
            const res = await request();
            setVerifyToken(res.otpVerifyToken);
            setOtpValue("");
            startCooldown(RESEND_SECONDS);
            await onSent?.(res);
        });

    const verify = (e, confirm) => {
        e?.preventDefault();
        const message = validate({ otp });
        if (message) return setError(message);
        return run(() => confirm(otp, verifyToken));
    };

    const reset = () => {
        setVerifyToken("");
        setOtpValue("");
        setError();
    };

    const setOtp = (value) => {
        setOtpValue(value);
        if (error) setError();
    };

    return {
        ...action,
        otp,
        sent: Boolean(verifyToken),
        send,
        verify,
        reset,
        stepProps: { otp, onOtpChange: setOtp, onBack: reset, cooldown, loading: action.busy, error },
    };
}

export default useOtpFlow;
