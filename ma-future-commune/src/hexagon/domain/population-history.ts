export type PopulationHistory = {
	/** Municipal population per census year, in any order. */
	readonly populationByYear: ReadonlyMap<number, number>;
};

const TREND_SPAN_YEARS = 10;

/**
 * Compares the latest population with the one about ten years earlier (the census series has gaps
 * before 2006).
 *
 * @param history - The population series of a commune.
 * @returns The change and its compound annual rate, in percent, or `undefined` without two points.
 */
export const getPopulationTrend = (history: PopulationHistory) => {
	const years = [...history.populationByYear.keys()].toSorted((left, right) => {
		return left - right;
	});

	const toYear = years.at(-1);

	const fromYear = years.findLast((year) => {
		return toYear !== undefined && year <= toYear - TREND_SPAN_YEARS;
	});

	const toPopulation = toYear === undefined ? undefined : history.populationByYear.get(toYear);

	const fromPopulation =
		fromYear === undefined ? undefined : history.populationByYear.get(fromYear);

	if (
		toYear === undefined ||
		fromYear === undefined ||
		toPopulation === undefined ||
		fromPopulation === undefined ||
		fromPopulation <= 0
	) {
		return undefined;
	}

	const ratio = toPopulation / fromPopulation;

	return {
		annualChangeRate: roundToTenth((ratio ** (1 / (toYear - fromYear)) - 1) * 100),
		changeRate: roundToTenth((ratio - 1) * 100),
		fromPopulation,
		fromYear,
		toPopulation,
		toYear,
	};
};

const roundToTenth = (value: number) => {
	return Math.round(value * 10) / 10;
};
