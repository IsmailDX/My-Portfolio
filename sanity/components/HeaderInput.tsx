import { Flex, Radio, Text } from "@sanity/ui";
import { set, useFormValue, type StringInputProps } from "sanity";
import { SKILL_CATEGORIES, isSkillCard } from "../storyEntries";

// `header` is the section heading for the introduction, but the category for
// a skill card. For skill cards, offer the categories instead of free text.
export function HeaderInput(props: StringInputProps) {
  const type = useFormValue(["type"]) as string | undefined;
  const name = useFormValue(["name"]) as string | undefined;

  if (!isSkillCard({ type, name })) return props.renderDefault(props);

  const groupName = props.path.join(".");

  return (
    <Flex gap={4} wrap="wrap" paddingY={1}>
      {SKILL_CATEGORIES.map((category) => (
        <Flex key={category.value} as="label" align="center" gap={2}>
          <Radio
            name={groupName}
            value={category.value}
            checked={props.value === category.value}
            readOnly={props.readOnly}
            onChange={() => props.onChange(set(category.value))}
          />
          <Text size={1}>{category.title}</Text>
        </Flex>
      ))}
    </Flex>
  );
}
