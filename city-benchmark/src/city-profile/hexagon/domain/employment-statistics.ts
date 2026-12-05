import { toPercentage } from "./percentage";

/** Labour force aged 15 to 64, as head counts (census definition). */
export type EmploymentStatistics = {
	readonly activePopulation: number;
	readonly unemployedPopulation: number;
	readonly year: number;
};

export const getUnemploymentRate = (statistics: EmploymentStatistics) => {
	return toPercentage(statistics.unemployedPopulation, statistics.activePopulation);
};
