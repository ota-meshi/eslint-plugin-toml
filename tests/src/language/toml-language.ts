import assert from "node:assert";
import { Linter } from "eslint";
import plugin from "../../../src/index.ts";

/**
 * Creates a config array for testing.
 */
function createConfig(rules: Linter.RulesRecord = {}): Linter.Config[] {
  return [
    {
      files: ["**/*.toml"],
      plugins: { toml: plugin },
      language: "toml/toml",
      rules,
    },
  ];
}

describe("TOML Language", () => {
  let linter: Linter;

  beforeEach(() => {
    linter = new Linter();
  });

  describe("Normal", () => {
    it("should not have parse errors for valid TOML", () => {
      const code = `key = "value"`;
      const messages = linter.verify(code, createConfig(), "test.toml");

      assert.deepStrictEqual(messages, []);
    });
  });

  describe("Errors", () => {
    it("should have parse errors for invalid TOML", () => {
      const code = `key = "value`;
      const messages = linter.verify(code, createConfig(), "test.toml");

      assert.deepStrictEqual(messages, [
        {
          fatal: true,
          message: "Parsing error: Unterminated string constant",
          line: 1,
          column: 13,
          ruleId: null,
          severity: 2,
          ...(Linter.version.startsWith("9.")
            ? {
                nodeType: null,
              }
            : {}),
        },
      ]);
    });

    it("should report 1-based columns for parse errors", () => {
      const locations = (code: string) =>
        linter
          .verify(code, createConfig(), "test.toml")
          .map(({ line, column }) => ({ line, column }));

      // `@` is the 5th character of the line.
      assert.deepStrictEqual(locations(`a = @\n`), [{ line: 1, column: 5 }]);

      // The error is at the first character of the 2nd line.
      assert.deepStrictEqual(locations(`a\n= 1\n`), [{ line: 2, column: 1 }]);
    });
  });
});
