/**
 * Batch lookup of a per-commune dataset keyed by INSEE code. Communes without data, or whose data
 * could not be fetched, are missing from the result.
 */
export type CityDataLookup<Data> = {
	findByCityCodes: (cityCodes: readonly string[]) => Promise<ReadonlyMap<string, Data>>;
};
