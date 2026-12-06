import { ArcepBroadbandCoverageAdapter } from "../adapters/arcep/broadband-coverage-adapter";
import { CeremaDv3fRealEstatePricesAdapter } from "../adapters/cerema-dv3f/real-estate-prices-adapter";
import { DataEconomieGouvDevelopmentTaxAdapter } from "../adapters/data-economie-gouv/development-tax-adapter";
import { DataEconomieGouvLocalTaxRatesAdapter } from "../adapters/data-economie-gouv/local-tax-rates-adapter";
import { DataEducationGouvSchoolOfferAdapter } from "../adapters/data-education-gouv/school-offer-adapter";
import { DataGouvCrimeStatisticsAdapter } from "../adapters/data-gouv-tabular/crime-statistics-adapter";
import { DataGouvHousingZoningAdapter } from "../adapters/data-gouv-tabular/housing-zoning-adapter";
import { FakeCityDataLookupAdapter } from "../adapters/fake/city-data-lookup";
import { FakeCityDirectoryAdapter } from "../adapters/fake/city-directory-adapter";
import {
	SAMPLE_BROADBAND_COVERAGE,
	SAMPLE_CRIME_STATISTICS,
	SAMPLE_DEVELOPMENT_TAX,
	SAMPLE_EDUCATION_STATISTICS,
	SAMPLE_EMPLOYMENT_STATISTICS,
	SAMPLE_HOUSING_STOCK,
	SAMPLE_HOUSING_ZONES,
	SAMPLE_INCOME_STATISTICS,
	SAMPLE_LAND_SALES,
	SAMPLE_LOCAL_SERVICES,
	SAMPLE_LOCAL_TAX_RATES,
	SAMPLE_NATURAL_RISKS,
	SAMPLE_PLANNING_DOCUMENTS,
	SAMPLE_POPULATION_HISTORY,
	SAMPLE_REAL_ESTATE_PRICES,
	SAMPLE_SCHOOL_OFFER,
	SAMPLE_TRANSPORT,
} from "../adapters/fake/samples";
import { GeoApiGouvCityDirectoryAdapter } from "../adapters/geo-api-gouv/city-directory-adapter";
import { GeoDvfLandSalesAdapter } from "../adapters/geo-dvf/land-sales-adapter";
import { GeoportailUrbanismePlanningDocumentAdapter } from "../adapters/geoportail-urbanisme/planning-document-adapter";
import { GeorisquesNaturalRisksAdapter } from "../adapters/georisques/natural-risks-adapter";
import { createBytesClient, createJsonClient, createTextClient } from "../adapters/http";
import { IleDeFranceMobilitesTransportAdapter } from "../adapters/ile-de-france-mobilites/transport-adapter";
import { InseeMelodiEducationStatisticsAdapter } from "../adapters/insee-melodi/education-statistics-adapter";
import { InseeMelodiEmploymentStatisticsAdapter } from "../adapters/insee-melodi/employment-statistics-adapter";
import { InseeMelodiHousingStockAdapter } from "../adapters/insee-melodi/housing-stock-adapter";
import { InseeMelodiIncomeStatisticsAdapter } from "../adapters/insee-melodi/income-statistics-adapter";
import { InseeMelodiLocalServicesAdapter } from "../adapters/insee-melodi/local-services-adapter";
import { InseeMelodiPopulationHistoryAdapter } from "../adapters/insee-melodi/population-history-adapter";
import { SncfTransportAdapter } from "../adapters/sncf/transport-adapter";
import { GetCityProfiles, ListCities } from "../hexagon";
import type {
	GetCityProfilesDependencies,
	GetCityProfilesOutput,
	ListCitiesOutput,
} from "../hexagon";

/**
 * Composition root of the static site build: `DATA_SOURCE=fake` (default) uses in-memory samples,
 * while `real` queries the public APIs.
 */
const DATA_SOURCE = process.env.DATA_SOURCE ?? "fake";

if (DATA_SOURCE !== "fake" && DATA_SOURCE !== "real") {
	throw new Error("DATA_SOURCE must be 'fake' or 'real'");
}

const DEFAULT_MIN_POPULATION = 20_000;
const DEFAULT_INCLUDED_REGION_CODES = "11";
// Building-land sales are scarce: three years of transfers give more reliable medians.
const LAND_SALES_YEAR_COUNT = 3;

const readMinPopulation = () => {
	const value = Number(process.env.MIN_POPULATION);

	return Number.isInteger(value) && value >= 0 ? value : DEFAULT_MIN_POPULATION;
};

/**
 * Regions whose communes are all covered: comma-separated INSEE codes, Île-de-France by default.
 *
 * @returns The region codes.
 */
const readIncludedRegionCodes = () => {
	return (process.env.INCLUDED_REGIONS ?? DEFAULT_INCLUDED_REGION_CODES)
		.split(",")
		.map((code) => {
			return code.trim();
		})
		.filter(Boolean);
};

