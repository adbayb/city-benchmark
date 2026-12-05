/** Fetches a URL and resolves with its parsed JSON body; rejects once retries are exhausted. */
export type GetJson = (url: string) => Promise<unknown>;

export type JsonClientOptions = {
	/** Maximum number of requests in flight. */
	concurrency?: number;
	fetcher?: typeof fetch;
	/** Minimum delay between two request starts, to stay below the API rate limit. */
	minIntervalMs?: number;
	retries?: number;
	timeoutMs?: number;
};

export class HttpError extends Error {
	public readonly status: number;

	public readonly url: string;

	public constructor(url: string, status: number) {
		super(`HTTP ${status} on ${url}`);
		this.status = status;
		this.url = url;
		this.name = "HttpError";
	}
}

const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

const sleep = async (durationMs: number) => {
	return new Promise((resolve) => {
		setTimeout(resolve, durationMs);
	});
};

/**
 * One client per API host: its queue enforces that host's concurrency and rate limits.
 *
 * @param options - The queue, retry, and transport settings.
 * @returns A function fetching a URL as JSON.
 */
export const createJsonClient = (options: JsonClientOptions = {}): GetJson => {
	const {
		concurrency = 4,
		fetcher = fetch,
		minIntervalMs = 0,
		retries = 3,
		timeoutMs = 30_000,
	} = options;

	const waitingQueue: (() => void)[] = [];
	let activeCount = 0;
	let nextStartAt = 0;

	const acquire = async () => {
		if (activeCount < concurrency) {
			activeCount += 1;
		} else {
			// The released slot is handed over as is, so `activeCount` stays unchanged.
			await new Promise<void>((resolve) => {
				waitingQueue.push(resolve);
			});
		}

		const now = Date.now();
		const startAt = Math.max(now, nextStartAt);

		nextStartAt = startAt + minIntervalMs;
		await sleep(startAt - now);
	};

	const release = () => {
		const next = waitingQueue.shift();

		if (next === undefined) {
			activeCount -= 1;

			return;
		}

		// Hands the slot over to the next request: the active count stays the same.
		next();
	};

	const fetchJson = async (url: string, attempt: number): Promise<unknown> => {
		let response: Response;

		try {
			response = await fetcher(url, {
				headers: { Accept: "application/json" },
				signal: AbortSignal.timeout(timeoutMs),
			});
		} catch (error) {
			if (attempt >= retries) {
				throw error;
			}

			await sleep(2 ** attempt * 1000);

			return fetchJson(url, attempt + 1);
		}

		if (response.ok) {
			return response.json();
		}

		if (!RETRYABLE_STATUSES.has(response.status) || attempt >= retries) {
			throw new HttpError(url, response.status);
		}

		const retryAfterSeconds = Number(response.headers.get("retry-after"));

		await sleep(
			Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
				? retryAfterSeconds * 1000
				: 2 ** attempt * 1000,
		);

		return fetchJson(url, attempt + 1);
	};

	return async (url) => {
		await acquire();

		try {
			return await fetchJson(url, 0);
		} finally {
			release();
		}
	};
};
