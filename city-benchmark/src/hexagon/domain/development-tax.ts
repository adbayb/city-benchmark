/** Taxe d'aménagement voted by the commune, paid once when a building permit is granted. */
export type DevelopmentTax = {
	/** Communal rate applied on the whole territory, in percent. */
	readonly baseRate: number | undefined;
	/** Highest rate voted for specific sectors (taux majoré), in percent. */
	readonly maxSectorRate: number | undefined;
	/** Year the deliberation took effect. */
	readonly year: number;
};

/*
 * Legal flat values per square meter of floor area for 2025 (article L331-11 of the urban
 * planning code), and the 50% allowance on the first 100 m² of a main residence.
 */
const FLAT_VALUE_PER_SQUARE_METER = { default: 914, ileDeFrance: 1036 } as const;
const ALLOWANCE_AREA = 100;
const ALLOWANCE_RATE = 0.5;

export const REFERENCE_FLOOR_AREA = 100;

/**
 * Communal part of the taxe d'aménagement for a main residence; the departmental and regional parts
 * come on top.
 *
 * @param input - The communal rate, in percent, the floor area, and the region of the commune.
 * @param input.floorArea - The taxable floor area, in square meters.
 * @param input.isIleDeFrance - Whether the higher Île-de-France flat value applies.
 * @param input.rate - The communal rate, in percent.
 * @returns The amount in euros.
 */
export const estimateDevelopmentTax = (input: {
	floorArea: number;
	isIleDeFrance: boolean;
	rate: number;
}) => {
	const flatValue = input.isIleDeFrance
		? FLAT_VALUE_PER_SQUARE_METER.ileDeFrance
		: FLAT_VALUE_PER_SQUARE_METER.default;

	const allowedArea = Math.min(input.floorArea, ALLOWANCE_AREA);

	const taxableValue =
		(allowedArea * (1 - ALLOWANCE_RATE) + (input.floorArea - allowedArea)) * flatValue;

	return Math.round((taxableValue * input.rate) / 100);
};
