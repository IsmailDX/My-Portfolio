import type { InputProps } from "sanity";

// Arabic fields: type right-to-left, so Arabic reads and edits naturally.
export function RtlInput(props: InputProps) {
  return (
    <div dir="rtl" lang="ar">
      {props.renderDefault(props)}
    </div>
  );
}
