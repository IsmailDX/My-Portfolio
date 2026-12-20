import { Box, Card, Flex, Text, Tooltip } from "@sanity/ui";
import { set, unset, useFormValue, type StringInputProps } from "sanity";
import { TAG_COLORS, autoTagColor } from "../../lib/tagColors";

// Colour swatches instead of typing a hex code. "Auto" (empty) uses the
// colour the site picks for this name, shown on the first swatch.
export function TagColorInput(props: StringInputProps) {
  const name = (useFormValue(["name"]) as string | undefined) ?? "";
  const auto = autoTagColor(name);
  const options = [{ title: `Auto (${name || "from the name"})`, value: undefined }, ...TAG_COLORS];

  return (
    <Flex gap={2} wrap="wrap" paddingY={1}>
      {options.map((option) => {
        const selected = (props.value || undefined) === option.value;
        const color = option.value ?? auto;
        return (
          <Tooltip
            key={option.title}
            content={<Box padding={2}><Text size={1}>{option.title}</Text></Box>}
            placement="top"
            portal
          >
            <Card
              as="button"
              type="button"
              radius={2}
              padding={2}
              tone={selected ? "primary" : "default"}
              border
              disabled={props.readOnly}
              onClick={() => props.onChange(option.value ? set(option.value) : unset())}
              style={{ cursor: "pointer", outline: selected ? "2px solid var(--card-focus-ring-color)" : undefined }}
              aria-pressed={selected}
              aria-label={option.title}
            >
              <Flex align="center" gap={2}>
                <span
                  style={{
                    display: "block",
                    width: 18,
                    height: 18,
                    borderRadius: 4,
                    background: color,
                    boxShadow: "inset 0 0 0 1px rgba(0,0,0,.25)",
                  }}
                />
                <Text size={1} weight={selected ? "semibold" : "regular"} style={{ color }}>
                  #{option.value ? option.title : "Auto"}
                </Text>
              </Flex>
            </Card>
          </Tooltip>
        );
      })}
    </Flex>
  );
}
