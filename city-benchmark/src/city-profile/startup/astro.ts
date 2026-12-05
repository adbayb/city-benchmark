import { CeremaDv3fRealEstatePrices } from "../adapters/cerema-dv3f/real-estate-prices-port";
import { DataEconomieGouvLocalTaxRates } from "../adapters/data-economie-gouv/local-tax-rates-port";
import { DataEducationGouvSchoolOffer } from "../adapters/data-education-gouv/school-offer-port";
import { FakeCityDataLookup } from "../adapters/fake/city-data-lookup";
import { FakeCityDirectory } from "../adapters/fake/city-directory";
import {
	SAMPLE_EDUCATION_STATISTICS,
	SAMPLE_EMPLOYMENT_STATISTICS,
	SAMPLE_INCOME_STATISTICS,
	SAMPLE_LOCAL_TAX_RATES,
	SAMPLE_NATURAL_RISKS,
	SAMPLE_REAL_ESTATE_PRICES,
	SAMPLE_SCHOOL_OFFER,
} from "../adapters/fake/samples";
import { GeoApiGouvCityDirectory } from "../adapters/geo-api-gouv/city-directory-port";
import { GeorisquesNaturalRisks } from "../adapters/georisques/natural-risks-port";
import { InseeMelodiEducationStatistics } from "../adapters/insee-melodi/education-statistics-port";
import { InseeMelodiEmploymentStatistics } from "../adapters/insee-melodi/employment-statistics-port";
import { InseeMelodiIncomeStatistics } from "../adapters/insee-melodi/income-statistics-port";
import { createJsonClient } from "../adapters/json-client";
import { GetCityProfiles, ListCities } from "../hexagon";
import type {
	GetCityProfilesDependencies,
	GetCityProfilesOutput,
	ListCitiesOutput,
} from "../hexagon";

/**
 * Composition root of the static site build: `CITY_DATA_SOURCE=fake` swaps every public API for
 * in-memory samples (offline builds and CI), `real` (default) queries the public APIs.
 */
const DATA_SOURCE = process.env.CITY_DATA_SOURCE === "fake" ? "fake" : "real";
const DEFAULT_MIN_POPULATION = 20_000;

const readMinPopulation = () => {
	const value = Number(process.env.CITY_MIN_POPULATION);

	return Number.isInteger(value) && value >= 0 ? value : DEFAULT_MIN_POPULATION;
};

const createFakeDependencies = (): GetCityProfilesDependencies => {
	return {
		cityDirectory: new FakeCityDirectory(),
		educationStatistics: new FakeCityDataLookup(SAMPLE_EDUCATION_STATISTICS),
		employmentStatistics: new FakeCityDataLookup(SAMPLE_EMPLOYMENT_STATISTICS),
		incomeStatistics: new FakeCityDataLookup(SAMPLE_INCOME_STATISTICS),
		localTaxRates: new FakeCityDataLookup(SAMPLE_LOCAL_TAX_RATES),
		naturalRisks: new FakeCityDataLookup(SAMPLE_NATURAL_RISKS),
		realEstatePrices: new FakeCityDataLookup(SAMPLE_REAL_ESTATE_PRICES),
		schoolOffer: new FakeCityDataLookup(SAMPLE_SCHOOL_OFFER),
	};
};

const createRealDependencies = (): GetCityProfilesDependencies => {
	// One client per host, sized to each API's documented or observed rate limit.
	const inseeMelodi = createJsonClient({ concurrency: 1, minIntervalMs: 2100 });

	return {
		cityDirectory: new GeoApiGouvCityDirectory({
			getJson: createJsonClient({ concurrency: 2 }),
			minPopulation: readMinPopulation(),
		}),
		educationStatistics: new InseeMelodiEducationStatistics(inseeMelodi),
		employmentStatistics: new InseeMelodiEmploymentStatistics(inseeMelodi),
		incomeStatistics: new InseeMelodiIncomeStatistics(inseeMelodi),
		localTaxRates: new DataEconomieGouvLocalTaxRates(createJsonClient({ concurrency: 2 })),
		naturalRisks: new GeorisquesNaturalRisks(createJsonClient({ concurrency: 5 })),
		realEstatePrices: new CeremaDv3fRealEstatePrices(createJsonClient({ concurrency: 4 })),
		schoolOffer: new DataEducationGouvSchoolOffer(createJsonClient({ concurrency: 2 })),
	};
};

const dependencies = DATA_SOURCE === "fake" ? createFakeDependencies() : createRealDependencies();
const listCitiesUseCase = new ListCities(dependencies.cityDirectory);
const getCityProfilesUseCase = new GetCityProfiles(dependencies);
let cityProfiles: Promise<GetCityProfilesOutput> | undefined;

export const isDemoData = DATA_SOURCE === "fake";

export const listCities = async (): Promise<ListCitiesOutput> => {
	return listCitiesUseCase.listCities();
};

/**
 * Memoized: every page of a build shares a single fetch of all profiles.
 *
 * @returns The profiles of every covered commune.
 */
export const getCityProfiles = async (): Promise<GetCityProfilesOutput> => {
	cityProfiles ??= getCityProfilesUseCase.getCityProfiles();

	return cityProfiles;
};
