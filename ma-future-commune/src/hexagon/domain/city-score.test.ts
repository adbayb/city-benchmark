import { describe, expect, test } from "vitest";
import { benchmarkCities } from "./city-score";
import type { ScoreInput } from "./city-score";

const city = (index: number): ScoreInput => {
	return {
		burglary: { value: index, year: 2025 },
		code: String(index),
		doctors: { value: index, year: 2025 },
		schools: { value: index, year: 0 },
		stations: { value: index, year: 2025 },
		supermarkets: { value: index, year: 2025 },
		tax: { value: index, year: 2025 },
	};
};

describe(benchmarkCities, () => {
	test("should weight tax and burglary more heavily than equipment", () => {
		const results = benchmarkCities(
			Array.from({ length: 10 }, (_, index) => {
				return city(index);
			}),
		);

		expect(results.get("0")).toStrictEqual({
			burglaryComparison: { median: 4.5, peerCount: 10 },
			score: 59,
			taxComparison: { median: 4.5, peerCount: 10 },
		});

		expect(results.get("9")?.score).toBe(41);
	});

	test("should not produce a score with a missing metric or too few same-year peers", () => {
		const cities = Array.from({ length: 10 }, (_, index) => {
			return city(index);
		});

		const results = benchmarkCities([
			...cities,
			{ ...city(10), burglary: undefined },
			{ ...city(11), tax: { value: 1, year: 2024 } },
		]);

		expect(results.get("10")?.score).toBeUndefined();
		expect(results.get("10")?.burglaryComparison).toBeUndefined();
		expect(results.get("11")?.score).toBeUndefined();
	});

	test("should rank tied values within their year and ignore non-finite observations", () => {
		const cities = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3].map((value, index) => {
			return Object.assign(city(index), {
				tax: {
					value,
					year: 2025,
				},
			});
		});

		const results = benchmarkCities([
			...cities,
			{ ...city(10), tax: { value: Number.NaN, year: 2025 } },
			{ ...city(11), tax: { value: 100, year: 2024 } },
		]);

		expect(results.get("3")?.taxComparison).toStrictEqual({ median: 2, peerCount: 10 });
		expect(results.get("3")?.score).toBe(48);
		expect(results.get("10")?.taxComparison).toBeUndefined();
		expect(results.get("11")?.taxComparison).toBeUndefined();
	});
});
