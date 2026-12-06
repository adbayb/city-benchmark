import type { PopulationHistory, PopulationHistoryPort } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches } from "../http";
import { fetchMelodiObservations } from "./melodi";

const MUNICIPAL_POPULATION = "PMUN";

/** Historical census populations (INSEE) since 1968, in the current commune boundaries. */
export class InseeMelodiPopulationHistoryAdapter implements PopulationHistoryPort {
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
				const observations = await fetchMelodiObservations(getJson, {
					cityCodes: batch,
					dataset: "DS_POPULATIONS_HISTORIQUES",
					filters: { POPREF_MEASURE: [MUNICIPAL_POPULATION] },
					keyDimension: "POPREF_MEASURE",
				});

				const observationsByCity = Map.groupBy(observations, (observation) => {
					return observation.cityCode;
				});

				return Array.from(observationsByCity, ([cityCode, cityObservations]) => {
					const history: PopulationHistory = {
						populationByYear: new Map(
							cityObservations.map((observation) => {
								return [observation.year, observation.value];
							}),
						),
					};

					return [cityCode, history] as const;
				});
			},
			source: "INSEE Melodi (populations historiques)",
		});
	}
}
