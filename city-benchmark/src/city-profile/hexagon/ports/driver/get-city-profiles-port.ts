import type { CitySummaryOutput, TerritoryOutput } from "./list-cities-port";

/** Each section is `undefined` when its source has no data for the commune. */
export type CityProfileOutput = CitySummaryOutput & {
	areaKm2: number | undefined;
	/** Inhabitants per km². */
	density: number | undefined;
	education: EducationOutput | undefined;
	employment: EmploymentOutput | undefined;
	income: IncomeOutput | undefined;
	intercommunality: TerritoryOutput | undefined;
	localTaxes: LocalTaxesOutput | undefined;
	naturalRisks: NaturalRisksOutput | undefined;
	realEstate: RealEstateOutput | undefined;
	region: TerritoryOutput | undefined;
	schools: SchoolsOutput | undefined;
};

/** Shares of the population aged 15 or more out of school, in percent. */
export type EducationOutput = {
	baccalaureateShare: number;
	higherEducationShare: number;
	noDiplomaShare: number;
	secondaryShare: number;
	year: number;
};

export type EmploymentOutput = {
	/** Percent of the labour force aged 15 to 64. */
	unemploymentRate: number;
	year: number;
};

/** Profiles of every covered commune, sorted by name. */
export type GetCityProfilesOutput = readonly CityProfileOutput[];

export type GetCityProfilesPort = {
	getCityProfiles: () => Promise<GetCityProfilesOutput>;
};

export type IncomeOutput = {
	/** Euros per year and consumption unit. */
	medianLivingStandard: number | undefined;
	/** Percent. */
	povertyRate: number | undefined;
	year: number;
};

/** Rates are in percent. */
export type LocalTaxesOutput = {
	/** Global TFPB rate split by local authority; `others` covers syndicates and special taxes. */
	developedLandBreakdown: undefined | { city: number; intercommunality: number; others: number };
	developedLandRate: number | undefined;
	/** Yearly amounts, in euros, for a reference cadastral rental value. */
	estimate: {
		propertyTax: number | undefined;
		rentalValue: number;
		wasteCollectionTax: number | undefined;
	};
	secondaryHousingRate: number | undefined;
	undevelopedLandRate: number | undefined;
	wasteCollectionRate: number | undefined;
	year: number;
};

export type NaturalRisksOutput = {
	hazards: readonly string[];
	naturalDisasterCount: number | undefined;
	/** 1 (low) to 3 (significant). */
	radonPotential: number | undefined;
	/** 1 (very low) to 5 (strong). */
	seismicZone: number | undefined;
};

export type PropertyMarketOutput = {
	/** Euros. */
	medianPricePerSquareMeter: number;
	salesCount: number | undefined;
};

export type RealEstateOutput = {
	apartments: PropertyMarketOutput | undefined;
	houses: PropertyMarketOutput | undefined;
	year: number;
};

export type SchoolsOutput = {
	highSchools: number;
	middleSchools: number;
	primarySchools: number;
};
