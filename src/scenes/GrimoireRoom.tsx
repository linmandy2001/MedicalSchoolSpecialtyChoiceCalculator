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
      eyebrow="Door III · Optional"
      title="The Locked Grimoire"
      hatLine={
        active
          ? "Your rules are inscribed. I shall honor them at the Ceremony, and turn away any specialty that breaks them."
          : "Every healer has lines they will not cross. Write your must-haves here, if you have any. Leave the pages blank and I shall judge by your weights alone."
      }
    >
      <Grimoire value={value} onChange={onChange} />
    </RoomFrame>
  );
}
