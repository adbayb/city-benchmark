export type RealEstatePrices = {
	readonly apartments: PropertyMarket | undefined;
	readonly houses: PropertyMarket | undefined;
	readonly year: number;
};

type PropertyMarket = {
	/** Median sale price per square meter, in euros. */
	readonly medianPricePerSquareMeter: number;
	readonly salesCount: number | undefined;
};
