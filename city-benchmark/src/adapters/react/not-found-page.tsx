import { Link, Stack, Typography } from "@adbayb/design-system";
import { toHref } from "./format";
import { PageLayout } from "./page-layout";

type NotFoundPageProps = {
	baseUrl: string;
	isDemoData: boolean;
};

export const NotFoundPage = ({ baseUrl, isDemoData }: NotFoundPageProps) => {
	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
		>
			<Stack
				alignItems="stretch"
				gap={4}
			>
				<Typography variant="title">Page introuvable</Typography>
				<Typography variant="body">
					Cette commune n’est peut-être pas couverte : seules les communes les plus
					peuplées disposent d’une fiche.
				</Typography>
				<Link
					hasTrailingIcon
					href={toHref(baseUrl, "villes/")}
					icon="arrowRight"
				>
					Voir toutes les communes
				</Link>
			</Stack>
		</PageLayout>
	);
};
