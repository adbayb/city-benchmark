export type CitySummaryOutput = {
	name: string;
	code: string;
	department: TerritoryOutput;
	population: number;
	postalCodes: readonly string[];
	/** URL-safe and unique identifier of the commune. */
	slug: string;
};

/** Covered communes sorted by name. */
export type ListCitiesOutput = readonly CitySummaryOutput[];

export type ListCitiesPort = {
	listCities: () => Promise<ListCitiesOutput>;
};

export type TerritoryOutput = {
	name: string;
	code: string;
};
