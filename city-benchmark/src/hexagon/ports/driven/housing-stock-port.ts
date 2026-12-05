import type { HousingStock } from "../../domain/housing-stock";
import type { CityDataLookup } from "./city-data-lookup";

export type HousingStockPort = CityDataLookup<HousingStock>;
