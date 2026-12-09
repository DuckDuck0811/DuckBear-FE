import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const componentSource = readFileSync(
  new URL("./QuestionBankView.vue", import.meta.url),
  "utf8",
);

test("caps the desktop curriculum column at 320px", () => {
  assert.match(
    componentSource,
    /\.qb-sidebar\s*\{[^}]*width:\s*320px;/,
  );
});
