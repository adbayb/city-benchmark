export type Transport = {
	readonly lines: readonly TransportLine[];
	/** Undefined when the planned-station source or its geographic lookup failed. */
	readonly planned: readonly PlannedTransport[] | undefined;
	readonly source: "ile-de-france-mobilites" | "sncf";
};

type PlannedTransport = {
	readonly name: string;
	readonly station: string;
	readonly status: string;
};

type TransportLine = {
	readonly name: string;
	readonly mode: string;
	readonly stations: readonly string[];
};
