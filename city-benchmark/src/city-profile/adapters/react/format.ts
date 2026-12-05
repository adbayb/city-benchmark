const integerFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

const euroFormat = new Intl.NumberFormat("fr-FR", {
	currency: "EUR",
	maximumFractionDigits: 0,
	style: "currency",
});

export const formatInteger = (value: number) => {
	return integerFormat.format(value);
};

export const formatEuros = (value: number) => {
	return euroFormat.format(value);
};

export const formatPercent = (value: number) => {
	return `${decimalFormat.format(value)} %`;
};

export const formatArea = (value: number) => {
	return `${decimalFormat.format(value)} km²`;
};

const OPTIONAL_TRAILING_SLASH = /\/?$/u;
const LEADING_SLASH = /^\//u;

/**
 * Joins the site base URL (e.g. `/city-benchmark/`) with a relative path.
 *
 * @param baseUrl - The site base URL, with or without trailing slash.
 * @param path - The path relative to the site root.
 * @returns The absolute path.
 */
export const toHref = (baseUrl: string, path = "") => {
	return `${baseUrl.replace(OPTIONAL_TRAILING_SLASH, "/")}${path.replace(LEADING_SLASH, "")}`;
};

export const getCityHref = (baseUrl: string, slug: string) => {
	return toHref(baseUrl, `ville/${slug}/`);
};

export const getDepartmentAnchor = (departmentCode: string) => {
	return `departement-${departmentCode.toLowerCase()}`;
};
