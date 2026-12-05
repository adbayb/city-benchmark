import type { City } from "../domain/city";
import { getCitySlug } from "../domain/city";
import type { CitySummaryOutput } from "../ports/driver/list-cities-port";

export const toCitySummaryOutput = (city: City): CitySummaryOutput => {
	return {
		name: city.name,
		code: city.code,
		department: city.department,
		population: city.population,
		postalCodes: city.postalCodes,
		slug: getCitySlug(city),
	};
};
