import type { City, CityDirectoryPort } from "../../hexagon";
import type { GetJson } from "../http";
import { toArray, toNumber, toRecord, toText } from "../http";

type Territory = City["department"];

const COMMUNES_URL =
	"https://geo.api.gouv.fr/communes?fields=nom,code,codesPostaux,population,surface,departement,region,epci&format=json";

const HECTARES_PER_KM2 = 100;

type GeoApiGouvCityDirectoryOptions = {
	getJson: GetJson;
};

/** Communes from the API Découpage administratif (geo.api.gouv.fr), fetched once per build. */
export class GeoApiGouvCityDirectoryAdapter implements CityDirectoryPort {
	private cities: Promise<readonly City[]> | undefined;

	private readonly options: GeoApiGouvCityDirectoryOptions;

	public constructor(options: GeoApiGouvCityDirectoryOptions) {
		this.options = options;
	}

	public async findAll() {
		this.cities ??= this.fetchCities();

		return this.cities;
	}

	private async fetchCities() {
		const { getJson } = this.options;
		const communes = toArray(await getJson(COMMUNES_URL));

		return communes.flatMap((commune) => {
			const city = toCity(toRecord(commune));

			return city === undefined ? [] : [city];
		});
	}
}

const toCity = (commune: Record<string, unknown>): City | undefined => {
	const code = toText(commune.code);
	const name = toText(commune.nom);
	const population = toNumber(commune.population);
	const department = toTerritory(commune.departement);
	const surface = toNumber(commune.surface);

	if (
		code === undefined ||
		name === undefined ||
		population === undefined ||
		department === undefined
	) {
		return undefined;
	}

	return {
		name,
		areaKm2: surface === undefined ? undefined : surface / HECTARES_PER_KM2,
		code,
		department,
		intercommunality: toTerritory(commune.epci),
		population,
		postalCodes: toArray(commune.codesPostaux).filter((postalCode) => {
			return typeof postalCode === "string";
		}),
		region: toTerritory(commune.region),
	};
};

const toTerritory = (value: unknown): Territory | undefined => {
	const territory = toRecord(value);
	const code = toText(territory.code);
	const name = toText(territory.nom);

	return code === undefined || name === undefined ? undefined : { name, code };
};
