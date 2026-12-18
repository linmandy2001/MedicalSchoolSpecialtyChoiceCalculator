import type { AdvancedState } from "../advanced";
import { RoomFrame } from "./RoomFrame";
import { Grimoire } from "./Grimoire";

interface Props {
  value: AdvancedState;
  onChange: (a: AdvancedState) => void;
}

/** Step 3 (optional): must-have filters, the salary threshold, and the preset. */
export function GrimoireRoom({ value, onChange }: Props) {
  const active = value.filtersEnabled || value.salaryCurveEnabled;
  return (
    <RoomFrame
      step="grimoire"
      title="Must-haves"
      subtitle="Optional rules for deal-breakers. Leave them off and the ranking is a simple weighted score."
      hatLine={
        active
          ? "Noted. I'll follow these rules and set aside any specialty that breaks them."
          : "Everyone has a few lines they won't cross. Add them here if you have any. If not, skip ahead and I'll judge by your priorities alone."
      }
    >
      <Grimoire value={value} onChange={onChange} />
    </RoomFrame>
  );
}
