import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import { SkeletonRows } from "./Skeleton";

/**
 * Error / loading / empty / content switch for a list loaded from the API.
 *
 *   <AsyncContent status={status} isEmpty={!items.length} onRetry={reload}
 *       errorTitle="Failed to Load Team" empty={{ title: "No Team Members Yet" }}>
 *       <ul>…</ul>
 *   </AsyncContent>
 */
export default function AsyncContent({ status, isEmpty, onRetry, errorTitle, errorMessage, skeletonCount = 2, empty, children }) {
    if (status === "error") {
        return <ErrorState compact title={errorTitle} message={errorMessage} onRetry={onRetry} />;
    }
    if (status === "loading" && isEmpty) return <SkeletonRows count={skeletonCount} />;
    if (isEmpty) return <EmptyState compact {...empty} />;
    return children;
}
