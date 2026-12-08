# markdownlint-rule-max-one-sentence-per-line

A custom markdownlint rule to enforce maximum one sentence per line.

## Overview

When writing documentation, line-length often is not the most important rule.
Some projects tend to ignore line-length and prefer an approach to limit each line to maximum one sentence.
For example this allows:

* **easy rearranging of sentences**:
    Most IDEs support to move whole lines with cursor keys.
    When there is only one sentence per line, you can easier move them around, and rearrange the structure.
* **easier detection of complicated sentence structures**:
    If a sentence fits into one line, you can easily spot structures, which are too complicated or might need improvement.

For a better overview it often requires to split a sentence even over multiple lines, which we will not interfere with.
This rule will only enforce maximum one sentence per line, but it will not rejoin sentences and adapt the structure, that one sentence will be on just one line.

## Installation

Use following command to install

```console
npm install markdownlint-rule-max-one-sentence-per-line --save-dev
```

## Configuration

Tags: `sentences`

Parameters:

* `context_length`: Size of context provided in error message (`integer`,
  default `14`)
* `ignored_words`: Words which will be ignored during the detection
  (`string[]`, default `["ie","i.e","eg","e.g","etc","ex"]`)
* `line_endings`: Recognized line-endings (`string[]`, default `[".","?","!"]`)
* `sentence_start`: Regex for sentence start (`string`, default
  `^\s+(\w|[*_'"])`)
* `indentation`: Indentation unit used when fixing lines in lists (`string`).
  By default, the new line is aligned with the text of the list item or block quote.
  Set this only if you want to indent by a fixed unit per nesting level instead.

Only prose in paragraphs is checked.
Headings, tables, code, HTML and link destinations are ignored.
Lines that start with punctuation, like the admonition syntax `!!! note` of
[mkdocs-material](https://squidfunk.github.io/mkdocs-material/reference/admonitions/), are not treated as sentence endings.

Fixable: Some violations can be fixed by tooling

```diff
- First sentence. Second sentence.
+ First sentence.
+ Second sentence.

- > First sentence. Second sentence.
+ > First sentence.
+ > Second sentence.

- * First sentence. Second sentence.
+ * First sentence.
+   Second sentence.
```

## Requirements

* Node.js 22 or newer
* markdownlint 0.36 or newer (markdownlint-cli2 0.15+, markdownlint-cli 0.43+) (the rule uses markdownlint's built-in `micromark` parser)

## Usage

### markdownlint-cli2

Add the rule to `customRules` in your `.markdownlint-cli2.jsonc` and configure it under `config`:

```jsonc
{
  "customRules": [
    "markdownlint-rule-max-one-sentence-per-line"
  ],
  "config": {
    "max-one-sentence-per-line": true
  }
}
```

### markdownlint-cli

Pass the installed package to `--rules`:

```console
markdownlint --rules markdownlint-rule-max-one-sentence-per-line "**/*.md"
```

Options go into your `.markdownlint.json`, for example:

```json
{
  "max-one-sentence-per-line": {
    "ignored_words": ["e.g", "i.e", "etc", "vs"]
  }
}
```

### markdownlint (API)

```js
import { lint } from "markdownlint/promise";
import maxOneSentencePerLine from "markdownlint-rule-max-one-sentence-per-line";

const results = await lint({
  "files": [ "README.md" ],
  "customRules": [ maxOneSentencePerLine ]
});
```

For other tools, please refer to the documentation of [markdownlint](https://github.com/DavidAnson/markdownlint) or the tool you are using.

## Attribution

This code was/is based on [sentences-per-line](https://github.com/JoshuaKGoldberg/sentences-per-line) by @JoshuaKGoldberg.
Instead of parsing per line, we are utilizing the tokenization of markdownlint.
Without the groundwork of `sentences-per-line` this rule would be for certain not in the state it is currently.
