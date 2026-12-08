// @ts-check

"use strict";

const { addError } = require("markdownlint-rule-helpers");

const { indentFor } = require("./helper");

// Subtrees of a paragraph whose text is not prose.
const skippedTypes = new Set([
  "autolink",
  "codeText",
  "htmlText",
  "resource"
]);

const letterRe = /\p{L}/u;
const leadingWhitespaceRe = /^\s+/;
const containerPrefixRe = /^[\t >]*/;

/**
 * Checks whether the character at `index` directly follows one of the ignored
 * words (e.g. "e.g", "etc"). The word has to start at a word boundary, so
 * "complex." is not treated as "ex.".
 * @param {string[]} ignoredWords Lower case words to ignore.
 * @param {string} line Line text.
 * @param {number} index Index of the sentence ending character.
 * @returns {boolean} True if the ending belongs to an ignored word.
 */
const isAfterIgnoredWord = (ignoredWords, line, index) => {
  for (const ignoredWord of ignoredWords) {
    const start = index - ignoredWord.length;
    if (
      start >= 0 &&
      line.slice(start, index).toLowerCase() === ignoredWord.toLowerCase() &&
      (start === 0 || !/[\p{L}\p{N}]/u.test(line[start - 1]))
    ) {
      return true;
    }
  }
  return false;
};

/**
 * Collects all prose `data` tokens below a paragraph token.
 * @param {import("markdownlint").MicromarkToken[]} tokens Tokens to search.
 * @param {import("markdownlint").MicromarkToken[]} result Collected tokens.
 * @returns {import("markdownlint").MicromarkToken[]} Collected tokens.
 */
const collectDataTokens = (tokens, result = []) => {
  for (const token of tokens) {
    if (token.type === "data") {
      result.push(token);
    } else if (!skippedTypes.has(token.type)) {
      collectDataTokens(token.children, result);
    }
  }
  return result;
};

/**
 * Collects all paragraph tokens of the document.
 * @param {import("markdownlint").MicromarkToken[]} tokens Tokens to search.
 * @param {import("markdownlint").MicromarkToken[]} result Collected tokens.
 * @returns {import("markdownlint").MicromarkToken[]} Collected tokens.
 */
const collectParagraphs = (tokens, result = []) => {
  for (const token of tokens) {
    if (token.type === "paragraph") {
      result.push(token);
    } else {
      collectParagraphs(token.children, result);
    }
  }
  return result;
};

/**
 * Determines the text which has to precede a new line, so that it continues
 * the current paragraph with the same indentation and block quote markers.
 * @param {import("markdownlint").MicromarkToken} paragraph Paragraph token.
 * @param {number} lineNumber Line number of the new line break.
 * @param {string[]} lines Lines of the document.
 * @returns {string} Prefix for the new line.
 */
const continuationPrefix = (paragraph, lineNumber, lines) => {
  const line = lines[lineNumber - 1];
  // On the first line, keep block quote markers and whitespace and blank out
  // list markers; on later lines, keep only the container prefix
  return lineNumber === paragraph.startLine ?
    line.slice(0, paragraph.startColumn - 1).replaceAll(/[^\s>]/gu, " ") :
    containerPrefixRe.exec(line)[0];
};

/** @type {import("markdownlint").Rule} */
module.exports = {
  "names": [ "max-one-sentence-per-line" ],
  "description": "Max 1 sentence should be on a line",
  "information": new URL(
    "https://github.com/aepfli/markdownlint-rule-max-one-sentence-per-line"
  ),
  "tags": [ "sentences" ],
  "parser": "micromark",
  "function": (params, onError) => {
    const ignoredWords = params.config.ignored_words ||
      [ "ie", "i.e", "eg", "e.g", "etc", "ex" ];
    const lineEndings = params.config.line_endings || [ ".", "?", "!" ];
    const sentenceStart = new RegExp(
      params.config.sentence_start || String.raw`^\s+(\w|[*_'"])`,
      "u"
    );
    const contextSize = Number(params.config.context_length || 14);
    const indentation = params.config.indentation;

    for (const paragraph of collectParagraphs(
      params.parsers.micromark.tokens
    )) {
      for (const token of collectDataTokens(paragraph.children)) {
        const lineNumber = token.startLine;
        const line = params.lines[lineNumber - 1];
        for (let i = 0; i < token.text.length; i++) {
          if (!lineEndings.includes(token.text[i])) {
            continue;
          }
          // Index of the sentence ending character within the line
          const index = token.startColumn - 1 + i;
          const rest = line.slice(index + 1);
          const whitespace = leadingWhitespaceRe.exec(rest);
          if (
            whitespace === null ||
            !sentenceStart.test(rest) ||
            // Something like "!!! note" (admonitions) is not a sentence end
            !letterRe.test(line.slice(0, index)) ||
            isAfterIgnoredWord(ignoredWords, line, index)
          ) {
            continue;
          }
          const prefix = indentation ?
            indentFor(params.lines[paragraph.startLine - 1], indentation) :
            continuationPrefix(paragraph, lineNumber, params.lines);
          const contextStart = Math.max(0, index - Math.floor(contextSize / 2));
          addError(
            onError,
            lineNumber,
            undefined,
            line.slice(contextStart, contextStart + contextSize),
            [ index + 1, 1 + whitespace[0].length ],
            {
              "editColumn": index + 2,
              "deleteCount": whitespace[0].length,
              "insertText": "\n" + prefix
            }
          );
        }
      }
    }
  }
};
