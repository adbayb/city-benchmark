export type { BroadbandCoverage } from "./domain/broadband-coverage";
export type { City, Territory } from "./domain/city";
export type { CrimeStatistics, RecordedOffence } from "./domain/crime-statistics";
export type { DevelopmentTax } from "./domain/development-tax";
export type { EducationStatistics } from "./domain/education-statistics";
export type { EmploymentStatistics } from "./domain/employment-statistics";
export type { HousingStock } from "./domain/housing-stock";
export type { HousingZone } from "./domain/housing-zoning";
export type { IncomeStatistics } from "./domain/income-statistics";
export type { LandSale, LandSales } from "./domain/land-sales";
export type { FacilityKind, LocalServices } from "./domain/local-services";
export type { LocalTaxRates } from "./domain/local-tax-rates";
export type { ClayShrinkSwellExposure, NaturalRisks } from "./domain/natural-risks";
export type { NaturalDisasterEvent } from "./domain/natural-risks";
export type { PlanningDocument, PlanningDocumentKind } from "./domain/planning-document";
export type { PopulationHistory } from "./domain/population-history";
export type { PropertyMarket, RealEstatePrices } from "./domain/real-estate-prices";
export type { SchoolOffer } from "./domain/school-offer";
export type { PlannedTransport, Transport, TransportLine } from "./domain/transport";
export type { BroadbandCoveragePort } from "./ports/driven/broadband-coverage-port";
export type { CityDataLookup } from "./ports/driven/city-data-lookup";
export type { CityDirectoryPort } from "./ports/driven/city-directory-port";
export type { CrimeStatisticsPort } from "./ports/driven/crime-statistics-port";
export type { DevelopmentTaxPort } from "./ports/driven/development-tax-port";
export type { EducationStatisticsPort } from "./ports/driven/education-statistics-port";
export type { EmploymentStatisticsPort } from "./ports/driven/employment-statistics-port";
export type { HousingStockPort } from "./ports/driven/housing-stock-port";
export type { HousingZoningPort } from "./ports/driven/housing-zoning-port";
export type { IncomeStatisticsPort } from "./ports/driven/income-statistics-port";
export type { LandSalesPort } from "./ports/driven/land-sales-port";
export type { LocalServicesPort } from "./ports/driven/local-services-port";
export type { LocalTaxRatesPort } from "./ports/driven/local-tax-rates-port";
export type { NaturalRisksPort } from "./ports/driven/natural-risks-port";
export type { PlanningDocumentPort } from "./ports/driven/planning-document-port";
export type { PopulationHistoryPort } from "./ports/driven/population-history-port";
export type { RealEstatePricesPort } from "./ports/driven/real-estate-prices-port";
export type { SchoolOfferPort } from "./ports/driven/school-offer-port";
export type { TransportPort } from "./ports/driven/transport-port";

export type {
	BroadbandOutput,
	CityProfileOutput,
	CrimeOutput,
	DevelopmentTaxOutput,
	EducationOutput,
	EmploymentOutput,
	GetCityProfilesOutput,
	GetCityProfilesPort,
	HousingOutput,
	IncomeOutput,
	LandPricesOutput,
	LocalServicesOutput,
	LocalTaxesOutput,
	NaturalRisksOutput,
	PlanningDocumentOutput,
	PopulationTrendOutput,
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
