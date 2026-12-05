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
	return new Map(
		inputs.map((input) => {
			let total = 0;
			let complete = true;
			let burglaryComparison: CityBenchmark["burglaryComparison"];
			let taxComparison: CityBenchmark["taxComparison"];

			for (const { key, lowerIsBetter, weight } of METRICS) {
				const measurement = input[key];

				const peers =
					measurement === undefined
						? []
						: inputs.flatMap((other) => {
								const value = other[key];

								return value !== undefined &&
									value.year === measurement.year &&
									Number.isFinite(value.value)
									? [value.value]
									: [];
							});

				if (
					measurement === undefined ||
					!Number.isFinite(measurement.value) ||
					peers.length < MIN_PEERS
				) {
					complete = false;

					continue;
				}

				const sorted = peers.toSorted((left, right) => {
					return left - right;
				});

				if (key === "burglary" || key === "tax") {
					const middle = Math.floor(sorted.length / 2);
					const upper = sorted[middle];
					const lower = sorted[sorted.length % 2 === 0 ? middle - 1 : middle];

					if (lower !== undefined && upper !== undefined) {
						const comparison = {
							median: (lower + upper) / 2,
							peerCount: sorted.length,
						};

						if (key === "burglary") {
							burglaryComparison = comparison;
						} else {
							taxComparison = comparison;
						}
					}
				}

				const below = peers.filter((value) => {
					return value < measurement.value;
				}).length;

				const equal = peers.filter((value) => {
					return value === measurement.value;
				}).length;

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
