/** Offences recorded by the police and the gendarmerie (SSMSI), per category. */
export type CrimeStatistics = {
	readonly offences: readonly RecordedOffence[];
	readonly year: number;
};

export type RecordedOffence = {
	readonly label: string;
	/** `undefined` when the figure is not published to protect small counts. */
	readonly count: number | undefined;
	/** Per 1,000 inhabitants, or per 1,000 dwellings for burglaries. */
	readonly ratePerThousand: number | undefined;
};
