import { describe, expect, test } from "vitest";
import { iterateCsv, parseCsv } from "./response-parsing";

describe("cSV parsing", () => {
	test("should preserve quoted separators, escaped quotes and newlines", () => {
		const text = 'name,description\r\n"Nantes","ligne, ""express""\nquotidienne"\r\n';
		const expected = [{ name: "Nantes", description: 'ligne, "express"\nquotidienne' }];

		expect([...iterateCsv(text, ",")]).toStrictEqual(expected);
		expect(parseCsv(text, ",")).toStrictEqual(expected);
	});
});
