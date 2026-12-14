// Toast shown after a login that can't go straight to ordering; `path` is where the trader finishes setup.
export function loginNotice(profile) {
    if (!profile) {
        return { tone: "error", message: "You're logged in, but we couldn't load your trade account. Please refresh in a moment." };
    }
    if (profile.address?.id) {
        return { tone: "info", message: "Logged in. Your trade account is awaiting activation by our team." };
    }
    return { tone: "info", message: "Logged in. Complete your business details to start ordering.", path: "/register" };
}
