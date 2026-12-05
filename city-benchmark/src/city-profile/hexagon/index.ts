export type { City, Territory } from "./domain/city";
export type { EducationStatistics } from "./domain/education-statistics";
export type { EmploymentStatistics } from "./domain/employment-statistics";
export type { IncomeStatistics } from "./domain/income-statistics";
export type { LocalTaxRates } from "./domain/local-tax-rates";
export type { NaturalRisks } from "./domain/natural-risks";
export type { PropertyMarket, RealEstatePrices } from "./domain/real-estate-prices";
export type { SchoolOffer } from "./domain/school-offer";
export type { CityDataLookup } from "./ports/driven/city-data-lookup";
export type { CityDirectoryPort } from "./ports/driven/city-directory-port";
export type { EducationStatisticsPort } from "./ports/driven/education-statistics-port";
export type { EmploymentStatisticsPort } from "./ports/driven/employment-statistics-port";
export type { IncomeStatisticsPort } from "./ports/driven/income-statistics-port";
export type { LocalTaxRatesPort } from "./ports/driven/local-tax-rates-port";
export type { NaturalRisksPort } from "./ports/driven/natural-risks-port";
export type { RealEstatePricesPort } from "./ports/driven/real-estate-prices-port";
export type { SchoolOfferPort } from "./ports/driven/school-offer-port";

export type {
	CityProfileOutput,
	EducationOutput,
	EmploymentOutput,
	GetCityProfilesOutput,
	GetCityProfilesPort,
	IncomeOutput,
	LocalTaxesOutput,
	NaturalRisksOutput,
	PropertyMarketOutput,
	RealEstateOutput,
	SchoolsOutput,
} from "./ports/driver/get-city-profiles-port";

export type {
	CitySummaryOutput,
	ListCitiesOutput,
	ListCitiesPort,
	TerritoryOutput,
} from "./ports/driver/list-cities-port";

export { GetCityProfiles } from "./use-cases/get-city-profiles";
export type { GetCityProfilesDependencies } from "./use-cases/get-city-profiles";
export { ListCities } from "./use-cases/list-cities";
