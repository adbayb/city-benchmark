import { describe, expect, test } from "vitest";
import { GeoApiGouvCityDirectory } from "./city-directory-port";

describe("geoApiGouvCityDirectory with a stubbed API", () => {
	test("should map communes above the population threshold and fetch them once", async () => {
		let callCount = 0;

		const communes = [
			{
				code: "44109",
				codesPostaux: ["44000", "44100"],
				departement: { code: "44", nom: "Loire-Atlantique" },
				epci: { code: "244400404", nom: "Nantes Métropole" },
				nom: "Nantes",
				population: 323_000,
				region: { code: "52", nom: "Pays de la Loire" },
				surface: 6519,
			},
			{
				code: "44001",
				departement: { code: "44", nom: "Loire-Atlantique" },
				nom: "Abbaretz",
				population: 2000,
			},
			{ code: "97501", nom: "Saint-Pierre" },
		];

		const getJson = async () => {
			callCount += 1;
			await Promise.resolve();

			return communes;
		};

		const directory = new GeoApiGouvCityDirectory({ getJson, minPopulation: 20_000 });

		await directory.findAll();

		await expect(directory.findAll()).resolves.toStrictEqual([
			{
				name: "Nantes",
				areaKm2: 65.19,
				code: "44109",
				department: { name: "Loire-Atlantique", code: "44" },
				intercommunality: { name: "Nantes Métropole", code: "244400404" },
				population: 323_000,
				postalCodes: ["44000", "44100"],
				region: { name: "Pays de la Loire", code: "52" },
			},
		]);

		expect(callCount).toBe(1);
	});
});
