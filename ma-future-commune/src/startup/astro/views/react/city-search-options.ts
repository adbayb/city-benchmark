type CityOption = { label: string; value: string };

const MAX_SUGGESTIONS = 30;

/**
 * Limit rendered suggestions while keeping the selected option available to the combobox.
 *
 * @param options - Complete directory.
 * @param query - Search text.
 * @param selected - Selected option value.
 * @returns Visible options.
 */
export const getCitySearchOptions = (
	options: readonly CityOption[],
	query: string,
	selected: string,
): CityOption[] => {
	const search = query.trim().toLowerCase();
	const matches: CityOption[] = [];
	let selectedOption: CityOption | undefined;

	for (const option of options) {
		if (option.value === selected) {
			selectedOption = option;
		}

		if (matches.length < MAX_SUGGESTIONS && option.label.toLowerCase().includes(search)) {
			matches.push(option);
		}
	}

	if (
		selectedOption !== undefined &&
		!matches.some((option) => {
			return option.value === selected;
		})
	) {
		return [selectedOption, ...matches.slice(0, MAX_SUGGESTIONS - 1)];
	}

	return matches;
};
