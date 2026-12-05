/**
 * Voted local tax rates (in percent) for a fiscal year. Global rates combine every local authority
 * (commune, intercommunality, syndicates, special taxes), as billed to the owner.
 */
export type LocalTaxRates = {
	/** Taxe foncière sur les propriétés bâties (TFPB), global rate. */
	readonly developedLand: number | undefined;
	/** Commune's own TFPB rate, the one often quoted alone. */
	readonly developedLandCity: number | undefined;
	/** Intercommunality's (EPCI) TFPB rate. */
	readonly developedLandIntercommunality: number | undefined;
	/** Taxe d'habitation, only due on secondary homes since 2023. */
	readonly secondaryHousing: number | undefined;
	/** Taxe foncière sur les propriétés non bâties (TFPNB). */
	readonly undevelopedLand: number | undefined;
	/** Taxe d'enlèvement des ordures ménagères (TEOM), billed with the property tax. */
	readonly wasteCollection: number | undefined;
	readonly year: number;
};

/**
 * Indicative annual cadastral rental value (valeur locative cadastrale) of a recent ~100 m² house,
 * used to turn rates into an order of magnitude a home seeker can relate to.
 */
export const REFERENCE_RENTAL_VALUE = 5000;

/** Both property taxes are levied on half of the cadastral rental value (article 1388 du CGI). */
const TAXABLE_BASE_RATIO = 0.5;

/**
 * Splits the global TFPB rate by local authority; the remainder covers syndicates and special
 * taxes.
 *
 * @param rates - The voted rates.
 * @returns The rates per authority, or `undefined` when the global or commune rate is unknown.
 */
export const getDevelopedLandBreakdown = (rates: LocalTaxRates) => {
	const { developedLand, developedLandCity, developedLandIntercommunality = 0 } = rates;

	if (developedLand === undefined || developedLandCity === undefined) {
		return undefined;
	}

	return {
		city: developedLandCity,
		intercommunality: developedLandIntercommunality,
		// Rounded to the two decimals of published rates, to absorb floating-point noise.
		others: Math.max(
			0,
			Math.round((developedLand - developedLandCity - developedLandIntercommunality) * 100) /
				100,
		),
	};
};

export const estimatePropertyTaxBill = (rates: LocalTaxRates, rentalValue: number) => {
	const taxableBase = rentalValue * TAXABLE_BASE_RATIO;

	const applyRate = (rate: number | undefined) => {
		return rate === undefined ? undefined : Math.round((taxableBase * rate) / 100);
	};

	return {
		propertyTax: applyRate(rates.developedLand),
		wasteCollectionTax: applyRate(rates.wasteCollection),
	};
};
