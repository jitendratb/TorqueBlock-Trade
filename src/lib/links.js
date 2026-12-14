// Off-site links open in a new tab without giving that page access to this one.
export const EXTERNAL_LINK = { target: "_blank", rel: "noopener noreferrer" };

export const externalLinkProps = (href = "") => (/^https?:/.test(href) ? EXTERNAL_LINK : {});
