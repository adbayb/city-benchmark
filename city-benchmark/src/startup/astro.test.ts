import { afterEach, describe, expect, test, vi } from "vitest";

const communes = [
	{
		code: "78003",
		departement: { code: "78", nom: "Yvelines" },
		nom: "Ablis",
		population: 3500,
		region: { code: "11", nom: "Île-de-France" },
	},
	{
		code: "44001",
		departement: { code: "44", nom: "Loire-Atlantique" },
		nom: "Abbaretz",
		population: 2000,
		region: { code: "52", nom: "Pays de la Loire" },
	},
	{
		code: "44100",
		departement: { code: "44", nom: "Loire-Atlantique" },
		nom: "Commune moyenne",
		population: 30_000,
		region: { code: "52", nom: "Pays de la Loire" },
	},
	{
		code: "44109",
		departement: { code: "44", nom: "Loire-Atlantique" },
		nom: "Nantes",
		population: 323_000,
		region: { code: "52", nom: "Pays de la Loire" },
	},
];

describe("astro startup", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
		vi.resetModules();
	});

	test.each([undefined, "fake"])(
		"should use offline samples for DATA_SOURCE=%s",
		async (source) => {
			vi.stubEnv("DATA_SOURCE", source);

			const fetch = vi.fn();

			vi.stubGlobal("fetch", fetch);

			const { isDemoData, listCities } = await import("./astro");
			const cities = await listCities();

			expect(isDemoData).toBe(true);

			expect(
				cities.some((city) => {
					return city.name === "Nantes";
				}),
			).toBe(true);

			expect(fetch).not.toHaveBeenCalled();
		},
	);

	test("should reject an invalid data source", async () => {
		vi.stubEnv("DATA_SOURCE", "reel");
		await expect(import("./astro")).rejects.toThrow("DATA_SOURCE must be 'fake' or 'real'");
	});

	test.each([
		[undefined, undefined, ["78003", "44100", "44109"]],
		["50000", " 52 ", ["44001", "44100", "44109"]],
	])(
		"should select communes using configured population and regions",
		async (minPopulation, includedRegions, expectedCodes) => {
			vi.stubEnv("DATA_SOURCE", "real");
			vi.stubEnv("MIN_POPULATION", minPopulation);
			vi.stubEnv("INCLUDED_REGIONS", includedRegions);
			vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(communes)));

			const { isDemoData, listCities } = await import("./astro");
			const cities = await listCities();

			expect(isDemoData).toBe(false);

			expect(
				cities
					.map((city) => {
						return city.code;
					})
					.toSorted(),
			).toStrictEqual(expectedCodes.toSorted());
		},
	);
});
