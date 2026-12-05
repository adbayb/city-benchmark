import type { GetJson } from "../json-client";
import { toArray, toNumber, toRecord, toText } from "../response-parsing";

const MELODI_URL = "https://api.insee.fr/melodi/data/";
const MAX_PAGES = 50;

export type MelodiLatestValues = {
	valuesByKey: ReadonlyMap<string, number>;
	year: number;
};

export type MelodiQuery = {
	cityCodes: readonly string[];
	/** Dataset identifier, e.g. `DS_FILOSOFI_CC`. */
	dataset: string;
	/** Dimension values to keep; repeated values select several modalities. */
	filters: Readonly<Record<string, readonly string[]>>;
	/** Dimension whose modalities are returned as keys, e.g. `EDUC`. */
	keyDimension: string;
};

type Observation = {
	key: string;
	cityCode: string;
	dimensions: Record<string, unknown>;
	value: number;
	year: number;
};

// GEO looks like `2025-COM-44109`: the prefix is the geography vintage.
const CITY_GEO_PATTERN = /COM-(?<code>\w+)$/u;

/**
 * Query the INSEE Melodi API (no key required) and keep, per commune, the values of the latest
 * period. Unfiltered dimensions can yield several series: the most aggregated one (most `_T` total
 * modalities) wins.
 *
 * @param getJson - The INSEE Melodi HTTP client.
 * @param query - The dataset, communes, and dimension filters to query.
 * @returns Per commune code, the values of its latest period.
 */
export const fetchLatestMelodiValues = async (
	getJson: GetJson,
	query: MelodiQuery,
): Promise<[string, MelodiLatestValues][]> => {
	const observations = await fetchObservations(getJson, query);
	const latestYearByCity = new Map<string, number>();

	for (const { cityCode, year } of observations) {
		latestYearByCity.set(cityCode, Math.max(year, latestYearByCity.get(cityCode) ?? year));
	}

	const selected = new Map<string, Map<string, Observation>>();

	for (const observation of observations) {
		if (observation.year !== latestYearByCity.get(observation.cityCode)) {
			continue;
		}

		const byKey = selected.get(observation.cityCode) ?? new Map<string, Observation>();
		const current = byKey.get(observation.key);

		if (current === undefined || countTotals(observation) > countTotals(current)) {
			byKey.set(observation.key, observation);
		}

		selected.set(observation.cityCode, byKey);
	}

	return Array.from(selected, ([cityCode, byKey]) => {
		return [
			cityCode,
			{
				valuesByKey: new Map(
					Array.from(byKey, ([key, observation]) => {
						return [key, observation.value];
					}),
				),
				year: latestYearByCity.get(cityCode) ?? 0,
			},
		];
	});
};

const fetchObservations = async (getJson: GetJson, query: MelodiQuery) => {
	const parameters = new URLSearchParams();

	for (const cityCode of query.cityCodes) {
		parameters.append("GEO", `COM-${cityCode}`);
	}

	for (const [dimension, values] of Object.entries(query.filters)) {
		for (const value of values) {
			parameters.append(dimension, value);
		}
	}

	const observations: Observation[] = [];
	let url: string | undefined = `${MELODI_URL}${query.dataset}?${parameters.toString()}`;

	for (let page = 0; url !== undefined && page < MAX_PAGES; page += 1) {
		const response = toRecord(await getJson(url));

		for (const item of toArray(response.observations)) {
			const observation = toObservation(toRecord(item), query.keyDimension);

			if (observation !== undefined) {
				observations.push(observation);
			}
		}

		const paging = toRecord(response.paging);
		const next = toText(paging.next);

		url =
			next === undefined || paging.isLast === true
				? undefined
				: new URL(next, MELODI_URL).toString();
	}

	return observations;
};

const toObservation = (
	item: Record<string, unknown>,
	keyDimension: string,
): Observation | undefined => {
	const dimensions = toRecord(item.dimensions);
	const cityCode = CITY_GEO_PATTERN.exec(toText(dimensions.GEO) ?? "")?.groups?.code;
	const year = toNumber(toText(dimensions.TIME_PERIOD)?.slice(0, 4));
	const key = toText(dimensions[keyDimension]);
	// Small communes may hide values behind statistical secrecy (null).
	const value = toNumber(toRecord(toRecord(item.measures).OBS_VALUE_NIVEAU).value);

	if (cityCode === undefined || year === undefined || key === undefined || value === undefined) {
		return undefined;
	}

	return { key, cityCode, dimensions, value, year };
};

const countTotals = (observation: Observation) => {
	return Object.values(observation.dimensions).filter((value) => {
		return value === "_T";
	}).length;
};
