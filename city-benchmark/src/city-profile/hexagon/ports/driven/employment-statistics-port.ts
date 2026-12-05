import type { EmploymentStatistics } from "../../domain/employment-statistics";
import type { CityDataLookup } from "./city-data-lookup";

export type EmploymentStatisticsPort = CityDataLookup<EmploymentStatistics>;
