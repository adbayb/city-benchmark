import { compareCitiesByName, summarizeCity } from "../domain/city";
import type { CityDirectoryPort } from "../ports/driven/city-directory-port";
import type { ListCitiesOutput, ListCitiesPort } from "../ports/driver/list-cities-port";

export class ListCities implements ListCitiesPort {
	private readonly cityDirectory: CityDirectoryPort;

	public constructor(cityDirectory: CityDirectoryPort) {
		this.cityDirectory = cityDirectory;
	}

	public async listCities(): Promise<ListCitiesOutput> {
		const cities = await this.cityDirectory.findAll();

		return cities
			.toSorted((left, right) => {
				return compareCitiesByName(left, right);
			})
			.map((city) => {
				return summarizeCity(city);
			});
	}
}
