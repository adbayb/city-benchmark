import type { SchoolOffer } from "../../domain/school-offer";
import type { CityDataLookup } from "./city-data-lookup";

export type SchoolOfferPort = CityDataLookup<SchoolOffer>;
