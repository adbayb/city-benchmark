import type { EducationStatistics, EducationStatisticsPort } from "../../hexagon";
import type { GetJson } from "../json-client";
import { lookupInBatches } from "../lookup-in-batches";
import { fetchLatestMelodiValues } from "./melodi";

/** Highest diploma (`EDUC` modalities) to domain levels; aggregates are fallbacks for their parts. */
const LEVELS: Record<Exclude<keyof EducationStatistics, "year">, readonly string[][]> = {
	baccalaureate: [["350T351_RP", "400_RP"]],
	higherEducation: [["500T702_RP"], ["500_RP", "600_RP", "700_RP"]],
	noDiploma: [["001T100_RP"]],
	secondary: [["200_RP", "300_RP"]],
};

/** Census (recensement de la population, INSEE): highest diploma of people aged 15 or more. */
export class InseeMelodiEducationStatistics implements EducationStatisticsPort {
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
					dataset: "DS_RP_DIPLOMES_PRINC",
					filters: { AGE: ["Y_GE15"], RP_MEASURE: ["POP"], SEX: ["_T"] },
					keyDimension: "EDUC",
				});

				return latestValues.map(([cityCode, { valuesByKey, year }]) => {
					const sumLevel = (alternatives: readonly string[][]) => {
						const codes = alternatives.find((candidates) => {
							return candidates.every((code) => {
								return valuesByKey.has(code);
							});
						});

						return (codes ?? []).reduce((total, code) => {
							return total + (valuesByKey.get(code) ?? 0);
						}, 0);
					};

					const statistics: EducationStatistics = {
						baccalaureate: sumLevel(LEVELS.baccalaureate),
						higherEducation: sumLevel(LEVELS.higherEducation),
						noDiploma: sumLevel(LEVELS.noDiploma),
						secondary: sumLevel(LEVELS.secondary),
						year,
					};

					return [cityCode, statistics] as const;
				});
			},
			source: "INSEE Melodi (diplômes)",
		});
	}
}
