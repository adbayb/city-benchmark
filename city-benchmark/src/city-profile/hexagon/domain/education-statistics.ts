import { toPercentage } from "./percentage";

/** Highest diploma of the population aged 15 or more out of school, as head counts. */
export type EducationStatistics = {
	/** General, technological, or vocational baccalauréat. */
	readonly baccalaureate: number;
	/** Bac+2 or more. */
	readonly higherEducation: number;
	/** No diploma or a primary school certificate (CEP). */
	readonly noDiploma: number;
	/** BEPC, brevet, CAP, or BEP. */
	readonly secondary: number;
	readonly year: number;
};

export const getEducationShares = (statistics: EducationStatistics) => {
	const total =
		statistics.noDiploma +
		statistics.secondary +
		statistics.baccalaureate +
		statistics.higherEducation;

	if (total <= 0) {
		return undefined;
	}

	return {
		baccalaureate: toPercentage(statistics.baccalaureate, total) ?? 0,
		higherEducation: toPercentage(statistics.higherEducation, total) ?? 0,
		noDiploma: toPercentage(statistics.noDiploma, total) ?? 0,
		secondary: toPercentage(statistics.secondary, total) ?? 0,
	};
};
