import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { Field, GlobalConfig } from 'payload'

import { DONATION_TIERS } from '../../lib/donation-tiers.ts'
import {
  OBJECTIFS_DEFAUT,
  RECIT_TITRES_DEFAUT,
  SOUSCRIPTION_TITRE_DEFAUT,
} from '../../lib/site-defaults.ts'
import { isAdminOrEditor } from '../access.ts'
import { revalidateSouscriptionAfterChange } from '../hooks/revalidate.ts'

/**
 * Page Souscription éditable — refonte sobre (maquette client, 2026-08-21) :
 * en plus du bloc `contreparties` (inchangé, cf. plus bas), le récit devient
 * éditable — titre de l'ask, quatre sections narratives NOMMÉES ET FIXES
 * (`danger`/`guerre`/`maisons`/`appel` — couleurs et ordre figés par le
 * design, donc pas un `array`), les trois descriptions ET titres courts des
 * paliers de jauge (2026-08-30), et la section « Ils et elles nous
 * soutiennent » (`soutiens`, lot D3). Séparation stricte présentation /
 * mécanique de paiement partout : les contreparties référencent un palier de
 * `DONATION_TIERS` (`src/lib/donation-tiers.ts`) par un select dont les
 * options sont dérivées de la table importée, et les objectifs de jauge ne
 * portent JAMAIS le MONTANT du palier (dérivé de `CAMPAIGN_2026_PALIERS`,
 * `src/lib/donation-tiers.ts`, qui pilote la jauge) — seuls son titre court
 * et sa description l'accompagnent, tous deux éditables. Chaque champ vide
 * retombe sur le texte actuel codé en dur (`src/lib/site-content-core.ts`)
 * — iso-rendu strict à global vide.
 *
 * Onglets sans `name` (même pattern que `PageAPropos`/`PagesLegales`) : les
 * champs qu'ils contiennent écrivent directement sur le document, chemin de
 * données inchangé pour `contreparties` (juste déplacé dans l'onglet
 * « Contreparties », même `name` qu'avant).
 */

const CONTREPARTIE_OPTIONS = DONATION_TIERS.map((tier) => ({
  label: `${tier.amount.toLocaleString("fr-FR")} € — ${tier.title}`,
  value: tier.id,
}))

/**
 * Une section du récit : titre, 2e ligne italique optionnelle, corps riche.
 * Fabrique plutôt que 4 littéraux recopiés — seul `name`/`label` varient.
 */
function champsRecit(
  name: 'danger' | 'guerre' | 'maisons' | 'appel',
  label: string,
): Field {
  return {
    name,
    type: 'group',
    label,
    fields: [
      {
        name: 'titre',
        type: 'text',
        label: 'Titre',
        admin: { placeholder: RECIT_TITRES_DEFAUT[name].titre, description: 'Vide = titre actuel.' },
      },
      {
        name: 'titreItalique',
        type: 'text',
        label: 'Titre — 2ᵉ ligne (italique)',
        admin: {
          placeholder: RECIT_TITRES_DEFAUT[name].titreItalique ?? undefined,
          description:
            'Optionnel, affichée en italique sous le titre. Vide = pas de 2ᵉ ligne (ou la 2ᵉ ligne actuelle).',
        },
      },
      {
        name: 'corps',
        type: 'richText',
        label: 'Texte',
        editor: lexicalEditor({ admin: { placeholder: 'Texte actuel de cette section affiché sur la page tant que ce champ est vide — écrivez ici pour le remplacer.' } }),
        admin: {
          description:
            'Vide = texte actuel. Le gras est repris sur le site ; le souligné n’a aucun effet visuel.',
        },
      },
    ],
  }
}

