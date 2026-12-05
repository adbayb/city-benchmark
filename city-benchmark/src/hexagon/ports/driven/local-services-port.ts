import type { LocalServices } from "../../domain/local-services";
import type { CityDataLookup } from "./city-data-lookup";

export type LocalServicesPort = CityDataLookup<LocalServices>;
