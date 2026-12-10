---
title: "Spintax Syntax Reference: Grammar, Escapes, Errors and Limits"
shortTitle: Spintax syntax reference
description: "The exact spintax grammar the free Spintax Tester accepts: groups, nesting, empty options, backslash escapes, error messages, combination counting and limits."
summary: "Spintax picks one option from each {group|like|this}. Groups can be nested and options can be empty. A backslash makes the next character literal, so \\{ \\} \\| and \\\\ print as text. A bar outside any group is plain text. The tester reports errors with a line and column, counts combinations exactly, and never generates every combination."
published: 2026-12-10
audience: Content writers and developers who prepare spun text for link building software
order: 3
related:
  - { label: "Spintax Tester", href: "tools/spintax-tester/" }
  - { label: "Free SEO tools", href: "tools/" }
---

## Grammar

The tester uses this grammar. It is written in a simple notation where `*` means "zero or more".

```text
text        := ( literal | escape | group )*
group       := "{" alternative ( "|" alternative )* "}"
alternative := text
escape      := "\" any character
literal     := any character except "\", "{" and "}"
               (and except "|" inside a group)
```

In plain words:

- **A group** starts with `{` and ends with `}`. Its options are separated by `|`. One option is picked each time.
- **Options can contain groups.** That is nesting: `{a {big|small} dog|a cat}`.
- **An option can be empty.** `{very |}good` gives "very good" or "good".
- **A backslash escapes the next character.** `\{` prints `{`, `\}` prints `}`, `\|` prints `|` and `\\` prints `\`.
- **A bar outside a group is text.** `this | that` prints as it is.
- **Line breaks are text.** A group can span several lines.

## Errors

The parser stops at the first error and reports its line and column. Columns count characters from 1.

| Input | Error |
| --- | --- |
| `{a\|b` | This "{" is never closed with "}" (reported at the opening brace) |
| `a}b` | This "}" has no matching "{" |
| `x {} y` | Empty group "{}": add at least one option |
| `text\` | A backslash at the very end has nothing to escape |

Different spinning programs treat some edge cases differently, for example a bar outside a group or an empty group. If your software uses another rule, test a short sample in that software before you load a large article.

## Counting combinations

The tester counts the number of different paths through the groups:

- A group with options gives the **sum** of the combinations of its options.
- Groups next to each other **multiply**.
- Text without groups counts as 1.

Example: `{Hello|Hi} {world|{big|small} planet}` gives 2 × (1 + 2) = 6.

The count uses JavaScript BigInt, so it stays exact for any size. Counts with more than 15 digits are shown rounded, like "about 1.00 × 10^40"; the exact number is still calculated.

The count is an upper limit on different outputs. Different paths can produce the same text, for example `{a|a}` or `{the |}{the |}end`. The tester never builds every combination. It renders only the number of random versions you ask for (1 to 100) and tells you how many of those are unique.

## Limits

| Limit | Value |
| --- | --- |
| Input length | 100,000 characters |
| Nesting depth | 20 levels |
| Parts (text pieces and groups) | 50,000 |
| Random versions per run | 1 to 100 |
| Total output | about 2,000,000 characters |

These limits keep the page fast and protect your browser from deliberately huge or deeply nested input.

## Safety

The parser builds a small tree from your text and picks options at random. It never runs your text as code, and the results are shown as plain text, so markup in your input is never rendered as HTML. Everything happens in your browser; nothing is uploaded.
