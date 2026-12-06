type LookupInBatchesInput<Data> = {
	batchSize: number;
	cityCodes: readonly string[];
	fetchBatch: (cityCodes: readonly string[]) => Promise<Iterable<readonly [string, Data]>>;
	/** Source name included in failures. */
	source: string;
};

/**
 * Fetch per-commune data with bounded concurrent batches. A failed batch rejects the lookup.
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
	const workerCount = 16;
	let nextBatch = 0;
	let failure: Error | undefined;

	if (!Number.isInteger(batchSize) || batchSize < 1) {
		throw new Error("Batch size must be a positive integer");
	}

	for (let index = 0; index < cityCodes.length; index += batchSize) {
		batches.push(cityCodes.slice(index, index + batchSize));
	}

	const work = async () => {
		while (failure === undefined && nextBatch < batches.length) {
			const batch = batches[nextBatch];

			nextBatch += 1;

			if (batch === undefined) {
				break;
			}

			try {
				for (const [cityCode, data] of await fetchBatch(batch)) {
					result.set(cityCode, data);
				}
			} catch (error) {
				failure = new Error(`[${source}] Failed ${batch.join(", ")}`, { cause: error });
			}
		}
	};

	await Promise.all(Array.from({ length: Math.min(workerCount, batches.length) }, work));

	if (failure !== undefined) {
		throw failure;
	}

	return result;
};
