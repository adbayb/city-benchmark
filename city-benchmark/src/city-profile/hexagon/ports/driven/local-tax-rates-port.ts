import type { LocalTaxRates } from "../../domain/local-tax-rates";
import type { CityDataLookup } from "./city-data-lookup";

export type LocalTaxRatesPort = CityDataLookup<LocalTaxRates>;
