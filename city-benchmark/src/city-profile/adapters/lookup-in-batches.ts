type LookupInBatchesInput<Data> = {
	batchSize: number;
	cityCodes: readonly string[];
	fetchBatch: (cityCodes: readonly string[]) => Promise<Iterable<readonly [string, Data]>>;
	/** Source name shown in build warnings. */
	source: string;
};

/**
 * Fetch per-commune data batch by batch. A failed batch is reported and skipped so that one
 * unavailable source never fails the whole build: its communes show the data as unavailable.
 *
 * @param input - The communes, batch size, and batch fetcher.
 * @returns The data found, by commune code.
 */
export const lookupInBatches = async <Data>(
	input: LookupInBatchesInput<Data>,
): Promise<ReadonlyMap<string, Data>> => {
	const { batchSize, cityCodes, fetchBatch, source } = input;
	const result = new Map<string, Data>();
	const batches: (readonly string[])[] = [];

	for (let index = 0; index < cityCodes.length; index += batchSize) {
		batches.push(cityCodes.slice(index, index + batchSize));
	}

	await Promise.all(
		batches.map(async (batch) => {
			try {
				for (const [cityCode, data] of await fetchBatch(batch)) {
					result.set(cityCode, data);
				}
			} catch (error) {
				const reason = error instanceof Error ? error.message : String(error);

				console.warn(`[${source}] Skipped ${batch.join(", ")}: ${reason}`);
			}
		}),
	);

	return result;
};
