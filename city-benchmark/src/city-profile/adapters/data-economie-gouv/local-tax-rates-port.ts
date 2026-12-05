import type { LocalTaxRates, LocalTaxRatesPort } from "../../hexagon";
import type { GetJson } from "../json-client";
import { lookupInBatches } from "../lookup-in-batches";
import {
	toArray,
	toNumber,
	toOdsqlList,
	toOdsqlString,
	toRecord,
	toText,
} from "../response-parsing";

const RECORDS_URL =
	"https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/fiscalite-locale-des-particuliers/records";

const BATCH_SIZE = 50;

/**
 * Voted rates from the Recensement des éléments d'imposition à la fiscalité directe locale (REI),
 * published by the DGFiP on data.economie.gouv.fr, for the latest fiscal year available.
 */
export class DataEconomieGouvLocalTaxRates implements LocalTaxRatesPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const year = await this.findLatestYear();
		const { getJson } = this;

		if (year === undefined) {
			return new Map<string, LocalTaxRates>();
		}

		return lookupInBatches({
			batchSize: BATCH_SIZE,
			cityCodes,
			async fetchBatch(batch) {
				return fetchRates(getJson, batch, year);
			},
			source: "data.economie.gouv.fr",
		});
	}

	private async findLatestYear() {
		try {
			const response = toRecord(
				await this.getJson(
					`${RECORDS_URL}?${new URLSearchParams({
						group_by: "exercice",
						limit: "1",
						order_by: "exercice DESC",
						select: "exercice",
					}).toString()}`,
				),
			);

			const year = toRecord(toArray(response.results)[0]).exercice;

			return typeof year === "number" ? String(year) : toText(year);
		} catch (error) {
			console.warn(
				`[data.economie.gouv.fr] Latest fiscal year unavailable: ${String(error)}`,
			);

			return undefined;
		}
	}
}

const fetchRates = async (getJson: GetJson, cityCodes: readonly string[], year: string) => {
	const where = `insee_com IN (${toOdsqlList(cityCodes)}) AND exercice=${toOdsqlString(year)}`;

	const response = toRecord(
		await getJson(
			`${RECORDS_URL}?${new URLSearchParams({
				limit: "100",
				select: "insee_com,exercice,e12vote,e32vote,taux_global_tfb,taux_global_tfnb,taux_global_th,taux_plein_teom",
				where,
			}).toString()}`,
		),
	);

	return toArray(response.results).flatMap((result): [string, LocalTaxRates][] => {
		const record = toRecord(result);
		const cityCode = toText(record.insee_com);

		if (cityCode === undefined) {
			return [];
		}

		return [
			[
				cityCode,
				{
					developedLand: toNumber(record.taux_global_tfb),
					// REI codes: `e12vote` is the commune's voted TFPB rate, `e32vote` the EPCI's.
					developedLandCity: toNumber(record.e12vote),
					developedLandIntercommunality: toNumber(record.e32vote),
					secondaryHousing: toNumber(record.taux_global_th),
					undevelopedLand: toNumber(record.taux_global_tfnb),
					wasteCollection: toPositiveNumber(record.taux_plein_teom),
					year: Number(year),
				},
			],
		];
	});
};

/**
 * A zero rate means the tax is not levied, e.g. a waste collection fee (REOM) applies instead.
 *
 * @param value - The raw rate.
 * @returns The rate, or `undefined` when missing or not levied.
 */
const toPositiveNumber = (value: unknown) => {
	const number = toNumber(value);

	return number !== undefined && number > 0 ? number : undefined;
};
