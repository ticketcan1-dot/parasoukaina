import type { Forme, Teinte } from "@/lib/packshot";
import type { SlugBesoin } from "@/lib/besoins";

/**
 * Catalogue de départ, une ligne par taille. Prix relevés le 31 décembre 2026 dans des
 * parapharmacies en ligne marocaines : à valider par la parapharmacie avant l'ouverture.
 */

export const RAYONS_DEMO = [
  {
    slug: "visage",
    nom: "Visage",
    description: "Nettoyer, hydrater, corriger : les soins du visage par type de peau.",
    sousRayons: ["Nettoyants", "Hydratants", "Sérums", "Imperfections", "Lèvres"],
  },
  {
    slug: "corps",
    nom: "Corps",
    description: "Baumes, crèmes et huiles pour les peaux sèches, abîmées ou sensibles.",
    sousRayons: ["Hydratation", "Réparation", "Mains"],
  },
  {
    slug: "solaire",
    nom: "Solaire",
    description: "Protections SPF 50 pour le visage, le corps et les enfants.",
    sousRayons: ["Visage", "Enfants"],
  },
  {
    slug: "cheveux",
    nom: "Cheveux",
    description: "Shampoings et soins selon la nature du cheveu et du cuir chevelu.",
    sousRayons: ["Shampoings", "Antichute", "Antipelliculaires"],
  },
  {
    slug: "bebe-maman",
    nom: "Bébé et maman",
    description: "Le bain, le change et les soins de la grossesse.",
    sousRayons: ["Bain", "Change", "Hydratation", "Maman"],
  },
  {
    slug: "hygiene",
    nom: "Hygiène",
    description: "Dents, déodorants et toilette intime.",
    sousRayons: ["Dents", "Déodorants", "Toilette intime"],
  },
  {
    slug: "complements",
    nom: "Compléments",
    description: "Vitamines, minéraux et compléments pour les cheveux.",
    sousRayons: ["Vitamines et minéraux", "Cheveux et ongles"],
  },
];

type ProduitDemo = {
  nom: string;
  marque: string;
  contenance: string;
  rayon: string;
  sousRayon: string;
  besoins: SlugBesoin[];
  prix: number;
  ancienPrix: number | null;
  disponible: boolean;
  vedette: boolean;
  forme: Forme;
  teinte: Teinte;
  resume: string;
  description: string;
  utilisation: string;
};

const dh = (montant: number) => Math.round(montant * 100);

type Options = { vedette?: boolean };

function p(
  rayon: string,
  sousRayon: string,
  marque: string,
  nom: string,
  tailles: [contenance: string, prix: number, prixBarre?: number][],
  forme: Forme,
  teinte: Teinte,
  besoins: SlugBesoin[],
  textes: [resume: string, description: string, utilisation: string],
  options: Options = {},
): ProduitDemo[] {
  return tailles.map(([contenance, prix, barre]) => ({
    rayon,
    sousRayon,
    marque,
    nom,
    contenance,
    prix: dh(prix),
    ancienPrix: barre ? dh(barre) : null,
    disponible: true,
    vedette: options.vedette ?? false,
    forme,
    teinte,
    besoins,
    resume: textes[0],
    description: textes[1],
    utilisation: textes[2],
  }));
}

