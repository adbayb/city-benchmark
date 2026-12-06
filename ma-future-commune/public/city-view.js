const restoreCityPage = async () => {
	if (!("DecompressionStream" in globalThis)) {
		return;
	}

	try {
		const response = await fetch(new URL("page.html.gz", document.baseURI));

		if (!response.ok) {
			throw new Error(`City page download failed: ${response.status}`);
		}

		const bytes = new Uint8Array(await response.arrayBuffer());
		const isGzip = bytes[0] === 31 && bytes[1] === 139;

		const content = isGzip
			? new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")))
			: new Response(bytes);

		const html = await content.text();
		const restored = new DOMParser().parseFromString(html, "text/html");

		document.documentElement.replaceWith(document.importNode(restored.documentElement, true));
	} catch (error) {
		console.error("Impossible de charger la présentation complète de la commune.", error);
	}
};

// oxlint-disable-next-line unicorn/prefer-top-level-await -- This is a deferred classic browser script.
void restoreCityPage();
