import { FiEdit2, FiTrash2 } from "react-icons/fi";
import Button from "./Button";

// Edit + remove icon buttons for a list row. Leave out a handler to hide its button.
export default function RowActions({ editLabel, removeLabel, onEdit, onRemove, size = "xs" }) {
    const iconSize = size === "xs" ? 13 : 14;
    return (
        <div className="flex shrink-0 items-center gap-1.5">
            {onEdit && (
                <Button variant="muted" size={size} iconOnly onClick={onEdit} title={editLabel} aria-label={editLabel} icon={<FiEdit2 size={iconSize} />} />
            )}
            {onRemove && (
                <Button
                    variant="muted-danger"
                    size={size}
                    iconOnly
                    onClick={onRemove}
                    title={removeLabel}
                    aria-label={removeLabel}
                    icon={<FiTrash2 size={iconSize} />}
                />
            )}
        </div>
    );
}
