import type { LocalServices, LocalServicesPort } from "../../hexagon";
import type { GetJson } from "../http";
import { lookupInBatches } from "../http";
import { fetchLatestMelodiValues } from "./melodi";

type FacilityKind = keyof LocalServices["facilityCounts"];

/** Facility types of the BPE nomenclature counted for each kind. */
const FACILITY_TYPES: Readonly<Record<FacilityKind, readonly string[]>> = {
	bakery: ["B207"],
	childcare: ["D502"],
	dentist: ["D277"],
	gendarmerie: ["A104"],
	generalPractitioner: ["D265"],
	hospital: ["D101"],
	pharmacy: ["D307"],
	police: ["A140"],
	postOffice: ["A206"],
	supermarket: ["B104", "B105"],
	swimmingPool: ["F101"],
	trainStation: ["E107", "E108", "E109"],
};

// Every commune listed in the BPE has a total: it tells a missing facility from missing data.
const ALL_FACILITIES = "_T";

/** Base permanente des équipements (INSEE): facility counts per commune. */
export class InseeMelodiLocalServicesAdapter implements LocalServicesPort {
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
					dataset: "DS_BPE",
					filters: {
						FACILITY_TYPE: [ALL_FACILITIES, ...Object.values(FACILITY_TYPES).flat()],
					},
					keyDimension: "FACILITY_TYPE",
				});

				return latestValues.map(([cityCode, { valuesByKey, year }]) => {
					const countFacilities = (types: readonly string[]) => {
						return types.reduce((sum, type) => {
							return sum + (valuesByKey.get(type) ?? 0);
						}, 0);
					};

					const services: LocalServices = {
						facilityCounts: Object.fromEntries(
							Object.entries(FACILITY_TYPES).map(([kind, types]) => {
								return [kind, countFacilities(types)];
							}),
						) as Record<FacilityKind, number>,
						year,
					};

					return [cityCode, services] as const;
				});
			},
			source: "INSEE Melodi (BPE)",
		});
	}
}
