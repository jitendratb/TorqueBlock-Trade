import { SupportPolicies } from "@/components/support";
import { DEFAULT_POLICY } from "@/constants/policies";

export const metadata = DEFAULT_POLICY.metadata;

export default function SupportAndPolicyIndexPage() {
    return <SupportPolicies activeSlug={DEFAULT_POLICY.slug} />;
}
