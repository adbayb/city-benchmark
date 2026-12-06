import type { LandSales } from "../../domain/land-sales";
import type { CityDataLookup } from "./city-data-lookup";

export type LandSalesPort = CityDataLookup<LandSales>;
