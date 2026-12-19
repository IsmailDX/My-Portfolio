import { Card, Stack, Text } from "@sanity/ui";
import type { StringInputProps } from "sanity";
import { STORY_ENTRIES } from "../storyEntries";

// Shows, under the key, what the entry is and where it appears on the site.
export function EntryNameInput(props: StringInputProps) {
  const entry = props.value ? STORY_ENTRIES[props.value] : undefined;

  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      {entry && (
        <Card padding={3} radius={2} tone="primary" border>
          <Stack space={2}>
            <Text size={1} weight="semibold">
              {entry.title}
            </Text>
            <Text size={1} muted>
              {entry.where} The key links this entry to the site, so it is locked.
            </Text>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
