import type { DevelopmentTax } from "../../domain/development-tax";
import type { CityDataLookup } from "./city-data-lookup";

export type DevelopmentTaxPort = CityDataLookup<DevelopmentTax>;
