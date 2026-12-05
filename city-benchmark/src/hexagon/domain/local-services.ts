export type FacilityKind =
	| "bakery"
	| "childcare"
	| "dentist"
	| "generalPractitioner"
	| "hospital"
	| "pharmacy"
	| "postOffice"
	| "supermarket"
	| "swimmingPool"
	| "trainStation";

/** Facilities of the everyday life of a household, from the permanent facilities database (BPE). */
export type LocalServices = {
	readonly facilityCounts: Readonly<Record<FacilityKind, number>>;
	readonly year: number;
};
