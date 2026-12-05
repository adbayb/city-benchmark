export const toNumber = (value: unknown) => {
	if (typeof value === "number") {
		return Number.isFinite(value) ? value : undefined;
	}

	if (typeof value !== "string" || value.trim() === "") {
		return undefined;
	}

	const parsed = Number(value.replace(",", "."));

	return Number.isFinite(parsed) ? parsed : undefined;
};

export const toRecord = (value: unknown): Record<string, unknown> => {
	return typeof value === "object" && value !== null && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {};
};

export const toArray = (value: unknown): unknown[] => {
	return Array.isArray(value) ? value : [];
};

export const toText = (value: unknown) => {
	return typeof value === "string" && value !== "" ? value : undefined;
};

/**
 * Quotes a value for an ODSQL `where` clause (Opendatasoft Explore API v2.1).
 *
 * @param value - The raw value.
 * @returns The quoted value, stripped of quotes and backslashes.
 */
export const toOdsqlString = (value: string) => {
	return `"${value.replaceAll(/["\\]/gu, "")}"`;
};

export const toOdsqlList = (values: readonly string[]) => {
	return values
		.map((value) => {
			return toOdsqlString(value);
		})
		.join(",");
};
