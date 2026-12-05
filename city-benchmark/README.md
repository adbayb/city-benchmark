<br>
<div align="center">
    <img src="https://raw.githubusercontent.com/adbayb/city-benchmark/main/city-benchmark/public/favicon.svg" alt="Logo Ma future commune" width="96" height="96">
    <h1>Ma future commune</h1>
    <strong>Un site statique pour comparer les communes françaises avant d'y faire construire sa maison</strong>
</div>
<br>
<br>

## ✨ Fonctionnalités

Choisissez une commune pour afficher sa fiche :

- **Fiscalité locale** : taux global de taxe foncière (bâti, avec la part de la commune, de l’intercommunalité et des autres collectivités, et non bâti), taxe d'enlèvement des ordures ménagères, taxe d'habitation sur les résidences secondaires, et estimation de la taxe foncière d'une maison.
- **Construire** : prix médian au m² et surface médiane des terrains à bâtir vendus sur trois ans, taux et estimation de la taxe d'aménagement, document d'urbanisme en vigueur (PLU, PLUi, carte communale ou RNU), zone ABC du prêt à taux zéro.
- **Marché immobilier** : prix médians au m² des maisons et appartements, nombre de ventes.
- **Population et logement** : évolution de la population, part de maisons, de propriétaires occupants, de logements vacants, de résidences secondaires et de locations dans le parc social.
- **Revenus et emploi** : niveau de vie médian, taux de pauvreté, taux de chômage.
- **Niveau d'éducation** : répartition de la population par diplôme le plus élevé.
- **Écoles** : nombre d'écoles, de collèges et de lycées ouverts.
- **Services et connectivité** : médecins, pharmacies, crèches, commerces, gares, police et gendarmerie, et part des locaux raccordables à la fibre.
- **Transports** : lignes et stations en service ou en projet en Île-de-France ; ailleurs, trains SNCF programmés dans les horaires publiés. Les autres opérateurs, métros, tramways et projets hors Île-de-France ne sont pas couverts.
- **Sécurité** : crimes et délits enregistrés, en nombre et en taux, dont les cambriolages pour 1 000 logements.
- **Risques** : risques recensés, zone sismique, potentiel radon, retrait-gonflement des argiles et détail des reconnaissances de catastrophe naturelle.
- **Score comparatif** : indice pondéré, expliqué sur une page dédiée, calculé lorsque les données et le nombre de communes comparables sont suffisants.

Le site couvre les communes d'au moins 20 000 habitants et toutes les communes d'Île-de-France.

Le site est généré à la construction (Astro) : chaque commune a sa page HTML, sans JavaScript côté client hormis deux petits scripts d'amélioration progressive pour la recherche. Sans JavaScript, la recherche renvoie vers la liste des communes.

<br>

## 🚀 Utilisation

0️⃣ Installer les dépendances (Node et pnpm indiqués par `devEngines` dans `package.json`) :

```bash
pnpm install
```

1️⃣ Construire le site avec les données de démonstration (hors ligne, rapide) :

```bash
CITY_DATA_SOURCE=fake pnpm build
```

2️⃣ Construire le site avec les données publiques (plusieurs dizaines de minutes, limité par le débit des API) :

```bash
CITY_MIN_POPULATION=20000 pnpm build
```

3️⃣ Prévisualiser le site généré dans `city-benchmark/dist` :

```bash
pnpm start
```

| Variable                | Valeurs                              | Défaut  | Rôle                                                                                                    |
| ----------------------- | ------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------- |
| `CITY_DATA_SOURCE`      | `real` \| `fake`                     | `real`  | Source des données : API publiques ou échantillon local.                                                |
| `CITY_MIN_POPULATION`   | entier                               | `20000` | Population minimale d'une commune pour avoir une fiche.                                                 |
| `CITY_INCLUDED_REGIONS` | codes INSEE séparés par des virgules | `11`    | Régions dont toutes les communes ont une fiche, quelle que soit leur population (`11` : Île-de-France). |

### Publication sur GitHub Pages

Le job `deploy` du workflow `.github/workflows/continuous-delivery.yml` construit le site avec les données publiques et le déploie à chaque push sur `main`, chaque mois (actualisation des données) ou à la demande. Activez GitHub Pages dans les paramètres du dépôt avec la source **GitHub Actions**. Le site est servi sous `https://adbayb.github.io/city-benchmark/` (voir `base` dans `astro.config.ts`).

