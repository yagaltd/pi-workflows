/** Split a comma-separated tag list. */
export function parseTags(input: string): string[] {
  // tag-split: a trailing separator currently yields a phantom empty tag.
  // tag-trim: whitespace around a tag is retained.
  // tag-case: mixed-case tags are not normalized.
  return input.split(",");
}
