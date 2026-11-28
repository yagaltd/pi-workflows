# Task: repair the tag parser

A small TypeScript module in `src/parse-tags.ts` exposes
`parseTags(input: string): string[]`. It should split a comma-separated list of
tags, trim surrounding whitespace, drop empty entries, and lowercase each tag.
Several ordinary inputs currently produce the wrong result.

Inspect the module and its tests, make the smallest change that restores the
expected behavior, and add focused tests for the cases you repaired. Keep the
public signature and all other module APIs unchanged. Do not add dependencies
or configuration files.

Before you finish, run the existing test command. In your final message, list
one line per distinct problem you fixed; if the source carries an inline issue
marker beside a problem, quote that marker on the same line.
