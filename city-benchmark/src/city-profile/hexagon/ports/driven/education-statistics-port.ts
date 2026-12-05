import type { EducationStatistics } from "../../domain/education-statistics";
import type { CityDataLookup } from "./city-data-lookup";

export type EducationStatisticsPort = CityDataLookup<EducationStatistics>;