export const PRODUITS_DEMO: ProduitDemo[] = [
  // Visage
  p("visage", "Nettoyants", "CeraVe", "Crème lavante hydratante", [["236 ml", 84], ["473 ml", 138]], "pompe", "bleu", ["peau-seche", "peau-sensible"], [
    "Nettoie sans dessécher les peaux normales à sèches.",
    "Un nettoyant crémeux non moussant aux trois céramides essentiels et à l'acide hyaluronique. Il retire les impuretés et laisse la peau souple. Sans parfum.",
    "Masser sur peau humide matin et soir, puis rincer. Convient au visage et au corps.",
  ]),
  p("visage", "Nettoyants", "La Roche-Posay", "Effaclar Gel moussant purifiant", [["200 ml", 158], ["400 ml", 227]], "pompe", "bleu", ["imperfections"], [
    "Gel nettoyant quotidien des peaux grasses et sensibles.",
    "Il élimine l'excès de sébum et les impuretés sans savon et sans agresser la peau. Formulé avec l'eau thermale de La Roche-Posay.",
    "Faire mousser avec de l'eau, appliquer sur le visage, puis rincer. Éviter le contour des yeux.",
  ], { vedette: true }),
  p("visage", "Nettoyants", "Bioderma", "Sensibio H2O Eau micellaire", [["500 ml", 152]], "flacon", "rose", ["peau-sensible"], [
    "Démaquille et nettoie les peaux sensibles, sans rinçage.",
    "Les micelles captent le maquillage et les impuretés du visage et des yeux. La formule sans parfum respecte les peaux sensibles.",
    "Imbiber un coton et nettoyer le visage et les yeux jusqu'à ce que le coton reste propre.",
  ]),
  p("visage", "Nettoyants", "SVR", "Sebiaclear Gel moussant", [["200 ml", 150], ["400 ml", 195]], "tube", "vert", ["imperfections"], [
    "Nettoyant purifiant des peaux grasses à imperfections.",
    "Un gel sans savon à la gluconolactone, qui nettoie et affine le grain de peau.",
    "Appliquer sur peau humide matin et soir, masser, puis rincer.",
  ]),
  p("visage", "Hydratants", "Avène", "Eau thermale en spray", [["150 ml", 77], ["300 ml", 109]], "spray", "orange", ["peau-sensible"], [
    "Brume d'eau thermale apaisante pour les peaux sensibles.",
    "Une eau thermale conditionnée à la source, pour apaiser les tiraillements après la toilette, le soleil ou le rasage.",
    "Vaporiser, laisser agir quelques instants, puis sécher en tamponnant.",
  ]),
  p("visage", "Hydratants", "Eucerin", "Hyaluron-Filler + 3x Effect Soin de jour peau sèche SPF 15", [["50 ml", 317]], "pot", "marine", ["rides"], [
    "Crème de jour repulpante avec SPF 15.",
    "Elle associe l'acide hyaluronique et la saponine de glycine pour atténuer l'apparence des rides. La protection SPF 15 complète le soin de jour.",
    "Appliquer le matin sur le visage et le cou, sur peau propre.",
  ]),
  p("visage", "Sérums", "Vichy", "Minéral 89 Booster quotidien", [["50 ml", 211]], "serum", "bleu", ["peau-seche", "rides"], [
    "Gel-sérum fortifiant à l'acide hyaluronique.",
    "Il est composé à 89 % d'eau volcanique de Vichy. Sa texture gel hydrate et repulpe sans effet gras, sous la crème habituelle.",
    "Deux pressions le matin sur peau propre, avant la crème de jour.",
  ], { vedette: true }),
  p("visage", "Sérums", "La Roche-Posay", "Hyalu B5 Sérum", [["30 ml", 354, 542]], "serum", "bleu", ["rides", "peau-seche"], [
    "Sérum repulpant à l'acide hyaluronique et à la vitamine B5.",
    "Deux formes d'acide hyaluronique et la vitamine B5 aident à lisser les ridules de déshydratation. Convient aux peaux sensibles.",
    "Appliquer trois à quatre gouttes matin et soir avant la crème.",
  ]),
  p("visage", "Sérums", "Eucerin", "Anti-Pigment Sérum Duo", [["30 ml", 518, 793]], "serum", "marine", ["taches"], [
    "Sérum concentré contre les taches pigmentaires.",
    "Il associe le Thiamidol et l'acide hyaluronique pour réduire l'apparence des taches et uniformiser le teint.",
    "Appliquer matin et soir. Compléter chaque matin par une protection solaire élevée.",
  ]),
  p("visage", "Imperfections", "La Roche-Posay", "Effaclar Duo+ M", [["40 ml", 183]], "tube", "bleu", ["imperfections"], [
    "Soin correcteur des peaux grasses à imperfections.",
    "Il aide à réduire les boutons et les points noirs et limite les marques qu'ils laissent. Texture légère, sans film gras.",
    "Appliquer matin et/ou soir sur l'ensemble du visage nettoyé.",
  ]),
  p("visage", "Imperfections", "Avène", "Cleanance Comedomed", [["30 ml", 212, 325]], "tube", "orange", ["imperfections"], [
    "Concentré anti-imperfections des peaux à tendance acnéique.",
    "Un actif issu du chardon-Marie aide à limiter l'apparition des boutons et des points noirs.",
    "Appliquer matin et soir sur le visage propre et sec.",
  ]),
  p("visage", "Lèvres", "Nuxe", "Rêve de Miel Baume lèvres", [["15 g", 145]], "pot", "sable", ["peau-seche"], [
    "Baume lèvres au miel, texture mate et nourrissante.",
    "Un baume épais au miel et aux huiles végétales, pour les lèvres sèches et gercées.",
    "Appliquer aussi souvent que nécessaire, et en couche épaisse le soir.",
  ]),
  p("visage", "Nettoyants", "CeraVe", "Gel moussant", [["236 ml", 102], ["473 ml", 150]], "pompe", "vert", ["imperfections", "peau-sensible"], [
    "Nettoie en profondeur les peaux normales à grasses.",
    "Un gel qui mousse légèrement et retire l'excès de sébum sans abîmer la barrière de la peau. Il contient trois céramides, de la niacinamide et de l'acide hyaluronique. Sans parfum.",
    "Faire mousser sur peau humide matin et soir, puis rincer. Éviter le contour des yeux.",
  ]),
  p("visage", "Nettoyants", "Avène", "Cleanance Gel nettoyant", [["200 ml", 150], ["400 ml", 222]], "tube", "vert", ["imperfections"], [
    "Purifie les peaux grasses à imperfections.",
    "Une base lavante douce, sans savon, qui nettoie le visage et le corps et matifie la peau sans la dessécher. Avec l'eau thermale d'Avène.",
    "Faire mousser matin et soir sur peau humide, rincer, puis sécher sans frotter.",
  ], { vedette: true }),

  // Corps
  p("corps", "Réparation", "La Roche-Posay", "Cicaplast Baume B5+", [["40 ml", 131, 205], ["100 ml", 180, 275]], "tube", "bleu", ["peau-seche", "peau-sensible"], [
    "Baume réparateur apaisant pour toute la famille.",
    "Le panthénol à 5 % et le madécassoside apaisent les peaux irritées et aident la barrière cutanée à se reconstituer. Convient aux bébés, aux enfants et aux adultes.",
    "Appliquer deux fois par jour sur peau nettoyée et sèche.",
  ]),
  p("corps", "Réparation", "Avène", "Cicalfate+ Crème réparatrice", [["40 ml", 120, 183], ["100 ml", 164, 252]], "tube", "orange", ["peau-sensible"], [
    "Crème protectrice des peaux fragilisées.",
    "Elle aide la peau irritée à se réparer et limite l'inconfort. Pour le visage et le corps.",
    "Appliquer une à deux fois par jour sur la zone nettoyée.",
  ]),
  p("corps", "Hydratation", "La Roche-Posay", "Lipikar Baume AP+ Max", [["400 ml", 271, 415]], "pompe", "bleu", ["peau-seche", "peau-sensible"], [
    "Baume relipidant des peaux très sèches à tendance atopique.",
    "Il nourrit intensément, apaise les sensations de démangeaison et espace les phases de sécheresse. Dès la naissance.",
    "Appliquer une fois par jour sur peau propre.",
  ]),
  p("corps", "Hydratation", "CeraVe", "Baume hydratant", [["50 ml", 55], ["177 ml", 91], ["340 g", 141], ["454 g", 174]], "pot", "bleu", ["peau-seche"], [
    "Baume riche visage et corps pour peaux sèches à très sèches.",
    "Trois céramides essentiels et l'acide hyaluronique hydratent durablement et soutiennent la barrière de la peau. Sans parfum.",
    "Appliquer aussi souvent que nécessaire, surtout après la douche.",
  ]),
  p("corps", "Hydratation", "Eucerin", "UreaRepair Plus Émollient 10 % d'urée", [["250 ml", 200]], "flacon", "marine", ["peau-seche"], [
    "Lait corporel à 10 % d'urée pour peaux très sèches et rugueuses.",
    "L'urée retient l'eau dans la peau et adoucit les zones rugueuses. La peau tiraille moins, dès les premières applications.",
    "Appliquer une fois par jour. Ne pas utiliser sur une peau lésée.",
  ]),
  p("corps", "Hydratation", "Bioderma", "Atoderm Intensive Baume", [["75 ml", 142, 220], ["200 ml", 191, 296]], "tube", "bleu", ["peau-seche", "peau-sensible"], [
    "Baume ultra-apaisant des peaux très sèches à atopiques.",
    "Il apaise l'envie de se gratter et renforce la barrière cutanée. Pour le visage et le corps, dès le plus jeune âge.",
    "Appliquer une à deux fois par jour sur peau propre et sèche.",
  ]),
  p("corps", "Hydratation", "Nuxe", "Huile Prodigieuse", [["50 ml", 232], ["100 ml", 339]], "flacon", "sable", ["peau-seche"], [
    "Huile sèche visage, corps et cheveux.",
    "Sept huiles végétales dans une texture sèche qui nourrit et satine sans graisser.",
    "Vaporiser dans la main, puis appliquer sur la peau ou sur les pointes.",
  ], { vedette: true }),
  p("corps", "Hydratation", "CeraVe", "Lait hydratant", [["236 ml", 117], ["473 ml", 162]], "pompe", "bleu", ["peau-seche"], [
    "Lait léger visage et corps pour peaux sèches à très sèches.",
    "Trois céramides et l'acide hyaluronique hydratent dans une texture fluide qui pénètre vite. Sans parfum.",
    "Appliquer aussi souvent que nécessaire, surtout après la douche.",
  ]),
  p("corps", "Hydratation", "Uriage", "Xémose Huile lavante apaisante", [["200 ml", 118], ["1 L", 237]], "pompe", "sable", ["peau-seche", "peau-sensible"], [
    "Huile de douche des peaux sèches à atopiques.",
    "Elle lave sans dessécher et laisse un film protecteur non gras. La glycérine et le beurre de karité calment les tiraillements.",
    "Appliquer sur peau humide, faire mousser, puis rincer. Sécher en tamponnant.",
  ], { vedette: true }),
  p("corps", "Mains", "Nuxe", "Rêve de Miel Crème mains et ongles", [["50 ml", 116]], "tube", "sable", ["peau-seche"], [
    "Nourrit les mains sèches et fortifie les ongles.",
    "Une crème au miel, aux huiles végétales et à la vitamine E, qui adoucit sans laisser de film gras.",
    "Masser sur les mains et les ongles aussi souvent que nécessaire.",
  ]),

  // Solaire
  p("solaire", "Visage", "Avène", "Ultra Fluid Invisible SPF 50", [["50 ml", 189, 302]], "flacon", "orange", ["soleil"], [
    "Protection quotidienne au fini nu.",
    "Une texture ultra-fluide qui disparaît sur la peau et sert de base au maquillage.",
    "Appliquer avant l'exposition et renouveler toutes les deux heures.",
  ], { vedette: true }),
  p("solaire", "Visage", "Heliocare", "360° Gel Oil-Free SPF 50", [["50 ml", 202]], "tube", "sable", ["soleil", "imperfections"], [
    "Gel solaire sans huile, toucher sec.",
    "Une protection large (UVB, UVA, lumière visible et infrarouge) dans une texture qui ne brille pas.",
    "Appliquer trente minutes avant l'exposition et renouveler régulièrement.",
  ]),
  p("solaire", "Visage", "Bioderma", "Photoderm XDefense Ultra-fluide SPF 50+", [["40 ml", 166]], "flacon", "orange", ["soleil"], [
    "Protection visage légère pour tous les jours.",
    "Un fluide invisible qui protège des UV et limite le stress oxydatif. S'utilise seul ou sous le maquillage.",
    "Appliquer le matin en dernière étape du soin, puis renouveler en cas d'exposition.",
  ]),
  p("solaire", "Visage", "La Roche-Posay", "Anthelios UVMune 400 Fluide anti-taches SPF 50+", [["50 ml", 185]], "flacon", "orange", ["soleil", "taches"], [
    "Très haute protection qui aide à prévenir les taches.",
    "Un fluide léger qui protège des UVA longs grâce au Mexoryl 400. Le Melasyl aide à limiter l'apparition des taches. Convient aux peaux sensibles.",
    "Appliquer généreusement avant l'exposition et renouveler toutes les deux heures.",
  ]),
  p("solaire", "Visage", "La Roche-Posay", "Anthelios UVMune 400 Oil Control Gel-crème SPF 50+", [["50 ml", 172]], "tube", "orange", ["soleil", "imperfections"], [
    "Solaire anti-brillance des peaux mixtes à grasses.",
    "Très haute protection UVB, UVA et UVA longs dans un gel-crème au toucher sec. Non comédogène, sans parfum.",
    "Appliquer juste avant l'exposition et renouveler toutes les deux heures.",
  ]),
  p("solaire", "Enfants", "La Roche-Posay", "Anthelios Dermo-Pediatrics Fluide invisible SPF 50+", [["50 ml", 183]], "flacon", "bleu", ["soleil", "bebe"], [
    "Fluide solaire pour la peau sensible des enfants.",
    "Très haute protection à large spectre, très résistante à l'eau et au sable. Sans parfum.",
    "Appliquer juste avant l'exposition. Renouveler toutes les deux heures et après chaque baignade.",
  ]),
  p("solaire", "Enfants", "Heliocare", "360° Pediatrics Atopic Lotion spray SPF 50", [["250 ml", 237]], "spray", "sable", ["soleil", "bebe", "peau-sensible"], [
    "Spray solaire corps pour enfants à peau sensible ou atopique.",
    "Une lotion ultra-légère et résistante à l'eau, enrichie en glycérine pour garder la peau hydratée.",
    "Vaporiser généreusement avant l'exposition. Renouveler toutes les deux heures et après chaque baignade.",
  ]),

  // Cheveux
  p("cheveux", "Shampoings", "Klorane", "Shampoing nutritif à la mangue", [["400 ml", 128]], "flacon", "orange", [], [
    "Nourrit les cheveux secs sans les alourdir.",
    "Le beurre de mangue répare la fibre sèche et facilite le démêlage.",
    "Appliquer sur cheveux mouillés, masser, puis rincer soigneusement.",
  ], { vedette: true }),
  p("cheveux", "Shampoings", "Klorane", "Shampoing sec au lait d'avoine", [["250 ml", 149]], "spray", "vert", [], [
    "Rafraîchit les cheveux entre deux lavages.",
    "Les poudres absorbent le sébum et le lait d'avoine respecte le cuir chevelu.",
    "Vaporiser à 25 cm des racines, laisser agir deux minutes, puis brosser.",
  ]),
  p("cheveux", "Antichute", "Ducray", "Anaphase Shampoing antichute", [["200 ml", 166], ["400 ml", 224]], "tube", "vert", ["cheveux"], [
    "Redonne force et volume aux cheveux qui tombent.",
    "Il prépare le cuir chevelu aux soins antichute et rend les cheveux plus toniques.",
    "Utiliser trois fois par semaine. Laisser agir deux minutes avant de rincer.",
  ]),
  p("cheveux", "Antipelliculaires", "Ducray", "Kelual Squanorm Shampoing pellicules grasses", [["200 ml", 133, 204]], "flacon", "vert", ["cheveux"], [
    "Élimine les pellicules grasses et apaise le cuir chevelu.",
    "Il réduit les pellicules collées au cuir chevelu et calme les démangeaisons.",
    "Deux à trois fois par semaine pendant six semaines. Laisser agir trois minutes.",
  ]),
  p("cheveux", "Antipelliculaires", "Vichy", "Dercos Antipelliculaire DS", [["200 ml", 131], ["390 ml", 194]], "flacon", "orange", ["cheveux"], [
    "Shampoing traitant antipelliculaire, cheveux normaux à gras.",
    "Il élimine les pellicules visibles et aide à limiter leur retour.",
    "Appliquer sur cheveux mouillés, laisser agir deux minutes, puis rincer.",
  ]),
  p("cheveux", "Shampoings", "Klorane", "Shampoing extra-doux au lait d'avoine", [["200 ml", 78], ["400 ml", 124]], "flacon", "vert", [], [
    "Pour toute la famille, même tous les jours.",
    "Il adoucit et protège les cheveux délicats, et respecte l'équilibre du cuir chevelu.",
    "Appliquer sur cheveux mouillés, masser, puis rincer.",
  ]),

  // Bébé et maman
  p("bebe-maman", "Bain", "Mustela", "Gel lavant doux cheveux et corps", [["500 ml", 144], ["750 ml", 203]], "pompe", "bleu", ["bebe"], [
    "Le nettoyant du bain, dès la naissance.",
    "Une base lavante douce et enrichie en avocat, qui ne pique pas les yeux.",
    "Faire mousser sur le corps et les cheveux mouillés, puis rincer.",
  ]),
  p("bebe-maman", "Bain", "Uriage", "Bébé 1ère Crème lavante", [["500 ml", 181], ["1 L", 236]], "pompe", "bleu", ["bebe", "peau-seche"], [
    "Crème nettoyante sans savon pour bébé.",
    "Elle nettoie en douceur le visage, le corps et le cuir chevelu, et laisse un film protecteur.",
    "Appliquer sur peau humide, puis rincer.",
  ]),
  p("bebe-maman", "Hydratation", "Mustela", "Hydra Bébé Lait corps", [["300 ml", 121]], "pompe", "bleu", ["bebe"], [
    "Hydratation quotidienne de la peau de bébé.",
    "Un lait fluide à l'avocat et au tournesol, qui pénètre vite et facilite le massage.",
    "Appliquer une à deux fois par jour après le bain.",
  ]),
  p("bebe-maman", "Maman", "Mustela", "Maternité Crème prévention vergetures", [["150 ml", 193]], "tube", "rose", ["peau-seche"], [
    "Accompagne la peau pendant et après la grossesse.",
    "Elle nourrit la peau et améliore son élasticité pour limiter l'apparition des vergetures.",
    "Masser matin et soir sur le ventre, les hanches, les cuisses et la poitrine.",
  ]),
  p("bebe-maman", "Change", "Uriage", "Bébé 1er Change", [["100 ml", 138]], "tube", "bleu", ["bebe"], [
    "Prévient et apaise les rougeurs du siège.",
    "L'oxyde de zinc et l'eau thermale d'Uriage protègent la peau de bébé de l'humidité et des irritations.",
    "Appliquer à chaque change sur peau propre et bien sèche.",
  ]),

  // Hygiène
  p("hygiene", "Dents", "Elgydium", "Dentifrice Blancheur", [["75 ml", 46]], "dentifrice", "bleu", [], [
    "Ravive la blancheur naturelle des dents.",
    "Le bicarbonate de sodium polit la surface de l'émail et élimine les colorations du quotidien.",
    "Brosser les dents deux à trois fois par jour pendant deux minutes.",
  ]),
  p("hygiene", "Dents", "Elmex", "Dentifrice anti-caries", [["75 ml", 45]], "dentifrice", "orange", [], [
    "Protège des caries au quotidien.",
    "Le fluorure d'amines dépose une couche protectrice sur les dents.",
    "Brosser les dents après chaque repas pendant deux minutes.",
  ]),
  p("hygiene", "Toilette intime", "Saforelle", "Soin lavant doux", [["100 ml", 45], ["250 ml", 72]], "flacon", "rose", ["peau-sensible"], [
    "Toilette intime et corporelle des peaux sensibles.",
    "Une base lavante sans savon à l'extrait de bardane, qui apaise les irritations.",
    "Appliquer en usage externe, puis rincer abondamment.",
  ]),
  p("hygiene", "Déodorants", "Vichy", "Détranspirant Invisible Protect 72 h", [["50 ml", 121, 183]], "bille", "gris", ["peau-sensible"], [
    "Efficacité 72 heures, sans traces sur les vêtements.",
    "Une bille sans alcool qui régule la transpiration et respecte les peaux sensibles.",
    "Appliquer sur les aisselles propres et sèches.",
  ]),

  // Compléments
  p("complements", "Vitamines et minéraux", "Dietaroma", "Vitamine D3 végétale 2000 UI", [["40 comprimés", 186]], "boite", "vert", [], [
    "Complément alimentaire en vitamine D.",
    "La vitamine D contribue au maintien d'une ossature normale, au fonctionnement normal du système immunitaire et à l'absorption du calcium.",
    "Suivre la dose indiquée sur l'emballage. Demander conseil en cas de grossesse ou de traitement.",
  ]),
  p("complements", "Vitamines et minéraux", "Forté Pharma", "Magnésium Ultra Fort 360 mg", [["30 comprimés", 188]], "boite", "bleu", [], [
    "Trois formes de magnésium et des vitamines B.",
    "Le magnésium contribue à réduire la fatigue et au fonctionnement normal des muscles et du système nerveux.",
    "Suivre la dose indiquée sur l'emballage. Réservé aux adultes. Demander conseil en cas de traitement.",
  ]),
  p("complements", "Cheveux et ongles", "Arkopharma", "Forcapil Cheveux et ongles", [["60 gélules", 190, 289], ["180 gélules", 368, 559]], "boite", "bleu", ["cheveux"], [
    "Fortifiant des cheveux et des ongles.",
    "Il associe des acides aminés soufrés, du zinc et des vitamines du groupe B, qui participent à la formation de la kératine.",
    "Deux gélules par jour, à avaler avec un verre d'eau.",
  ]),
].flat();
