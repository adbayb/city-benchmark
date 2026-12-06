/* State rules are emitted in key order: `_active` must come after `_hover` to win the CSS cascade. */
// oxlint-disable perfectionist/sort-objects
import { Box } from "@adbayb/design-system";

/*
 * Form submit button with the design system primary button look: the design system `Button` is
 * hardcoded to `type="button"`, so it cannot submit a form without client-side JavaScript.
 */
export const SubmitButton = ({ children }: { children: string }) => {
	return (
		<Box
			as="button"
			alignItems="center"
			backgroundColor={{
				_hover: "backgroundAccentHover",
				_active: "backgroundAccentActive",
				base: "backgroundAccent",
			}}
			borderColor="borderPrimary"
			borderRadius="2xl"
			borderStyle="solid"
			borderWidth={2}
			boxShadow={{ _hover: "xs", _active: "none", base: "sm" }}
			color="neutralWhite"
			cursor="pointer"
			display="inline-flex"
			fontSize="sm"
			fontWeight="bold"
			height={40}
			justifyContent="center"
			lineHeight="normal"
			paddingHorizontal={5}
			transform={{
				_hover: "translate(1px, 1px)",
				_active: "translate(2px, 2px)",
				base: "none",
			}}
			transition="fast"
			transitionProperty={["background-color", "box-shadow", "color", "transform"]}
			type="submit"
		>
			{children}
		</Box>
	);
};
