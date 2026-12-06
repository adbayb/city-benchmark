import { describe, expect, test } from "vitest";
import { createFakeAdapters } from "../create-adapters";
import { validateNationalSnapshot } from "./national-snapshot";
import { createCitySnapshot } from "./snapshot-ingestion";

describe("national snapshot validation", () => {
	test("should reject insufficient national coverage", async () => {
		const snapshot = await createCitySnapshot(createFakeAdapters(), () => {
			return new Date();
		});

		expect(() => {
			validateNationalSnapshot(snapshot);
		}).toThrow("fewer than 30000 communes");
	});

	test("should reject a major drop in source coverage", async () => {
		const sample = await createCitySnapshot(createFakeAdapters(), () => {
			return new Date();
		});

		const profiles = Array.from({ length: 3000 }).flatMap(() => {
			return sample.profiles;
		});

		const previous = { ...sample, profiles };
		const reduced = structuredClone(profiles.slice(100));

		for (const profile of reduced) {
			profile.income = undefined;
		}

		const snapshot = {
			...previous,
			profiles: [...profiles.slice(0, 100), ...reduced],
		};

		expect(() => {
			validateNationalSnapshot(snapshot, previous);
		}).toThrow("income coverage");
	});
});
