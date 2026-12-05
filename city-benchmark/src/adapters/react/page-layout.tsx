import { Box, Link, Stack, Typography } from "@adbayb/design-system";
import type { ReactNode } from "react";
import { toHref } from "./format";

type PageLayoutProps = {
	children: ReactNode;
	baseUrl: string;
	isDemoData: boolean;
};

export const PageLayout = ({ children, baseUrl, isDemoData }: PageLayoutProps) => {
	return (
		<Box
			marginHorizontal="auto"
			maxWidth={1080}
			paddingHorizontal={5}
			paddingVertical={8}
		>
			<Stack
				alignItems="stretch"
				gap={10}
			>
				<Box
					as="header"
					alignItems="center"
					display="flex"
					flexWrap="wrap"
					gap={4}
					justifyContent="space-between"
				>
					<Link
						hasTrailingIcon={false}
						href={toHref(baseUrl)}
						icon="grid"
					>
						Ma future commune
					</Link>
					<Link
						hasTrailingIcon={false}
						href={toHref(baseUrl, "villes/")}
						icon="list"
					>
						Toutes les communes
					</Link>
				</Box>
				{isDemoData && (
					<Box
						as="p"
						backgroundColor="backgroundWarningSoft"
						borderColor="borderWarningSoft"
						borderRadius="2xl"
						borderStyle="solid"
						borderWidth={2}
						color="foregroundWarning"
						fontSize="sm"
						fontWeight="bold"
						paddingHorizontal={4}
						paddingVertical={3}
					>
						Données de démonstration : ce site a été généré hors ligne et n’affiche pas
						les chiffres officiels.
					</Box>
				)}
				<Box as="main">{children}</Box>
				<Box
					as="footer"
					borderColor="borderSecondary"
					borderStyle="solid"
					borderTopWidth={1}
					paddingTop={6}
				>
					<Typography variant="caption">
						Données publiques issues de l’INSEE, de la DGFiP, du Cerema, de Géorisques
						et du ministère de l’Éducation nationale, sous Licence Ouverte Etalab 2.0.
						Les montants affichés sont indicatifs et ne remplacent pas un avis
						d’imposition ni une étude de sol.
					</Typography>
				</Box>
			</Stack>
		</Box>
	);
};
