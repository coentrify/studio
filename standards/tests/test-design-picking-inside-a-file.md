# Test Design: Picking Inside A File

A change no check reads picks no check, judged inside the file it changes. The pick itself is in [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md#the-pick).

## Why

A file-level pick treats a comment or a product's name as a change to the whole file, and runs every slow check the file reaches for nothing.

## Scripts

- A script whose code is the same with its comments and blank lines left out picks no check.
- A comment a tool reads, such as a linter's or a type checker's directive, is code, and so are a comment marker inside a string, a line inside a multi-line string and an indent.

## Settings

- A settings file the product rests on picks by its changed keys, through a key map kept beside the checks that read the settings.
- A key no check reads, such as the product's name, version or description, picks no check, and a key a check reads picks that check.
- A key the map lacks picks as the whole file, so a gap in the map costs time and never skips a check.

## A Pass

- A pass carries across a change the pick finds inert, as it does across a rebase.

## Related

- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
