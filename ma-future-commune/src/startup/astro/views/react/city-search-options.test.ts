import { describe, expect, test } from "vitest";
import { getCitySearchOptions } from "./city-search-options";

describe("city search suggestions", () => {
	const options = Array.from({ length: 100 }, (_, index) => {
		return { label: `Commune ${index}`, value: String(index) };
	});

	test("should limit the number of suggestions and filter the full directory", () => {
		expect(getCitySearchOptions(options, "", "")).toHaveLength(30);
		expect(getCitySearchOptions(options, "COMMUNE 99", "")).toStrictEqual([options[99]]);
	});

	test("should keep the selection when it is outside the visible matches", () => {
		const result = getCitySearchOptions(options, "", "99");

		expect(result).toHaveLength(30);
		expect(result[0]).toStrictEqual(options[99]);
	});
});
