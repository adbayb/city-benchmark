import { ArcepBroadbandCoverage } from "../adapters/arcep/broadband-coverage-port";
import { CeremaDv3fRealEstatePrices } from "../adapters/cerema-dv3f/real-estate-prices-port";
import { DataEconomieGouvDevelopmentTax } from "../adapters/data-economie-gouv/development-tax-port";
import { DataEconomieGouvLocalTaxRates } from "../adapters/data-economie-gouv/local-tax-rates-port";
import { DataEducationGouvSchoolOffer } from "../adapters/data-education-gouv/school-offer-port";
import { DataGouvCrimeStatistics } from "../adapters/data-gouv-tabular/crime-statistics-port";
import { DataGouvHousingZoning } from "../adapters/data-gouv-tabular/housing-zoning-port";
import { FakeCityDataLookup } from "../adapters/fake/city-data-lookup";
import { FakeCityDirectory } from "../adapters/fake/city-directory";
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
import { GeoApiGouvCityDirectory } from "../adapters/geo-api-gouv/city-directory-port";
import { GeoDvfLandSales } from "../adapters/geo-dvf/land-sales-port";
import { GeoportailUrbanismePlanningDocument } from "../adapters/geoportail-urbanisme/planning-document-port";
import { GeorisquesNaturalRisks } from "../adapters/georisques/natural-risks-port";
import { createBytesClient, createJsonClient, createTextClient } from "../adapters/http";
import { IleDeFranceMobilitesTransport } from "../adapters/ile-de-france-mobilites/transport-port";
import { InseeMelodiEducationStatistics } from "../adapters/insee-melodi/education-statistics-port";
import { InseeMelodiEmploymentStatistics } from "../adapters/insee-melodi/employment-statistics-port";
import { InseeMelodiHousingStock } from "../adapters/insee-melodi/housing-stock-port";
import { InseeMelodiIncomeStatistics } from "../adapters/insee-melodi/income-statistics-port";
import { InseeMelodiLocalServices } from "../adapters/insee-melodi/local-services-port";
import { InseeMelodiPopulationHistory } from "../adapters/insee-melodi/population-history-port";
import { SncfTransport } from "../adapters/sncf/transport-port";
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
const DEFAULT_INCLUDED_REGION_CODES = "11";
// Building-land sales are scarce: three years of transfers give more reliable medians.
const LAND_SALES_YEAR_COUNT = 3;

const readMinPopulation = () => {
	const value = Number(process.env.CITY_MIN_POPULATION);

	return Number.isInteger(value) && value >= 0 ? value : DEFAULT_MIN_POPULATION;
};

/**
 * Regions whose communes are all covered: comma-separated INSEE codes, Île-de-France by default.
 *
 * @returns The region codes.
 */
const readIncludedRegionCodes = () => {
	return (process.env.CITY_INCLUDED_REGIONS ?? DEFAULT_INCLUDED_REGION_CODES)
		.split(",")
		.map((code) => {
			return code.trim();
		})
		.filter(Boolean);
};

