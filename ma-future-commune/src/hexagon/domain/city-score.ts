export type CityBenchmark = {
	burglaryComparison:
		| undefined
		| {
				median: number;
				peerCount: number;
		  };
	score: number | undefined;
	taxComparison:
		| undefined
		| {
				median: number;
				peerCount: number;
		  };
};

export type ScoreInput = {
	burglary: Measurement | undefined;
	code: string;
	doctors: Measurement | undefined;
	schools: Measurement | undefined;
	stations: Measurement | undefined;
	supermarkets: Measurement | undefined;
	tax: Measurement | undefined;
};

type Measurement = {
	value: number;
	year: number;
};

const MIN_PEERS = 10;

const METRICS = [
	{ key: "tax", lowerIsBetter: true, weight: 30 },
	{ key: "burglary", lowerIsBetter: true, weight: 30 },
	{ key: "doctors", lowerIsBetter: false, weight: 10 },
	{ key: "schools", lowerIsBetter: false, weight: 10 },
	{ key: "stations", lowerIsBetter: false, weight: 10 },
	{ key: "supermarkets", lowerIsBetter: false, weight: 10 },
] as const;

/**
 * Compare only available observations from the same year, within the site's covered communes. A
 * score is withheld unless all six dimensions have a sufficiently large comparison group.
 *
 * @param inputs - Per-city rates, already normalized per resident where appropriate.
 * @returns Scores and burglary medians indexed by commune.
 */
export const benchmarkCities = (
	inputs: readonly ScoreInput[],
): ReadonlyMap<string, CityBenchmark> => {
	const groups = getPeerGroups(inputs);

	return new Map(
		inputs.map((input) => {
			let total = 0;
			let complete = true;
			let burglaryComparison: CityBenchmark["burglaryComparison"];
			let taxComparison: CityBenchmark["taxComparison"];

			for (const { key, lowerIsBetter, weight } of METRICS) {
				const measurement = input[key];

				const peers =
					measurement === undefined || Number.isNaN(measurement.year)
						? undefined
						: groups.get(key)?.get(measurement.year);

				if (
					measurement === undefined ||
					!Number.isFinite(measurement.value) ||
					peers === undefined ||
					peers.length < MIN_PEERS
				) {
					complete = false;

					continue;
				}

				if (key === "burglary" || key === "tax") {
					const middle = Math.floor(peers.length / 2);
					const upper = peers[middle];
					const lower = peers[peers.length % 2 === 0 ? middle - 1 : middle];

					if (lower !== undefined && upper !== undefined) {
						const comparison = {
							median: (lower + upper) / 2,
							peerCount: peers.length,
						};

						if (key === "burglary") {
							burglaryComparison = comparison;
						} else {
							taxComparison = comparison;
						}
					}
				}

				const below = getInsertionIndex(peers, measurement.value, false);
				const equal = getInsertionIndex(peers, measurement.value, true) - below;
				const rank = (below + equal / 2) / peers.length;

				total += weight * (lowerIsBetter ? 1 - rank : rank);
			}

			return [
				input.code,
				{
					burglaryComparison,
					score: complete ? Math.round(total) : undefined,
					taxComparison,
				},
			];
		}),
	);
};

const getPeerGroups = (inputs: readonly ScoreInput[]) => {
	const groups = new Map<(typeof METRICS)[number]["key"], Map<number, number[]>>();

	for (const { key } of METRICS) {
		const byYear = new Map<number, number[]>();

		for (const input of inputs) {
			const measurement = input[key];

			if (
				measurement !== undefined &&
				Number.isFinite(measurement.value) &&
				!Number.isNaN(measurement.year)
			) {
				const peers = byYear.get(measurement.year) ?? [];

				peers.push(measurement.value);
				byYear.set(measurement.year, peers);
			}
		}

		for (const peers of byYear.values()) {
			peers.sort((left, right) => {
				return left - right;
			});
		}

		groups.set(key, byYear);
	}

	return groups;
};

const getInsertionIndex = (sorted: readonly number[], target: number, afterEqual: boolean) => {
	let low = 0;
	let high = sorted.length;

	while (low < high) {
		const middle = Math.floor((low + high) / 2);
		const value = sorted[middle];

		if (value !== undefined && (value < target || (afterEqual && value === target))) {
			low = middle + 1;
		} else {
			high = middle;
		}
	}

	return low;
};
