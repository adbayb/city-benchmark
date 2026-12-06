import { describe, expect, test } from "vitest";
import { z } from "zod";
import { GetCityProfiles } from "../../hexagon";
import { createFakeAdapters } from "../create-adapters";
import { parseCitySnapshot, serializeCitySnapshot } from "./city-snapshot";
import type { CitySnapshot } from "./city-snapshot";

const createSnapshot = async (): Promise<CitySnapshot> => {
	return {
		exportedAt: "2026-01-02T03:04:05.000Z",
		profiles: await new GetCityProfiles(createFakeAdapters()).getCityProfiles(),
		schemaVersion: 1,
	};
};

describe("city snapshot", () => {
	test("should round-trip full and incomplete profiles", async () => {
		const snapshot = await createSnapshot();

		expect(parseCitySnapshot(serializeCitySnapshot(snapshot))).toStrictEqual(snapshot);
	});

	test("should reject incompatible, truncated, and duplicate snapshots", async () => {
		const snapshot = await createSnapshot();
		const { profiles } = snapshot;

		expect(() => {
			return parseCitySnapshot("{");
		}).toThrow(SyntaxError);

		expect(() => {
			return parseCitySnapshot(serializeCitySnapshot({ ...snapshot, profiles: [] }));
		}).toThrow(z.ZodError);

		expect(() => {
			return parseCitySnapshot(
				serializeCitySnapshot({ ...snapshot, profiles: [...profiles, ...profiles] }),
			);
		}).toThrow("duplicate");

		expect(() => {
			return parseCitySnapshot('{"schemaVersion":2}');
		}).toThrow(z.ZodError);
	});
});
