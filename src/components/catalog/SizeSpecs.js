import clsx from "clsx";
import { parseTyreSize } from "@/lib/catalog.utils";

// Backend size record (width, rim, load index...) for a catalogue size, from the product family.
export function findFamilySize(familyData, size) {
    if (!size || !Array.isArray(familyData?.sizesIds)) return null;
    return familyData.sizesIds.find((s) => String(s._id) === String(size.id) || s.size === size.size) || null;
}

// Width / aspect / rim / fitment ... grid for one size. Used by the size page and the size popup.
export default function SizeSpecs({ product, size, familyData, className }) {
    if (!size) return null;
    const spec = parseTyreSize(size.size, size.spec, findFamilySize(familyData, size) || size) || {};
    const rows = [
        ["Width", spec.width],
        ["Aspect", spec.aspect],
        ["Rim", spec.rim],
        ["Position", size.position || "Front / Rear"],
        ["Construction", spec.construction],
        ["Load / Speed", spec.loadSpeed],
        ["Type", spec.tubeType],
        ["Segment", product?.category?.name || "Tyre"],
    ];

    return (
        <dl className={clsx("grid grid-cols-2 gap-2 text-xs", className)}>
            {rows.map(([label, value]) => (
                <div
                    key={label}
                    className="flex min-w-0 flex-col gap-0.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 sm:px-3 py-2 backdrop-blur-sm min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between min-[380px]:gap-2"
                >
                    <dt className="shrink-0 text-[10px] uppercase tracking-wider text-zinc-400 min-[380px]:text-xs min-[380px]:normal-case min-[380px]:tracking-normal">{label}</dt>
                    <dd className="min-w-0 break-words font-bold leading-snug text-white min-[380px]:text-right" title={String(value ?? "")}>{value}</dd>
                </div>
            ))}
        </dl>
    );
}
