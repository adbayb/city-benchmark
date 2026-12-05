export type PlannedTransport = {
	readonly name: string;
	readonly station: string;
	readonly status: string;
};

export type Transport = {
	readonly lines: readonly TransportLine[];
	/** Undefined when the planned-station source or its geographic lookup failed. */
	readonly planned: readonly PlannedTransport[] | undefined;
	readonly source: "ile-de-france-mobilites" | "sncf";
};

export type TransportLine = {
	readonly name: string;
	readonly mode: string;
	readonly stations: readonly string[];
};
