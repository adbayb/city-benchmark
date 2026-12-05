import type { GetJson } from "../http";
import { toArray, toRecord, toText } from "../http";

const TABULAR_URL = "https://tabular-api.data.gouv.fr/api/resources";
const MAX_PAGES = 20;

/**
 * Query a CSV resource of data.gouv.fr through its tabular API, following pages.
 *
 * @param getJson - The tabular API HTTP client.
 * @param resourceId - The data.gouv.fr resource identifier.
 * @param filters - Column filters, e.g. `{ "CODGEO__in": "44109,78490" }`.
 * @returns The matching rows.
 */
export const fetchTabularRows = async (
	getJson: GetJson,
	resourceId: string,
	filters: Readonly<Record<string, string>>,
) => {
	const rows: Record<string, unknown>[] = [];

	let url: string | undefined =
		`${TABULAR_URL}/${resourceId}/data/?${new URLSearchParams(filters).toString()}`;

	for (let page = 0; url !== undefined && page < MAX_PAGES; page += 1) {
		const response = toRecord(await getJson(url));

		for (const item of toArray(response.data)) {
			rows.push(toRecord(item));
		}

		url = toText(toRecord(response.links).next);
	}

	return rows;
};

/**
 * Some column names embed a vintage (e.g. `CODGEO_2026`): resolve them by prefix.
 *
 * @param row - A row of the resource.
 * @param prefix - The stable start of the column name.
 * @returns The full column name, if any.
 */
export const findColumn = (row: Record<string, unknown>, prefix: string) => {
	return Object.keys(row).find((column) => {
		return column.startsWith(prefix);
	});
};