const createFakeDependencies = (): GetCityProfilesDependencies => {
	return {
		broadbandCoverage: new FakeCityDataLookupAdapter(SAMPLE_BROADBAND_COVERAGE),
		cityDirectory: new FakeCityDirectoryAdapter(),
		crimeStatistics: new FakeCityDataLookupAdapter(SAMPLE_CRIME_STATISTICS),
		developmentTax: new FakeCityDataLookupAdapter(SAMPLE_DEVELOPMENT_TAX),
		educationStatistics: new FakeCityDataLookupAdapter(SAMPLE_EDUCATION_STATISTICS),
		employmentStatistics: new FakeCityDataLookupAdapter(SAMPLE_EMPLOYMENT_STATISTICS),
		housingStock: new FakeCityDataLookupAdapter(SAMPLE_HOUSING_STOCK),
		housingZoning: new FakeCityDataLookupAdapter(SAMPLE_HOUSING_ZONES),
		incomeStatistics: new FakeCityDataLookupAdapter(SAMPLE_INCOME_STATISTICS),
		landSales: new FakeCityDataLookupAdapter(SAMPLE_LAND_SALES),
		localServices: new FakeCityDataLookupAdapter(SAMPLE_LOCAL_SERVICES),
		localTaxRates: new FakeCityDataLookupAdapter(SAMPLE_LOCAL_TAX_RATES),
		naturalRisks: new FakeCityDataLookupAdapter(SAMPLE_NATURAL_RISKS),
		planningDocument: new FakeCityDataLookupAdapter(SAMPLE_PLANNING_DOCUMENTS),
		populationHistory: new FakeCityDataLookupAdapter(SAMPLE_POPULATION_HISTORY),
		realEstatePrices: new FakeCityDataLookupAdapter(SAMPLE_REAL_ESTATE_PRICES),
		schoolOffer: new FakeCityDataLookupAdapter(SAMPLE_SCHOOL_OFFER),
		transport: new FakeCityDataLookupAdapter(SAMPLE_TRANSPORT),
	};
};

const createRealDependencies = (): GetCityProfilesDependencies => {
	// One client per host, sized to each API's documented or observed rate limit.
	const inseeMelodi = createJsonClient({ concurrency: 1, minIntervalMs: 2100 });
	const geoApi = createJsonClient({ concurrency: 2 });
	const dataEconomie = createJsonClient({ concurrency: 2 });
	const dataGouvTabular = createJsonClient({ concurrency: 2 });
	const currentYear = new Date().getFullYear();

	const regionalTransport = new IleDeFranceMobilitesTransportAdapter({
		getGeoJson: geoApi,
		getTransportJson: createJsonClient({ concurrency: 2, timeoutMs: 120_000 }),
	});

	const nationalTransport = new SncfTransportAdapter({
		getBytes: createBytesClient({ timeoutMs: 120_000 }),
		getJson: createJsonClient({ timeoutMs: 120_000 }),
		today: new Date().toISOString().slice(0, 10),
	});

	return {
		broadbandCoverage: new ArcepBroadbandCoverageAdapter(
			createTextClient({ timeoutMs: 120_000 }),
		),
		cityDirectory: new GeoApiGouvCityDirectoryAdapter({
			getJson: geoApi,
			includedRegionCodes: readIncludedRegionCodes(),
			minPopulation: readMinPopulation(),
		}),
		crimeStatistics: new DataGouvCrimeStatisticsAdapter(dataGouvTabular),
		developmentTax: new DataEconomieGouvDevelopmentTaxAdapter(
			dataEconomie,
			new Date().toISOString().slice(0, 10),
		),
		educationStatistics: new InseeMelodiEducationStatisticsAdapter(inseeMelodi),
		employmentStatistics: new InseeMelodiEmploymentStatisticsAdapter(inseeMelodi),
		housingStock: new InseeMelodiHousingStockAdapter(inseeMelodi),
		housingZoning: new DataGouvHousingZoningAdapter(dataGouvTabular),
		incomeStatistics: new InseeMelodiIncomeStatisticsAdapter(inseeMelodi),
		landSales: new GeoDvfLandSalesAdapter({
			getText: createTextClient({ concurrency: 6 }),
			years: Array.from({ length: LAND_SALES_YEAR_COUNT }, (_, index) => {
				return currentYear - 1 - index;
			}),
		}),
		localServices: new InseeMelodiLocalServicesAdapter(inseeMelodi),
		localTaxRates: new DataEconomieGouvLocalTaxRatesAdapter(dataEconomie),
		naturalRisks: new GeorisquesNaturalRisksAdapter(createJsonClient({ concurrency: 5 })),
		planningDocument: new GeoportailUrbanismePlanningDocumentAdapter({
			getGeoJson: geoApi,
			getGpuJson: createJsonClient({ concurrency: 4 }),
		}),
		populationHistory: new InseeMelodiPopulationHistoryAdapter(inseeMelodi),
		realEstatePrices: new CeremaDv3fRealEstatePricesAdapter(
			createJsonClient({ concurrency: 4 }),
		),
		schoolOffer: new DataEducationGouvSchoolOfferAdapter(createJsonClient({ concurrency: 2 })),
		transport: {
			async findByCityCodes(cityCodes) {
				const [national, regional] = await Promise.all([
					nationalTransport.findByCityCodes(cityCodes),
					regionalTransport.findByCityCodes(cityCodes),
				]);

				return new Map([...national, ...regional]);
			},
		},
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
