import { readFile } from "node:fs/promises";
import { createRealAdapters } from "../create-adapters";
import { parseCitySnapshot } from "./city-snapshot";
import { validateNationalSnapshot } from "./national-snapshot";
import { createCitySnapshot, writeCitySnapshot } from "./snapshot-ingestion";

const [output, previousPath] = process.argv.slice(2);

if (output === undefined || output.trim() === "") {
	throw new Error("Usage: pnpm ingest <snapshot-file> [previous-snapshot-file]");
}

const previous =
	previousPath === undefined
		? undefined
		: // oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
			parseCitySnapshot(await readFile(previousPath, "utf8"));

// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
const snapshot = await createCitySnapshot(createRealAdapters(), () => {
	return new Date();
});

validateNationalSnapshot(snapshot, previous);
// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
await writeCitySnapshot(output, snapshot);
console.log(`Snapshot exported: ${snapshot.profiles.length} communes at ${snapshot.exportedAt}`);
