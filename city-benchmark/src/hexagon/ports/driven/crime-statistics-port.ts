import type { CrimeStatistics } from "../../domain/crime-statistics";
import type { CityDataLookup } from "./city-data-lookup";

export type CrimeStatisticsPort = CityDataLookup<CrimeStatistics>;
