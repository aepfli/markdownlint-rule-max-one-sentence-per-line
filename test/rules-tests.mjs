import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "ava";
import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/promise";
import customRule from "../rule.js";

const ruleName = customRule.names[0];
const markerRe = /\{([^:}]+)(?::(\d+))?\}/gu;
const testDirectory = fileURLToPath(new URL(".", import.meta.url));

/**
 * Lints a string with the custom rule only.
 * @param {string} content Markdown content.
 * @param {object} config Rule configuration.
 * @returns {Promise<import("markdownlint").LintError[]>} Lint errors.
 */
const lintString = async (content, config) => {
  const { content: errors } = await lint({
    "strings": { content },
    "customRules": [ customRule ],
    config
  });
  return errors;
};

/**
 * Collects the line numbers marked with `{rule-name}` or `{rule-name:line}`.
 * @param {string} content Markdown content.
 * @returns {Record<string, number[]>} Expected line numbers per rule.
 */
const expectedErrors = (content) => {
  const expected = {};
  for (const [ index, line ] of content.split(/\r?\n/u).entries()) {
    for (const match of line.matchAll(markerRe)) {
      expected[match[1]] ??= [];
      expected[match[1]].push(match[2] ? Number(match[2]) : index + 1);
    }
  }
  return expected;
};

const allFiles = await fs.readdir(testDirectory);
const files = allFiles.filter((file) => file.endsWith(".md"));

for (const file of files) {
  test(file, async (t) => {
    const markdownFile = path.join(testDirectory, file);
    const configFile = markdownFile.replace(/\.md$/u, ".json");
    const content = await fs.readFile(markdownFile, "utf8");
    let config = { "default": false, [ruleName]: true };
    try {
      config = JSON.parse(await fs.readFile(configFile, "utf8"));
    } catch {
      // No configuration file, use the default rule configuration
    }

    const errors = await lintString(content, config);

    const actual = {};
    for (const error of errors) {
      const indices = (actual[error.ruleNames[0]] ??= []);
      if (indices.at(-1) !== error.lineNumber) {
        indices.push(error.lineNumber);
      }
    }
    t.deepEqual(actual, expectedErrors(content), "Too few or too many issues.");

    const fixed = applyFixes(content, errors);
    t.snapshot({ errors, fixed });

    const remaining = await lintString(fixed, config);
    t.deepEqual(remaining, [], "Fixed content still has violations.");
  });
}
