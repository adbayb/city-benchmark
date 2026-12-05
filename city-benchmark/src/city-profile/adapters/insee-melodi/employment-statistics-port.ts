import type { EmploymentStatistics, EmploymentStatisticsPort } from "../../hexagon";
import type { GetJson } from "../json-client";
import { lookupInBatches } from "../lookup-in-batches";
import { fetchLatestMelodiValues } from "./melodi";

const ACTIVE = "1T2";
const UNEMPLOYED = "2";

/** Census (recensement de la population, INSEE): labour force aged 15 to 64. */
export class InseeMelodiEmploymentStatistics implements EmploymentStatisticsPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: 50,
			cityCodes,
			async fetchBatch(batch) {
				const latestValues = await fetchLatestMelodiValues(getJson, {
					cityCodes: batch,
					dataset: "DS_RP_EMPLOI_LR_PRINC",
					filters: {
						AGE: ["Y15T64"],
						EMPSTA_ENQ: [ACTIVE, UNEMPLOYED],
						RP_MEASURE: ["POP"],
						SEX: ["_T"],
					},
					keyDimension: "EMPSTA_ENQ",
				});

				return latestValues.flatMap(([cityCode, { valuesByKey, year }]) => {
					const activePopulation = valuesByKey.get(ACTIVE);
					const unemployedPopulation = valuesByKey.get(UNEMPLOYED);

					if (activePopulation === undefined || unemployedPopulation === undefined) {
						return [];
					}

					const statistics: EmploymentStatistics = {
						activePopulation,
						unemployedPopulation,
						year,
					};

					return [[cityCode, statistics] as const];
				});
			},
			source: "INSEE Melodi (emploi)",
		});
	}
}
