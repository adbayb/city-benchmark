import type { LandSale, LandSales, LandSalesPort } from "../../hexagon";
import { HttpError, lookupInBatches, parseCsv, toNumber } from "../http";
import type { GetText } from "../http";

const DVF_URL = "https://files.data.gouv.fr/geo-dvf/latest/csv";
const BUILDING_LAND_CULTURE = "AB";
const BUILDING_LAND_SALE = "Vente terrain à bâtir";
const SALE = "Vente";

export type GeoDvfLandSalesOptions = {
	getText: GetText;
	/** Years of transfers to aggregate; years not published yet are skipped. */
	years: readonly number[];
};

/**
 * Demandes de valeurs foncières (DGFiP), geolocated by Etalab: one CSV file per commune and year. A
 * building-land sale transfers only land, either declared as such or entirely classified as
 * building land (`AB`) in the land registry.
 */
export class GeoDvfLandSalesAdapter implements LandSalesPort {
	private readonly getText: GetText;

	private readonly years: readonly number[];

	public constructor(options: GeoDvfLandSalesOptions) {
		this.getText = options.getText;
		this.years = options.years;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getText, years } = this;

		const fetchYear = async (cityCode: string, year: number) => {
			const departmentCode = cityCode.slice(0, cityCode.startsWith("97") ? 3 : 2);

			try {
				const text = await getText(
					`${DVF_URL}/${year}/communes/${departmentCode}/${cityCode}.csv`,
				);

				return { sales: toLandSales(parseCsv(text, ",")), year };
			} catch (error) {
				// No file means no transfer recorded (or a year not published yet).
				if (error instanceof HttpError && error.status === 404) {
					return undefined;
				}

				throw error;
			}
		};

		return lookupInBatches({
			batchSize: 1,
			cityCodes,
			async fetchBatch([cityCode = ""]) {
				const yearlySales = await Promise.all(
					years.map(async (year) => {
						return fetchYear(cityCode, year);
					}),
				);

				const published = yearlySales.filter((item) => {
					return item !== undefined;
				});

				if (published.length === 0) {
					return [];
				}

				const publishedYears = published.map(({ year }) => {
					return year;
				});

				const landSales: LandSales = {
					fromYear: Math.min(...publishedYears),
					sales: published.flatMap(({ sales }) => {
						return sales;
					}),
					toYear: Math.max(...publishedYears),
				};

				return [[cityCode, landSales] as const];
			},
			source: "DVF (terrains à bâtir)",
		});
	}
}

/**
 * One transfer (`id_mutation`) spans one row per parcel and land-use subdivision.
 *
 * @param rows - The rows of a commune file.
 * @returns The building-land sales.
 */
const toLandSales = (rows: readonly Record<string, string>[]) => {
	const rowsByTransfer = Map.groupBy(rows, (row) => {
		return row.id_mutation ?? "";
	});

	return [...rowsByTransfer.values()].flatMap((transferRows): LandSale[] => {
		const [firstRow] = transferRows;
		const price = toNumber(firstRow?.valeur_fonciere);

		if (firstRow === undefined || price === undefined || !isBuildingLandSale(transferRows)) {
			return [];
		}

		const areaByParcel = new Map<string, number>();

		for (const row of transferRows) {
			const parcel = row.id_parcelle ?? "";
			const area = toNumber(row.surface_terrain) ?? 0;

			areaByParcel.set(parcel, Math.max(area, areaByParcel.get(parcel) ?? 0));
		}

		const area = [...areaByParcel.values()].reduce((sum, value) => {
			return sum + value;
		}, 0);

		return area > 0 ? [{ area, price }] : [];
	});
};

const isBuildingLandSale = (transferRows: readonly Record<string, string>[]) => {
	const hasBuilding = transferRows.some((row) => {
		return Boolean(row.type_local);
	});

	const nature = transferRows[0]?.nature_mutation;

	return (
		!hasBuilding &&
		(nature === BUILDING_LAND_SALE ||
			(nature === SALE &&
				transferRows.every((row) => {
					return row.code_nature_culture === BUILDING_LAND_CULTURE;
				})))
	);
};
