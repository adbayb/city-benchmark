import type { PlanningDocument } from "../../domain/planning-document";
import type { CityDataLookup } from "./city-data-lookup";

export type PlanningDocumentPort = CityDataLookup<PlanningDocument>;
