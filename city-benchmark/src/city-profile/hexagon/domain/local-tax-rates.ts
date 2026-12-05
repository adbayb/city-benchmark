/** Voted local tax rates (in percent) for a fiscal year, all local authorities combined. */
export type LocalTaxRates = {
	/** Taxe foncière sur les propriétés bâties (TFPB). */
	readonly developedLand: number | undefined;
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
