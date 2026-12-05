/**
 * Urban planning rules in force: a local plan (PLU), an intercommunal one (PLUi), a communal map
 * (carte communale), an outdated land-use plan (POS), or the national rules (RNU) by default.
 */
export type PlanningDocument = {
	/** ISO date (`YYYY-MM-DD`) of the latest approval, when known. */
	readonly approvalDate: string | undefined;
	readonly kind: PlanningDocumentKind;
};

export type PlanningDocumentKind = "CC" | "PLU" | "PLUi" | "POS" | "RNU";