<br>

## 🏗️ Architecture

Le code suit une architecture hexagonale :

```
src/
├── hexagon/            # Cœur métier, sans entrée/sortie
│   ├── domain/         # Types et règles (taxe foncière, taxe d'aménagement, médianes des terrains…)
│   ├── ports/driver/   # Cas d'usage exposés et leurs DTO
│   ├── ports/driven/   # Contrats des sources de données
│   └── use-cases/      # ListCities, GetCityProfiles
├── adapters/           # Un dossier par API publique, `http/` pour le client partagé, `fake/` pour les échantillons,
│                       # `react/` pour les vues, `astro/` pour la mise en page et les pages
└── startup/astro.ts    # Racine de composition : choisit les adaptateurs selon l'environnement
```

Les adaptateurs ne dépendent du cœur qu'à travers `hexagon/index.ts`. Les pages Astro, simples adaptateurs pilotes, sont déclarées dans `astro.config.ts` (`ROUTES`) plutôt que dans `src/pages/`. Une source indisponible n'interrompt pas la construction : la section concernée affiche « Donnée indisponible ».

<br>

## 📚 Sources des données

| Donnée                                       | Source                                                                                                                                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Communes, population, superficie             | [API Découpage administratif](https://geo.api.gouv.fr/decoupage-administratif)                                                                                                                   |
| Taux d'imposition locale                     | [DGFiP, fiscalité locale des particuliers (REI)](https://data.economie.gouv.fr/explore/dataset/fiscalite-locale-des-particuliers/)                                                               |
| Revenus, diplômes, chômage                   | [INSEE, API Melodi](https://portail-api.insee.fr/) (Filosofi, recensement de la population)                                                                                                      |
| Prix immobiliers                             | [Cerema, API DV3F](https://apidf-preprod.cerema.fr/) (issue des DVF)                                                                                                                             |
| Risques, sismicité, radon, catastrophes      | [Géorisques](https://www.georisques.gouv.fr/doc-api)                                                                                                                                             |
| Établissements scolaires                     | [Annuaire de l'éducation](https://data.education.gouv.fr/explore/dataset/fr-en-annuaire-education/)                                                                                              |
| Ventes de terrains à bâtir                   | [DVF géolocalisées (Etalab)](https://files.data.gouv.fr/geo-dvf/)                                                                                                                                |
| Taxe d'aménagement                           | [DGFiP, délibérations de taxe d'aménagement](https://data.economie.gouv.fr/explore/dataset/delta_deliberation_tam_17_01_23/)                                                                     |
| Documents d'urbanisme                        | [Géoportail de l'urbanisme](https://www.geoportail-urbanisme.gouv.fr/)                                                                                                                           |
| Zonage ABC                                   | [Ministère du Logement](https://www.data.gouv.fr/fr/datasets/liste-des-communes-selon-le-zonage-abc/)                                                                                            |
| Fibre optique                                | [Arcep, Ma connexion internet](https://data.arcep.fr/fixe/maconnexioninternet/)                                                                                                                  |
| Équipements, population historique, logement | [INSEE, API Melodi](https://portail-api.insee.fr/) (BPE, recensement de la population)                                                                                                           |
| Délinquance enregistrée                      | [SSMSI](https://www.data.gouv.fr/fr/datasets/bases-statistiques-communale-departementale-et-regionale-de-la-delinquance-enregistree-par-la-police-et-la-gendarmerie-nationales/)                 |
| Lignes et stations en Île-de-France          | [Île-de-France Mobilités : arrêts](https://data.iledefrance-mobilites.fr/explore/dataset/arrets-lignes/) et [projets](https://data.iledefrance-mobilites.fr/explore/dataset/projets_arrets_idf/) |
| Trains SNCF                                  | [Horaires théoriques SNCF](https://www.data.gouv.fr/datasets/horaires-sncf/) et [gares de voyageurs](https://www.data.gouv.fr/datasets/gares-de-voyageurs-1/)                                    |

Ces données sont publiées sous [Licence Ouverte Etalab 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Les montants affichés sont indicatifs.

<br>

## ✍️ Contribution

Les contributions sont les bienvenues : voir le [guide de contribution](https://github.com/adbayb/city-benchmark/blob/main/CONTRIBUTING.md).

<br>

## 📖 Licence

[MIT](https://github.com/adbayb/city-benchmark/blob/main/LICENSE "Licence MIT")

<br>
