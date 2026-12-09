import { SITE_URL } from "@/constants/site";

export default function robots() {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/cart", "/orders", "/account"],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}

