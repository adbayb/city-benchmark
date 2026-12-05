import { describe, expect, test } from "vitest";
import { getCitySlug } from "./city";

describe(getCitySlug, () => {
	test.each([
		["Saint-Étienne", "42218", "saint-etienne-42218"],
		["L'Haÿ-les-Roses", "94038", "l-hay-les-roses-94038"],
		["Œuilly", "02566", "oeuilly-02566"],
		["Ajaccio", "2A004", "ajaccio-2a004"],
	])("should turn %s into an ASCII slug", (name, code, expected) => {
		expect(getCitySlug({ name, code })).toBe(expected);
	});
});
