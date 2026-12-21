import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SiteFooter } from "./site-footer";

/**
 * Deux contrats du pied de page, l'un permanent, l'autre aiguillé :
 *
 * 1. l'adresse publique y est TOUJOURS visible — le site n'en affichait
 *    aucune, un visiteur n'avait alors strictement aucun moyen de joindre la
 *    maison ; elle ne dépend pas du provisioning e-mail ;
 * 2. la cellule newsletter suit l'état réel — sans Brevo, le double opt-in
 *    n'existe pas (c'est la liste Brevo qui EST le dispositif), on n'affiche
 *    donc pas un champ qui échouerait en silence, et la mention de
 *    sous-traitance disparaît avec lui.
 */

const FOOTER = {
  adresse: "Paris, France.",
  reseauxSociaux: [],
};

describe("SiteFooter — adresse publique (permanente)", () => {
  it("affiche l'adresse en clair et cliquable, quel que soit l'état de Brevo", () => {
    for (const newsletterEnabled of [true, false]) {
      const html = renderToStaticMarkup(
        <SiteFooter footer={FOOTER} newsletterEnabled={newsletterEnabled} />,
      );

      expect(html).toContain("ecrire@editionssociales.fr");
      expect(html).toContain("mailto:ecrire@editionssociales.fr");
    }
  });
});

describe("SiteFooter — newsletter sans Brevo", () => {
  const html = renderToStaticMarkup(<SiteFooter footer={FOOTER} newsletterEnabled={false} />);

  it("ne rend pas un champ d'inscription qui échouerait en silence", () => {
    expect(html).not.toContain("<form");
    expect(html).not.toContain('type="email"');
  });

  it("propose d'écrire, objet pré-rempli", () => {
    // L'apostrophe du sujet n'a pas à être percent-encodée (elle est licite
    // dans une query) : React l'échappe en `&#x27;` dans l'attribut HTML.
    const expected =
      `mailto:ecrire@editionssociales.fr?subject=${encodeURIComponent("Inscription à la lettre d'information")}`.replace(
        /'/g,
        "&#x27;",
      );

    expect(html).toContain(expected);
  });

  it("ne mentionne plus Brevo : rien ne lui est transmis sur ce chemin", () => {
    expect(html).not.toContain("Brevo");
  });
});

describe("SiteFooter — newsletter avec Brevo", () => {
  const html = renderToStaticMarkup(<SiteFooter footer={FOOTER} newsletterEnabled />);

  it("rend le formulaire de double opt-in", () => {
    expect(html).toContain("<form");
    expect(html).toContain('type="email"');
  });

  it("identifie le champ comme email (WCAG 1.3.5)", () => {
    expect(html).toContain('autoComplete="email"');
  });

  it("la mention de sous-traitance redevient vraie, et est affichée", () => {
    expect(html).toContain("Brevo");
  });
});

describe("SiteFooter — structure compacte", () => {
  const html = renderToStaticMarkup(<SiteFooter footer={FOOTER} newsletterEnabled />);

  it("garde une seule instance du formulaire newsletter", () => {
    expect(html.match(/<form/g)).toHaveLength(1);
  });

  it("garde tous les liens du plan du site dans une seule nav", () => {
    expect(html.match(/aria-label="Plan du site"/g)).toHaveLength(1);
    for (const href of ["/panier", "/contact", "/catalogue"]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).not.toContain("souscription");
  });

  it("n'affiche « Suivez-nous » que si des réseaux sont saisis", () => {
    expect(html).not.toContain("Suivez-nous");
    const avec = renderToStaticMarkup(
      <SiteFooter
        footer={{ ...FOOTER, reseauxSociaux: [{ label: "Mastodon", url: "https://example.org/a" }] }}
        newsletterEnabled
      />,
    );
    expect(avec).toContain("Suivez-nous");
    expect(avec).toContain("Mastodon");
  });
});

describe("SiteFooter — mise en page", () => {
  const html = renderToStaticMarkup(<SiteFooter footer={FOOTER} newsletterEnabled />);

  it("la colonne Diffusion ne laisse pas de pavé de fond sous ses cellules", () => {
    expect(html).not.toContain("content-start");
  });

  it("ne passe à 4 colonnes qu'à xl, avec un plancher pour la newsletter", () => {
    expect(html).toContain("xl:grid-cols-[1.4fr_minmax(20rem,1.3fr)_1fr_1fr]");
    // Entre lg et xl : 3 colonnes seulement (newsletter ≥ 350 px à 1024 px), Mentions en bandeau.
    expect(html).toContain("lg:grid-cols-[1.3fr_1.2fr_1fr]");
    expect(html).toContain("lg:col-span-3 xl:col-span-1");
  });
});
