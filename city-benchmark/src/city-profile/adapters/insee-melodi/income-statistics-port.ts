import type { IncomeStatistics, IncomeStatisticsPort } from "../../hexagon";
import type { GetJson } from "../json-client";
import { lookupInBatches } from "../lookup-in-batches";
import { fetchLatestMelodiValues } from "./melodi";

/** Filosofi (INSEE, DGFiP, Cnaf, Cnav, CCMSA): disposable income and poverty per commune. */
export class InseeMelodiIncomeStatistics implements IncomeStatisticsPort {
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
					dataset: "DS_FILOSOFI_CC",
					filters: { FILOSOFI_MEASURE: ["MED_SL", "PR_MD60"] },
					keyDimension: "FILOSOFI_MEASURE",
				});

				return latestValues.map(([cityCode, { valuesByKey, year }]) => {
					const statistics: IncomeStatistics = {
						medianLivingStandard: valuesByKey.get("MED_SL"),
						povertyRate: valuesByKey.get("PR_MD60"),
						year,
					};

					return [cityCode, statistics] as const;
				});
			},
			source: "INSEE Melodi (Filosofi)",
		});
	}
}
