import { toPercentage } from "./percentage";

export type BroadbandCoverage = {
	/** ISO date (`YYYY-MM-DD`) of the observation. */
	readonly date: string;
	readonly fibreEligiblePremises: number;
	/** Homes and business premises. */
	readonly premises: number;
};

/**
 * @param coverage - The broadband coverage of a commune.
 * @returns The percentage of premises eligible to fibre (FTTH), or `undefined` without premises.
 */
export const getFibreCoverageShare = (coverage: BroadbandCoverage) => {
	return toPercentage(coverage.fibreEligiblePremises, coverage.premises);
};
