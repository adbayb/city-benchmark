import { describe, expect, test } from "vitest";
import { FakeCityDataLookup } from "../../adapters/fake/city-data-lookup";
import { FakeCityDirectory } from "../../adapters/fake/city-directory";
import {
	SAMPLE_EDUCATION_STATISTICS,
	SAMPLE_EMPLOYMENT_STATISTICS,
	SAMPLE_INCOME_STATISTICS,
	SAMPLE_LOCAL_TAX_RATES,
	SAMPLE_NATURAL_RISKS,
	SAMPLE_REAL_ESTATE_PRICES,
	SAMPLE_SCHOOL_OFFER,
} from "../../adapters/fake/samples";
import { GetCityProfiles } from "./get-city-profiles";
import type { GetCityProfilesDependencies } from "./get-city-profiles";

const createGetCityProfiles = (overrides: Partial<GetCityProfilesDependencies> = {}) => {
	return new GetCityProfiles({
		cityDirectory: new FakeCityDirectory(),
		educationStatistics: new FakeCityDataLookup(SAMPLE_EDUCATION_STATISTICS),
		employmentStatistics: new FakeCityDataLookup(SAMPLE_EMPLOYMENT_STATISTICS),
		incomeStatistics: new FakeCityDataLookup(SAMPLE_INCOME_STATISTICS),
		localTaxRates: new FakeCityDataLookup(SAMPLE_LOCAL_TAX_RATES),
		naturalRisks: new FakeCityDataLookup(SAMPLE_NATURAL_RISKS),
		realEstatePrices: new FakeCityDataLookup(SAMPLE_REAL_ESTATE_PRICES),
		schoolOffer: new FakeCityDataLookup(SAMPLE_SCHOOL_OFFER),
		...overrides,
	});
};

const getProfile = async (slug: string, overrides: Partial<GetCityProfilesDependencies> = {}) => {
	const profiles = await createGetCityProfiles(overrides).getCityProfiles();

	return profiles.find((profile) => {
		return profile.slug === slug;
	});
};

describe("getCityProfiles with fake adapters", () => {
	test("should return one profile per covered commune, sorted by name", async () => {
		const profiles = await createGetCityProfiles().getCityProfiles();

		expect(
			profiles.map((profile) => {
				return profile.name;
			}),
		).toStrictEqual(["Annecy", "Nantes", "Vannes"]);
	});

	test("should estimate the property tax bill on half of the reference rental value", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.localTaxes?.estimate).toStrictEqual({
			propertyTax: 1173,
			rentalValue: 5000,
			wasteCollectionTax: 218,
		});
	});

	test("should derive density, unemployment rate, and diploma shares", async () => {
		const profile = await getProfile("nantes-44109");

		expect(profile?.density).toBe(4954);
		expect(profile?.employment).toStrictEqual({ unemploymentRate: 12.1, year: 2021 });

		expect(profile?.education).toStrictEqual({
			baccalaureateShare: 20.4,
			higherEducationShare: 47.1,
			noDiplomaShare: 14.9,
			secondaryShare: 17.6,
			year: 2021,
		});
	});

	test("should leave a section undefined when its source has no data for the commune", async () => {
		const profile = await getProfile("vannes-56260", {
			educationStatistics: new FakeCityDataLookup({}),
			localTaxRates: new FakeCityDataLookup({}),
			naturalRisks: new FakeCityDataLookup({}),
		});

		expect(profile?.education).toBeUndefined();
		expect(profile?.localTaxes).toBeUndefined();
		expect(profile?.naturalRisks).toBeUndefined();

		expect(profile?.income).toStrictEqual({
			medianLivingStandard: 22_900,
			povertyRate: 13.5,
			year: 2021,
		});
	});

	test("should split the property tax rate by local authority", async () => {
		const profile = await getProfile("vannes-56260");

		expect(profile?.localTaxes?.developedLandBreakdown).toStrictEqual({
			city: 38.9,
			intercommunality: 1.9,
			others: 0.8,
		});
	});

	test("should not estimate an amount whose rate is unknown", async () => {
		const profile = await getProfile("vannes-56260");

		expect(profile?.localTaxes?.estimate.wasteCollectionTax).toBeUndefined();
	});
});
