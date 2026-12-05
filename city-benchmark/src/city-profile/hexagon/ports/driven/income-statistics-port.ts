import type { IncomeStatistics } from "../../domain/income-statistics";
import type { CityDataLookup } from "./city-data-lookup";

export type IncomeStatisticsPort = CityDataLookup<IncomeStatistics>;
