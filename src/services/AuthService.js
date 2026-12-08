import { api, ApiError } from "@/api";
import AddressService from "./AddressService";

// Authentication & profile (WhatsApp OTP login, profile read / update).
class AuthService {
    static sendOtp = (phone) => api.post("/trade/login", { phone }, { silent: true });

    static verifyOtp = (otp, otpVerifyToken) =>
        api.post("/trade/login/verify-otp", { otp, otpVerifyToken }, { silent: true });

    // KwikPass logs in any mobile number, so apply the approval rules of /trade/login before using its token.
    static kwikpassLogin = async (kpToken) => {
        const { token, user } = await api.post("/gokwik/kwikpass/login", { kpToken }, { silent: true });
        const config = { headers: { Authorization: `Bearer ${token}` }, silent: true };
        const [profile, account] = await Promise.all([
            api.get(`/auth/${user._id}`, config).then((res) => AuthService.toProfile(res.data)),
            api.get("/trade/credit/account", config),
        ]);
        if (profile?.isApproved && account.data) return token;
        if (profile?.isApproved || profile?.businessAccountId) {
            throw new ApiError("Your business account is not active. You can log in once Torque Block approves it.", 403, null, "ACCOUNT_PENDING_APPROVAL");
        }
        throw new ApiError("No business is registered with this mobile number.", 404, null, "NOT_REGISTERED");
    };

    // Backend user → app profile.
    static toProfile(user) {
        if (!user) return null;
        const roles = user.roles || [];
        return {
            id: String(user._id),
            name: user.name || "",
            phone: String(user.phone || ""),
            email: user.email || "",
            gstin: user.gstin || "",
            isApproved: roles.includes("dealer"),
            businessAccountId: user.tradeBusinessAccount
                ? String(user.tradeBusinessAccount._id ?? user.tradeBusinessAccount)
                : null,
            address: AddressService.pickTradeAddress(user.address),
        };
    }

    static fetchProfile = async (userId) => AuthService.toProfile((await api.get(`/auth/${userId}`)).data);

    static updateUser = (userId, fields) => api.put(`/auth/${userId}`, fields);
}

export default AuthService;
export const { sendOtp, verifyOtp, kwikpassLogin, fetchProfile, updateUser } = AuthService;