export const PageSouscription: GlobalConfig = {
  slug: 'page-souscription',
  label: 'Page Souscription',
  typescript: {
    interface: 'PageSouscription',
  },
  admin: {
    // Page publique retirée le 2026-12-21 : éditer ce global n'aurait plus
    // aucun effet visible. Masqué du menu, données et schéma conservés.
    hidden: true,
    group: 'Vie du site',
    description:
      'Titre, récit et contreparties de la page /souscription. Un champ vide garde le contenu actuel.',
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateSouscriptionAfterChange],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Titre',
          fields: [
            {
              name: 'titre',
              type: 'text',
              label: 'Titre principal',
              admin: { placeholder: SOUSCRIPTION_TITRE_DEFAUT.titre, description: 'Vide = « 100 ans ».' },
            },
            {
              name: 'sousTitre',
              type: 'text',
              label: 'Sous-titre',
              admin: { placeholder: SOUSCRIPTION_TITRE_DEFAUT.sousTitre, description: 'Vide = « d’édition marxiste : ».' },
            },
            {
              name: 'demande',
              type: 'text',
              label: 'Demande',
              admin: {
                placeholder: SOUSCRIPTION_TITRE_DEFAUT.demande,
                description: 'Vide = « aidez-nous à poursuivre l’histoire. ».',
              },
            },
          ],
        },
        {
          label: 'Récit',
          fields: [
            champsRecit('danger', '1. Édition indépendante et critique (orange)'),
            champsRecit('guerre', '2. La guerre culturelle (bleu)'),
            champsRecit('maisons', '3. Les éditions sociales et La Dispute (jaune)'),
            champsRecit('appel', '4. Nous avons besoin de vous (rose)'),
          ],
        },
        {
          label: 'Objectifs',
          fields: [
            {
              name: 'objectifs',
              type: 'group',
              label: 'Objectifs de la jauge',
              admin: {
                description:
                  'Les montants des trois paliers restent fixes ; seuls le titre court et sa description se modifient ici.',
              },
              fields: [
                {
                  name: 'titre50',
                  type: 'text',
                  label: 'Titre — 50 000 €',
                  admin: { placeholder: OBJECTIFS_DEFAUT.titre50, description: 'Vide = « On sauve les meubles ».' },
                },
                {
                  name: 'descriptif50',
                  type: 'textarea',
                  label: 'Description — 50 000 €',
                  admin: { placeholder: OBJECTIFS_DEFAUT.descriptif50, description: 'Vide = texte actuel.' },
                },
                {
                  name: 'titre80',
                  type: 'text',
                  label: 'Titre — 80 000 €',
                  admin: { placeholder: OBJECTIFS_DEFAUT.titre80, description: 'Vide = « On résiste ».' },
                },
                {
                  name: 'descriptif80',
                  type: 'textarea',
                  label: 'Description — 80 000 €',
                  admin: { placeholder: OBJECTIFS_DEFAUT.descriptif80, description: 'Vide = texte actuel.' },
                },
                {
                  name: 'titre100',
                  type: 'text',
                  label: 'Titre — 100 000 €',
                  admin: { placeholder: OBJECTIFS_DEFAUT.titre100, description: 'Vide = « On construit ».' },
                },
                {
                  name: 'descriptif100',
                  type: 'textarea',
                  label: 'Description — 100 000 €',
                  admin: { placeholder: OBJECTIFS_DEFAUT.descriptif100, description: 'Vide = texte actuel.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Contreparties',
          fields: [
            {
              name: 'contreparties',
              type: 'array',
              label: 'Contreparties',
              labels: {
                singular: 'Contrepartie',
                plural: 'Contreparties',
              },
              admin: {
                description:
                  'Une entrée par palier à modifier — remplace le contenu de sa carte, les autres cartes restent inchangées. ' +
                  'Montant et intitulé viennent du palier choisi et ne s’éditent pas ici ; l’ordre de ce tableau n’a aucun effet sur la page.',
              },
              fields: [
                {
                  name: 'tierId',
                  type: 'select',
                  required: true,
                  label: 'Palier',
                  options: CONTREPARTIE_OPTIONS,
                },
                {
                  name: 'items',
                  type: 'array',
                  label: 'Contenu du lot',
                  labels: {
                    singular: 'Élément',
                    plural: 'Éléments',
                  },
                  admin: {
                    description:
                      'Une ligne par élément. Une ligne commençant par « ou » devient une alternative à la précédente (affichée « ou … », sans séparateur « + »).',
                  },
                  fields: [
                    {
                      name: 'texte',
                      type: 'text',
                      required: true,
                      label: 'Texte',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Soutiens',
          fields: [
            {
              name: 'soutiens',
              type: 'array',
              label: 'Ils et elles nous soutiennent',
              labels: {
                singular: 'Visuel',
                plural: 'Visuels',
              },
              admin: {
                description:
                  'Carrousel en fin de page — l’ordre de saisie est l’ordre d’affichage, glissez les entrées pour réordonner. ' +
                  'Aucun visuel saisi = section absente de la page.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      required: true,
                      label: 'Image',
                      displayPreview: true,
                      filterOptions: {
                        mimeType: { contains: 'image' },
                      },
                      admin: {
                        width: '50%',
                        description: 'Photo, logo ou visuel de soutien.',
                      },
                    },
                    {
                      name: 'legende',
                      type: 'text',
                      label: 'Légende',
                      admin: {
                        width: '50%',
                        description: 'Optionnel — sert aussi de texte alternatif de l’image.',
                      },
                    },
                  ],
                },
                {
                  name: 'lien',
                  type: 'text',
                  label: 'Lien',
                  admin: {
                    description: 'Optionnel — URL complète (https://…) vers laquelle le visuel renvoie.',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
