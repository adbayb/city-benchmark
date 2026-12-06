import type { Transport } from "../../domain/transport";
import type { CityDataLookup } from "./city-data-lookup";

export type TransportPort = CityDataLookup<Transport>;
