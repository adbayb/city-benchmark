import type { RealEstatePrices } from "../../domain/real-estate-prices";
import type { CityDataLookup } from "./city-data-lookup";

export type RealEstatePricesPort = CityDataLookup<RealEstatePrices>;