const createFakeDependencies = (): GetCityProfilesDependencies => {
	return {
		broadbandCoverage: new FakeCityDataLookup(SAMPLE_BROADBAND_COVERAGE),
		cityDirectory: new FakeCityDirectory(),
		crimeStatistics: new FakeCityDataLookup(SAMPLE_CRIME_STATISTICS),
		developmentTax: new FakeCityDataLookup(SAMPLE_DEVELOPMENT_TAX),
		educationStatistics: new FakeCityDataLookup(SAMPLE_EDUCATION_STATISTICS),
		employmentStatistics: new FakeCityDataLookup(SAMPLE_EMPLOYMENT_STATISTICS),
		housingStock: new FakeCityDataLookup(SAMPLE_HOUSING_STOCK),
		housingZoning: new FakeCityDataLookup(SAMPLE_HOUSING_ZONES),
		incomeStatistics: new FakeCityDataLookup(SAMPLE_INCOME_STATISTICS),
		landSales: new FakeCityDataLookup(SAMPLE_LAND_SALES),
		localServices: new FakeCityDataLookup(SAMPLE_LOCAL_SERVICES),
		localTaxRates: new FakeCityDataLookup(SAMPLE_LOCAL_TAX_RATES),
		naturalRisks: new FakeCityDataLookup(SAMPLE_NATURAL_RISKS),
		planningDocument: new FakeCityDataLookup(SAMPLE_PLANNING_DOCUMENTS),
		populationHistory: new FakeCityDataLookup(SAMPLE_POPULATION_HISTORY),
		realEstatePrices: new FakeCityDataLookup(SAMPLE_REAL_ESTATE_PRICES),
		schoolOffer: new FakeCityDataLookup(SAMPLE_SCHOOL_OFFER),
		transport: new FakeCityDataLookup(SAMPLE_TRANSPORT),
	};
};

const createRealDependencies = (): GetCityProfilesDependencies => {
	// One client per host, sized to each API's documented or observed rate limit.
	const inseeMelodi = createJsonClient({ concurrency: 1, minIntervalMs: 2100 });
	const geoApi = createJsonClient({ concurrency: 2 });
	const dataEconomie = createJsonClient({ concurrency: 2 });
	const dataGouvTabular = createJsonClient({ concurrency: 2 });
	const currentYear = new Date().getFullYear();

	const regionalTransport = new IleDeFranceMobilitesTransport({
		getGeoJson: geoApi,
		getTransportJson: createJsonClient({ concurrency: 2, timeoutMs: 120_000 }),
	});

	const nationalTransport = new SncfTransport({
		getBytes: createBytesClient({ timeoutMs: 120_000 }),
		getJson: createJsonClient({ timeoutMs: 120_000 }),
		today: new Date().toISOString().slice(0, 10),
	});

	return {
		broadbandCoverage: new ArcepBroadbandCoverage(createTextClient({ timeoutMs: 120_000 })),
		cityDirectory: new GeoApiGouvCityDirectory({
			getJson: geoApi,
			includedRegionCodes: readIncludedRegionCodes(),
			minPopulation: readMinPopulation(),
		}),
		crimeStatistics: new DataGouvCrimeStatistics(dataGouvTabular),
		developmentTax: new DataEconomieGouvDevelopmentTax(
			dataEconomie,
			new Date().toISOString().slice(0, 10),
		),
		educationStatistics: new InseeMelodiEducationStatistics(inseeMelodi),
		employmentStatistics: new InseeMelodiEmploymentStatistics(inseeMelodi),
		housingStock: new InseeMelodiHousingStock(inseeMelodi),
		housingZoning: new DataGouvHousingZoning(dataGouvTabular),
		incomeStatistics: new InseeMelodiIncomeStatistics(inseeMelodi),
		landSales: new GeoDvfLandSales({
			getText: createTextClient({ concurrency: 6 }),
			years: Array.from({ length: LAND_SALES_YEAR_COUNT }, (_, index) => {
				return currentYear - 1 - index;
			}),
		}),
		localServices: new InseeMelodiLocalServices(inseeMelodi),
		localTaxRates: new DataEconomieGouvLocalTaxRates(dataEconomie),
		naturalRisks: new GeorisquesNaturalRisks(createJsonClient({ concurrency: 5 })),
		planningDocument: new GeoportailUrbanismePlanningDocument({
			getGeoJson: geoApi,
			getGpuJson: createJsonClient({ concurrency: 4 }),
		}),
		populationHistory: new InseeMelodiPopulationHistory(inseeMelodi),
		realEstatePrices: new CeremaDv3fRealEstatePrices(createJsonClient({ concurrency: 4 })),
		schoolOffer: new DataEducationGouvSchoolOffer(createJsonClient({ concurrency: 2 })),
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
