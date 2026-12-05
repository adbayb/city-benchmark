export type IncomeStatistics = {
	/** Median disposable income per consumption unit (niveau de vie médian), in euros per year. */
	readonly medianLivingStandard: number | undefined;
	/** Share of people below 60% of the national median living standard, in percent. */
	readonly povertyRate: number | undefined;
	readonly year: number;
};
