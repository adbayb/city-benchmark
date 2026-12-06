import type { PopulationHistory } from "../../domain/population-history";
import type { CityDataLookup } from "./city-data-lookup";

export type PopulationHistoryPort = CityDataLookup<PopulationHistory>;
