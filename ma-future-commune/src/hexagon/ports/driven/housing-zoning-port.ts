import type { HousingZone } from "../../domain/housing-zoning";
import type { CityDataLookup } from "./city-data-lookup";

export type HousingZoningPort = CityDataLookup<HousingZone>;
