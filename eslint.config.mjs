import js from "@eslint/js";
import jsdoc from "eslint-plugin-jsdoc";
import n from "eslint-plugin-n";
import regexp from "eslint-plugin-regexp";
import unicorn from "eslint-plugin-unicorn";
import globals from "globals";

export default [
  {
    "ignores": [ "node_modules/" ]
  },
  js.configs.recommended,
  jsdoc.configs["flat/recommended"],
  n.configs["flat/recommended"],
  regexp.configs["flat/recommended"],
  unicorn.configs.recommended,
  {
    "languageOptions": {
      "globals": globals.node
    },
    "linterOptions": {
      "reportUnusedDisableDirectives": "error"
    },
    "rules": {
      "unicorn/name-replacements": "off",
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
      "unicorn/prevent-abbreviations": "off",
      "unicorn/single-line-block-comment-style": "off"
    }
  },
  {
    "files": [ "**/*.mjs" ],
    "languageOptions": {
      "sourceType": "module"
    }
  },
  {
    "files": [ "**/*.js" ],
    "languageOptions": {
      "sourceType": "commonjs"
    },
    "rules": {
      "unicorn/prefer-module": "off"
    }
  }
];
