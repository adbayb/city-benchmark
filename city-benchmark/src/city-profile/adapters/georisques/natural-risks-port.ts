import type { NaturalRisks, NaturalRisksPort } from "../../hexagon";
import type { GetJson } from "../json-client";
import { lookupInBatches } from "../lookup-in-batches";
import { toArray, toNumber, toRecord, toText } from "../response-parsing";

const API_URL = "https://georisques.gouv.fr/api/v1";

/**
 * Géorisques (Ministère de la Transition écologique): hazards, seismicity, radon, and CatNat
 * orders.
 */
export class GeorisquesNaturalRisks implements NaturalRisksPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		const fetchData = async (path: string, cityCode: string, extra = "") => {
			const response = toRecord(
				await getJson(`${API_URL}/${path}?code_insee=${cityCode}${extra}`),
			);

			return { firstItem: toRecord(toArray(response.data)[0]), response };
		};

		return lookupInBatches({
			batchSize: 1,
			cityCodes,
			async fetchBatch([cityCode = ""]) {
				const [hazards, seismicity, radon, disasters] = await Promise.all([
					fetchData("gaspar/risques", cityCode),
					fetchData("zonage_sismique", cityCode),
					fetchData("radon", cityCode),
					fetchData("gaspar/catnat", cityCode, "&page=1&page_size=1"),
				]);

				const risks: NaturalRisks = {
					hazards: toHazards(hazards.firstItem.risques_detail),
					naturalDisasterCount: toNumber(disasters.response.results),
					radonPotential: toNumber(radon.firstItem.classe_potentiel),
					seismicZone: toNumber(
						DIGIT_PATTERN.exec(toText(seismicity.firstItem.zone_sismicite) ?? "")?.[0],
					),
				};

				return [[cityCode, risks] as const];
			},
			source: "Géorisques",
		});
	}
}

const DIGIT_PATTERN = /\d/u;

/**
 * Two-digit `num_risque` codes are hazard families; longer codes detail them.
 *
 * @param details - The `risques_detail` list of a commune.
 * @returns The hazard family labels.
 */
const toHazards = (details: unknown) => {
	const labels = toArray(details).flatMap((detail) => {
		const record = toRecord(detail);
		const code = toText(record.num_risque);
		const label = toText(record.libelle_risque_long);

		return code !== undefined && code.length <= 2 && label !== undefined ? [label] : [];
	});

	return [...new Set(labels)];
};
