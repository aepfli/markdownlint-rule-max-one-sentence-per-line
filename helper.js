// @ts-check

"use strict";

const indentFor = (string, indentation) => {
  const escaped = indentation.replaceAll(/[$()*+.?[\\\]^{|}]/gu, String.raw`\$&`);
  const regex = new RegExp(
    "^(?<indents>(?:" + escaped + String.raw`)*)(?<adds>- |> |>|\* |\d+\. )?`,
    "u"
  );
  const match = regex.exec(string);
  if (!match) {
    return "";
  }
  let indentSize = match.groups.indents.length / indentation.length;
  if (match.groups.adds) {
    if (match.groups.adds.includes(">")) {
      return indentation.repeat(indentSize) + match.groups.adds;
    }
    indentSize++;
  }
  return indentation.repeat(indentSize);
};

module.exports.indentFor = indentFor;
