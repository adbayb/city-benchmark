export type ClayShrinkSwellExposure = "high" | "low" | "medium" | "none";

export type NaturalDisasterEvent = {
	readonly date: string;
	readonly hazard: string;
};

export type NaturalRisks = {
	/** Exposure of the commune to clay shrinkage and swelling (retrait-gonflement des argiles). */
	readonly clayShrinkSwellExposure: ClayShrinkSwellExposure | undefined;
	/** Labels of the natural and technological hazards the commune is exposed to. */
	readonly hazards: readonly string[];
	/** Number of natural disaster orders (arrêtés CatNat) published for the commune. */
	readonly naturalDisasterCount: number | undefined;
	/** Recorded events associated with the CatNat orders, when the complete list is available. */
	readonly naturalDisasterEvents: readonly NaturalDisasterEvent[] | undefined;
	/** Radon potential class, from 1 (low) to 3 (significant). */
	readonly radonPotential: number | undefined;
	/** Regulatory seismic zone, from 1 (very low) to 5 (strong). */
	readonly seismicZone: number | undefined;
};
