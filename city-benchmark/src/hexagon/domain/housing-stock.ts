import { toPercentage } from "./percentage";

/** Dwellings counted by the census. */
export type HousingStock = {
	readonly dwellings: number;
	readonly houses: number | undefined;
	readonly mainResidences: number | undefined;
	readonly ownerOccupied: number | undefined;
	readonly secondaryResidences: number | undefined;
	/** Occupied, unfurnished social-rental homes, as reported by census residents. */
	readonly socialRented: number | undefined;
	readonly vacantDwellings: number | undefined;
	readonly year: number;
};

/**
 * @param stock - The census dwellings of a commune.
 * @returns Shares in percent; owner-occupation is relative to main residences, others to dwellings.
 */
export const getHousingShares = (stock: HousingStock) => {
	return {
		houseShare: toShare(stock.houses, stock.dwellings),
		ownerOccupiedShare: toShare(stock.ownerOccupied, stock.mainResidences),
		secondaryResidenceShare: toShare(stock.secondaryResidences, stock.dwellings),
		socialRentalShare: toShare(stock.socialRented, stock.mainResidences),
		vacancyShare: toShare(stock.vacantDwellings, stock.dwellings),
	};
};

const toShare = (part: number | undefined, total: number | undefined) => {
	return part === undefined || total === undefined ? undefined : toPercentage(part, total);
};
