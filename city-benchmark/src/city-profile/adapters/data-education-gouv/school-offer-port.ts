import type { SchoolOffer, SchoolOfferPort } from "../../hexagon";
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
	"https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-annuaire-education/records";

const FIELD_BY_TYPE: Record<string, keyof SchoolOffer> = {
	Collège: "middleSchools",
	Ecole: "primarySchools",
	Lycée: "highSchools",
};

/** Three school types per commune: 30 communes stay below the 100 grouped rows API limit. */
const BATCH_SIZE = 30;

/** Annuaire de l'éducation (Ministère de l'Éducation nationale): open schools per commune. */
export class DataEducationGouvSchoolOffer implements SchoolOfferPort {
	private readonly getJson: GetJson;

	public constructor(getJson: GetJson) {
		this.getJson = getJson;
	}

	public async findByCityCodes(cityCodes: readonly string[]) {
		const { getJson } = this;

		return lookupInBatches({
			batchSize: BATCH_SIZE,
			cityCodes,
			async fetchBatch(batch) {
				const types = toOdsqlList(Object.keys(FIELD_BY_TYPE));
				const where = `code_commune IN (${toOdsqlList(batch)}) AND type_etablissement IN (${types}) AND etat=${toOdsqlString("OUVERT")}`;

				const response = toRecord(
					await getJson(
						`${RECORDS_URL}?${new URLSearchParams({
							group_by: "code_commune,type_etablissement",
							limit: "100",
							select: "code_commune,type_etablissement,count(*) as total",
							where,
						}).toString()}`,
					),
				);

				const offers = new Map<string, SchoolOffer>();

				for (const result of toArray(response.results)) {
					const record = toRecord(result);
					const cityCode = toText(record.code_commune);
					const field = FIELD_BY_TYPE[toText(record.type_etablissement) ?? ""];

					if (cityCode !== undefined && field !== undefined) {
						offers.set(cityCode, {
							...(offers.get(cityCode) ?? {
								highSchools: 0,
								middleSchools: 0,
								primarySchools: 0,
							}),
							[field]: toNumber(record.total) ?? 0,
						});
					}
				}

				return offers;
			},
			source: "data.education.gouv.fr",
		});
	}
}
