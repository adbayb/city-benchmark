import { describe, expect, test } from "vitest";
import { getCityHref, toHref } from "./format";

describe(toHref, () => {
	test.each([
		["/city-benchmark", "villes/", "/city-benchmark/villes/"],
		["/city-benchmark/", "/villes/", "/city-benchmark/villes/"],
		["/", "", "/"],
	])("should join %s and %s", (baseUrl, path, expected) => {
		expect(toHref(baseUrl, path)).toBe(expected);
	});
});

describe(getCityHref, () => {
	test("should link to the commune page under the base path", () => {
		expect(getCityHref("/city-benchmark/", "nantes-44109")).toBe(
			"/city-benchmark/ville/nantes-44109/",
		);
	});
});
