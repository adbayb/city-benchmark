import type { GetCityProfilesPort } from "../../hexagon";
import type { CitySnapshot } from "./city-snapshot";

type CityProfileOutput = Awaited<ReturnType<GetCityProfilesPort["getCityProfiles"]>>[number];

const MIN_COMMUNES = 30_000;
const MIN_RETAINED_SHARE = 0.5;

const SECTIONS = [
	"broadband",
	"crime",
	"developmentTax",
	"education",
	"employment",
	"housing",
	"housingZone",
	"income",
	"landPrices",
	"localServices",
	"localTaxes",
	"naturalRisks",
	"planningDocument",
	"populationTrend",
	"realEstate",
	"schools",
	"transport",
] as const satisfies readonly (keyof CityProfileOutput)[];

/**
 * Reject incomplete national exports, including large source regressions.
 *
 * @param snapshot - New export.
 * @param previous - Last successful export, when available.
 */
export const validateNationalSnapshot = (snapshot: CitySnapshot, previous?: CitySnapshot) => {
	if (snapshot.profiles.length < MIN_COMMUNES) {
		throw new Error(`National snapshot has fewer than ${MIN_COMMUNES} communes`);
	}

	if (
		previous !== undefined &&
		snapshot.profiles.length < previous.profiles.length * MIN_RETAINED_SHARE
	) {
		throw new Error("National snapshot lost more than half of its communes");
	}

	for (const section of SECTIONS) {
		const count = snapshot.profiles.filter((profile) => {
			return profile[section] !== undefined;
		}).length;

		const previousCount =
			previous?.profiles.filter((profile) => {
				return profile[section] !== undefined;
			}).length ?? 0;

		if (count === 0 || count < previousCount * MIN_RETAINED_SHARE) {
			throw new Error(`National snapshot has insufficient ${section} coverage`);
		}
	}
};
