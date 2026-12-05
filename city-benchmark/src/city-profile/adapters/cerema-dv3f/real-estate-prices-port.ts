import type { PropertyMarket, RealEstatePrices, RealEstatePricesPort } from "../../hexagon";
import type { GetJson } from "../json-client";
import { lookupInBatches } from "../lookup-in-batches";
import { toArray, toNumber, toRecord } from "../response-parsing";

const PRICES_URL = "https://apidf-preprod.cerema.fr/indicateurs/dv3f/prix/annuel/";

/**
 * Yearly sale price indicators from DV3F (Cerema, built on the DGFiP DVF open data). Alsace,
 * Moselle, and Mayotte are not covered, and medians are masked when sales are too few.
 */
export class CeremaDv3fRealEstatePrices implements RealEstatePricesPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: 1,
			cityCodes,
			async fetchBatch([cityCode = ""]) {
				const response = toRecord(
					await getJson(
						`${PRICES_URL}?${new URLSearchParams({ code: cityCode, echelle: "communes" }).toString()}`,
					),
				);

				const [prices] = toArray(response.results)
					.map((result) => {
						return toRealEstatePrices(toRecord(result));
					})
					.filter((result) => {
						return result !== undefined;
					})
					.toSorted((left, right) => {
						return right.year - left.year;
					});

				return prices === undefined ? [] : [[cityCode, prices] as const];
			},
			source: "Cerema DV3F",
		});
	}
}

/**
 * `cod111` covers houses and `cod121` apartments in the DV3F property typology.
 *
 * @param result - One yearly DV3F indicator row.
 * @returns The prices, or `undefined` when the row has no usable median.
 */
const toRealEstatePrices = (result: Record<string, unknown>): RealEstatePrices | undefined => {
	const year = toNumber(result.annee);
	const houses = toPropertyMarket(result.pxm2_median_cod111, result.nbtrans_cod111);
	const apartments = toPropertyMarket(result.pxm2_median_cod121, result.nbtrans_cod121);

	if (year === undefined || (houses === undefined && apartments === undefined)) {
		return undefined;
	}

	return { apartments, houses, year };
};

const toPropertyMarket = (median: unknown, salesCount: unknown): PropertyMarket | undefined => {
	const medianPricePerSquareMeter = toNumber(median);

	return medianPricePerSquareMeter === undefined
		? undefined
		: {
				medianPricePerSquareMeter: Math.round(medianPricePerSquareMeter),
				salesCount: toNumber(salesCount),
			};
};
