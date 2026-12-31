import type { Forme, Teinte } from "@/lib/packshot";
import type { SlugBesoin } from "@/lib/besoins";

/**
 * Catalogue de démonstration. Les produits existent, mais les prix et la
 * disponibilité sont indicatifs : ils sont à remplacer par ceux de la pharmacie.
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

type Options = { ancien?: number; vedette?: boolean; epuise?: boolean };

function p(
  rayon: string,
  sousRayon: string,
  marque: string,
  nom: string,
  contenance: string,
  prix: number,
  forme: Forme,
  teinte: Teinte,
  besoins: SlugBesoin[],
  textes: [resume: string, description: string, utilisation: string],
  options: Options = {},
): ProduitDemo {
  return {
    rayon,
    sousRayon,
    marque,
    nom,
    contenance,
    prix: dh(prix),
    ancienPrix: options.ancien ? dh(options.ancien) : null,
    disponible: !options.epuise,
    vedette: options.vedette ?? false,
    forme,
    teinte,
    besoins,
    resume: textes[0],
    description: textes[1],
    utilisation: textes[2],
  };
}

export const PRODUITS_DEMO: ProduitDemo[] = [
  // Visage
  p("visage", "Nettoyants", "CeraVe", "Crème lavante hydratante", "236 ml", 109, "pompe", "bleu", ["peau-seche", "peau-sensible"], [
    "Nettoie sans dessécher les peaux normales à sèches.",
    "Un nettoyant crémeux non moussant aux trois céramides essentiels et à l'acide hyaluronique. Il retire les impuretés et laisse la peau souple. Sans parfum.",
    "Masser sur peau humide matin et soir, puis rincer. Convient au visage et au corps.",
  ], { vedette: true }),
  p("visage", "Nettoyants", "La Roche-Posay", "Effaclar Gel moussant purifiant", "400 ml", 189, "pompe", "bleu", ["imperfections"], [
    "Gel nettoyant quotidien des peaux grasses et sensibles.",
    "Il élimine l'excès de sébum et les impuretés sans savon et sans agresser la peau. Formulé avec l'eau thermale de La Roche-Posay.",
    "Faire mousser avec de l'eau, appliquer sur le visage, puis rincer. Éviter le contour des yeux.",
  ]),
  p("visage", "Nettoyants", "Bioderma", "Sensibio H2O Eau micellaire", "500 ml", 165, "flacon", "rose", ["peau-sensible"], [
    "Démaquille et nettoie les peaux sensibles, sans rinçage.",
    "Les micelles captent le maquillage et les impuretés du visage et des yeux. La formule sans parfum respecte les peaux sensibles.",
    "Imbiber un coton et nettoyer le visage et les yeux jusqu'à ce que le coton reste propre.",
  ], { vedette: true, ancien: 189 }),
  p("visage", "Nettoyants", "SVR", "Sebiaclear Gel moussant", "200 ml", 119, "tube", "vert", ["imperfections"], [
    "Nettoyant purifiant des peaux grasses à imperfections.",
    "Un gel sans savon à la gluconolactone, qui nettoie et affine le grain de peau.",
    "Appliquer sur peau humide matin et soir, masser, puis rincer.",
  ]),
  p("visage", "Hydratants", "Avène", "Eau thermale en spray", "300 ml", 109, "spray", "orange", ["peau-sensible"], [
    "Brume d'eau thermale apaisante pour les peaux sensibles.",
    "Une eau thermale conditionnée à la source, pour apaiser les tiraillements après la toilette, le soleil ou le rasage.",
    "Vaporiser, laisser agir quelques instants, puis sécher en tamponnant.",
  ]),
  p("visage", "Hydratants", "Eucerin", "Hyaluron-Filler + 3x Effect Soin de jour SPF 15", "50 ml", 310, "pot", "marine", ["rides"], [
    "Crème de jour repulpante avec SPF 15.",
    "Elle associe l'acide hyaluronique et la saponine de glycine pour atténuer l'apparence des rides. La protection SPF 15 complète le soin de jour.",
    "Appliquer le matin sur le visage et le cou, sur peau propre.",
  ]),
  p("visage", "Hydratants", "Uriage", "Bariéderm Cica-Crème", "40 ml", 95, "tube", "bleu", ["peau-sensible"], [
    "Crème réparatrice pour les zones irritées ou fragilisées.",
    "Elle isole la peau des agressions et favorise sa réparation, avec du cuivre et du zinc.",
    "Appliquer une à deux fois par jour sur la zone concernée, propre et sèche.",
  ]),
  p("visage", "Sérums", "Vichy", "Minéral 89 Booster quotidien", "50 ml", 259, "serum", "bleu", ["peau-seche", "rides"], [
    "Gel-sérum fortifiant à l'acide hyaluronique.",
    "Il est composé à 89 % d'eau volcanique de Vichy. Sa texture gel hydrate et repulpe sans effet gras, sous la crème habituelle.",
    "Deux pressions le matin sur peau propre, avant la crème de jour.",
  ], { vedette: true }),
  p("visage", "Sérums", "La Roche-Posay", "Hyalu B5 Sérum", "30 ml", 379, "serum", "bleu", ["rides", "peau-seche"], [
    "Sérum repulpant à l'acide hyaluronique et à la vitamine B5.",
    "Deux formes d'acide hyaluronique et la vitamine B5 aident à lisser les ridules de déshydratation. Convient aux peaux sensibles.",
    "Appliquer trois à quatre gouttes matin et soir avant la crème.",
  ], { ancien: 420 }),
  p("visage", "Sérums", "Eucerin", "Anti-Pigment Sérum Duo", "30 ml", 519, "serum", "marine", ["taches"], [
    "Sérum concentré contre les taches pigmentaires.",
    "Il associe le Thiamidol et l'acide hyaluronique pour réduire l'apparence des taches et uniformiser le teint.",
    "Appliquer matin et soir. Compléter chaque matin par une protection solaire élevée.",
  ], { ancien: 556 }),
  p("visage", "Imperfections", "La Roche-Posay", "Effaclar Duo+ M", "40 ml", 189, "tube", "bleu", ["imperfections"], [
    "Soin correcteur des peaux grasses à imperfections.",
    "Il aide à réduire les boutons et les points noirs et limite les marques qu'ils laissent. Texture légère, sans film gras.",
    "Appliquer matin et/ou soir sur l'ensemble du visage nettoyé.",
  ], { vedette: true }),
  p("visage", "Imperfections", "Avène", "Cleanance Comedomed", "30 ml", 198, "tube", "orange", ["imperfections"], [
    "Concentré anti-imperfections des peaux à tendance acnéique.",
    "Un actif issu du chardon-Marie aide à limiter l'apparition des boutons et des points noirs.",
    "Appliquer matin et soir sur le visage propre et sec.",
  ], { ancien: 219 }),
  p("visage", "Lèvres", "Nuxe", "Rêve de Miel Baume lèvres", "15 g", 99, "pot", "sable", ["peau-seche"], [
    "Baume lèvres au miel, texture mate et nourrissante.",
    "Un baume épais au miel et aux huiles végétales, pour les lèvres sèches et gercées.",
    "Appliquer aussi souvent que nécessaire, et en couche épaisse le soir.",
  ]),

  // Corps
  p("corps", "Réparation", "La Roche-Posay", "Cicaplast Baume B5+", "100 ml", 179, "tube", "bleu", ["peau-seche", "peau-sensible"], [
    "Baume réparateur apaisant pour toute la famille.",
    "Le panthénol à 5 % et le madécassoside apaisent les peaux irritées et aident la barrière cutanée à se reconstituer. Convient aux bébés, aux enfants et aux adultes.",
    "Appliquer deux fois par jour sur peau nettoyée et sèche.",
  ], { vedette: true, ancien: 269 }),
  p("corps", "Réparation", "Avène", "Cicalfate+ Crème réparatrice", "40 ml", 115, "tube", "orange", ["peau-sensible"], [
    "Crème protectrice des peaux fragilisées.",
    "Elle aide la peau irritée à se réparer et limite l'inconfort. Pour le visage et le corps.",
    "Appliquer une à deux fois par jour sur la zone nettoyée.",
  ], { ancien: 121 }),
  p("corps", "Hydratation", "La Roche-Posay", "Lipikar Baume AP+M", "400 ml", 265, "pompe", "bleu", ["peau-seche", "peau-sensible"], [
    "Baume relipidant des peaux très sèches à tendance atopique.",
    "Il nourrit intensément, apaise les sensations de démangeaison et espace les phases de sécheresse. Dès la naissance.",
    "Appliquer une fois par jour sur peau propre.",
  ], { ancien: 343 }),
  p("corps", "Hydratation", "CeraVe", "Baume hydratant", "340 g", 165, "pot", "bleu", ["peau-seche"], [
    "Baume riche visage et corps pour peaux sèches à très sèches.",
    "Trois céramides essentiels et l'acide hyaluronique hydratent durablement et soutiennent la barrière de la peau. Sans parfum.",
    "Appliquer aussi souvent que nécessaire, surtout après la douche.",
  ]),
  p("corps", "Hydratation", "Eucerin", "UreaRepair Plus Émollient 10 % d'urée", "250 ml", 195, "flacon", "marine", ["peau-seche"], [
    "Lait corporel à 10 % d'urée pour peaux très sèches et rugueuses.",
    "L'urée retient l'eau dans la peau et adoucit les zones rugueuses. La peau tiraille moins, dès les premières applications.",
    "Appliquer une fois par jour. Ne pas utiliser sur une peau lésée.",
  ], { epuise: true }),
  p("corps", "Hydratation", "Bioderma", "Atoderm Intensive Baume", "200 ml", 178, "tube", "bleu", ["peau-seche", "peau-sensible"], [
    "Baume ultra-apaisant des peaux très sèches à atopiques.",
    "Il apaise l'envie de se gratter et renforce la barrière cutanée. Pour le visage et le corps, dès le plus jeune âge.",
    "Appliquer une à deux fois par jour sur peau propre et sèche.",
  ], { ancien: 285 }),
  p("corps", "Hydratation", "Nuxe", "Huile Prodigieuse", "100 ml", 289, "flacon", "sable", ["peau-seche"], [
    "Huile sèche visage, corps et cheveux.",
    "Sept huiles végétales dans une texture sèche qui nourrit et satine sans graisser.",
    "Vaporiser dans la main, puis appliquer sur la peau ou sur les pointes.",
  ], { vedette: true }),
  p("corps", "Mains", "Neutrogena", "Crème mains concentrée", "50 ml", 59, "tube", "marine", ["peau-seche"], [
    "Soulage les mains sèches et abîmées.",
    "Une formule très concentrée en glycérine : une noisette suffit pour les deux mains.",
    "Appliquer une petite quantité et masser jusqu'à absorption.",
  ]),

  // Solaire
  p("solaire", "Visage", "La Roche-Posay", "Anthelios UVMune 400 Fluide invisible SPF 50+", "50 ml", 183, "flacon", "orange", ["soleil", "peau-sensible"], [
    "Très haute protection, y compris contre les UVA longs.",
    "Un fluide léger au fini invisible, résistant à l'eau et à la transpiration. Convient aux peaux sensibles.",
    "Appliquer généreusement avant l'exposition et renouveler toutes les deux heures.",
  ], { vedette: true }),
  p("solaire", "Visage", "Avène", "Ultra Fluid Invisible SPF 50", "50 ml", 192, "flacon", "orange", ["soleil"], [
    "Protection quotidienne au fini nu.",
    "Une texture ultra-fluide qui disparaît sur la peau et sert de base au maquillage.",
    "Appliquer avant l'exposition et renouveler toutes les deux heures.",
  ], { ancien: 244 }),
  p("solaire", "Visage", "Uriage", "Hyséac Fluide SPF 50+", "50 ml", 172, "tube", "bleu", ["soleil", "imperfections"], [
    "Solaire matifiant des peaux grasses à imperfections.",
    "Il protège des UVA et des UVB et absorbe l'excès de sébum. Toucher sec.",
    "Appliquer avant l'exposition et renouveler toutes les deux heures.",
  ], { ancien: 243 }),
  p("solaire", "Visage", "Heliocare", "360° Gel Oil-Free SPF 50", "50 ml", 239, "tube", "sable", ["soleil", "imperfections"], [
    "Gel solaire sans huile, toucher sec.",
    "Une protection large (UVB, UVA, lumière visible et infrarouge) dans une texture qui ne brille pas.",
    "Appliquer trente minutes avant l'exposition et renouveler régulièrement.",
  ]),
  p("solaire", "Visage", "Bioderma", "Photoderm XDefense Ultra-fluide SPF 50+", "40 ml", 174, "flacon", "orange", ["soleil"], [
    "Protection visage légère pour tous les jours.",
    "Un fluide invisible qui protège des UV et limite le stress oxydatif. S'utilise seul ou sous le maquillage.",
    "Appliquer le matin en dernière étape du soin, puis renouveler en cas d'exposition.",
  ]),
  p("solaire", "Enfants", "Uriage", "Bariésun Lait enfants SPF 50+", "100 ml", 189, "flacon", "bleu", ["soleil", "bebe"], [
    "Lait solaire pour la peau fragile des enfants.",
    "Très haute protection pour le visage et le corps, résistante à l'eau.",
    "Appliquer généreusement et renouveler toutes les deux heures et après chaque baignade.",
  ]),

  // Cheveux
  p("cheveux", "Shampoings", "Klorane", "Shampoing nutritif à la mangue", "400 ml", 124, "flacon", "orange", [], [
    "Nourrit les cheveux secs sans les alourdir.",
    "Le beurre de mangue répare la fibre sèche et facilite le démêlage.",
    "Appliquer sur cheveux mouillés, masser, puis rincer soigneusement.",
  ]),
  p("cheveux", "Shampoings", "Klorane", "Shampoing sec au lait d'avoine", "150 ml", 99, "spray", "vert", [], [
    "Rafraîchit les cheveux entre deux lavages.",
    "Les poudres absorbent le sébum et le lait d'avoine respecte le cuir chevelu.",
    "Vaporiser à 25 cm des racines, laisser agir deux minutes, puis brosser.",
  ]),
  p("cheveux", "Antichute", "Ducray", "Anaphase+ Shampoing complément antichute", "200 ml", 145, "tube", "vert", ["cheveux"], [
    "Redonne force et volume aux cheveux qui tombent.",
    "Il prépare le cuir chevelu aux soins antichute et rend les cheveux plus toniques.",
    "Utiliser trois fois par semaine. Laisser agir deux minutes avant de rincer.",
  ], { vedette: true }),
  p("cheveux", "Antipelliculaires", "Ducray", "Squanorm Shampoing pellicules grasses", "200 ml", 128, "flacon", "vert", ["cheveux"], [
    "Élimine les pellicules grasses et apaise le cuir chevelu.",
    "Il réduit les pellicules collées au cuir chevelu et calme les démangeaisons.",
    "Deux à trois fois par semaine pendant six semaines. Laisser agir trois minutes.",
  ], { ancien: 135 }),
  p("cheveux", "Antipelliculaires", "Vichy", "Dercos Antipelliculaire DS", "200 ml", 139, "flacon", "orange", ["cheveux"], [
    "Shampoing traitant antipelliculaire, cheveux normaux à gras.",
    "Il élimine les pellicules visibles et aide à limiter leur retour.",
    "Appliquer sur cheveux mouillés, laisser agir deux minutes, puis rincer.",
  ]),

  // Bébé et maman
  p("bebe-maman", "Bain", "Mustela", "Gel lavant doux cheveux et corps", "500 ml", 135, "pompe", "bleu", ["bebe"], [
    "Le nettoyant du bain, dès la naissance.",
    "Une base lavante douce et enrichie en avocat, qui ne pique pas les yeux.",
    "Faire mousser sur le corps et les cheveux mouillés, puis rincer.",
  ], { vedette: true }),
  p("bebe-maman", "Bain", "Uriage", "Bébé 1ère Crème lavante", "500 ml", 129, "pompe", "bleu", ["bebe", "peau-seche"], [
    "Crème nettoyante sans savon pour bébé.",
    "Elle nettoie en douceur le visage, le corps et le cuir chevelu, et laisse un film protecteur.",
    "Appliquer sur peau humide, puis rincer.",
  ]),
  p("bebe-maman", "Change", "Mustela", "Crème change 1 2 3", "100 ml", 99, "tube", "bleu", ["bebe"], [
    "Prévient, soulage et aide à réparer les rougeurs du siège.",
    "Elle isole la peau de bébé de l'humidité à chaque change.",
    "Appliquer une couche épaisse à chaque change sur peau propre et sèche.",
  ]),
  p("bebe-maman", "Hydratation", "Mustela", "Hydra Bébé Lait corps", "300 ml", 129, "pompe", "bleu", ["bebe"], [
    "Hydratation quotidienne de la peau de bébé.",
    "Un lait fluide à l'avocat et au tournesol, qui pénètre vite et facilite le massage.",
    "Appliquer une à deux fois par jour après le bain.",
  ]),
  p("bebe-maman", "Maman", "Mustela", "Maternité Crème prévention vergetures", "150 ml", 239, "tube", "rose", ["peau-seche"], [
    "Accompagne la peau pendant et après la grossesse.",
    "Elle nourrit la peau et améliore son élasticité pour limiter l'apparition des vergetures.",
    "Masser matin et soir sur le ventre, les hanches, les cuisses et la poitrine.",
  ]),

  // Hygiène
  p("hygiene", "Dents", "Elgydium", "Dentifrice Blancheur", "75 ml", 45, "dentifrice", "bleu", [], [
    "Ravive la blancheur naturelle des dents.",
    "Le bicarbonate de sodium polit la surface de l'émail et élimine les colorations du quotidien.",
    "Brosser les dents deux à trois fois par jour pendant deux minutes.",
  ]),
  p("hygiene", "Dents", "Elmex", "Dentifrice anti-caries", "75 ml", 42, "dentifrice", "orange", [], [
    "Protège des caries au quotidien.",
    "Le fluorure d'amines dépose une couche protectrice sur les dents.",
    "Brosser les dents après chaque repas pendant deux minutes.",
  ]),
  p("hygiene", "Déodorants", "Vichy", "Déodorant anti-transpirant 48 h", "50 ml", 89, "bille", "vert", ["peau-sensible"], [
    "Efficacité 48 heures pour les peaux sensibles.",
    "Une bille sans alcool qui régule la transpiration et neutralise les odeurs.",
    "Appliquer sur les aisselles propres et sèches.",
  ], { ancien: 105 }),
  p("hygiene", "Toilette intime", "Saforelle", "Soin lavant doux", "250 ml", 95, "flacon", "rose", ["peau-sensible"], [
    "Toilette intime et corporelle des peaux sensibles.",
    "Une base lavante sans savon à l'extrait de bardane, qui apaise les irritations.",
    "Appliquer en usage externe, puis rincer abondamment.",
  ]),

  // Compléments
  p("complements", "Vitamines et minéraux", "Solgar", "Vitamine D3 1000 UI", "100 gélules", 139, "pilulier", "sable", [], [
    "Vitamine D3 en petites gélules, une par jour.",
    "La vitamine D contribue au maintien d'une ossature normale et au fonctionnement normal du système immunitaire.",
    "Une gélule par jour au cours d'un repas. Demander conseil en cas de grossesse ou de traitement.",
  ]),
  p("complements", "Vitamines et minéraux", "Arkopharma", "Magnésium marin", "40 gélules", 79, "boite", "vert", [], [
    "Une cure de magnésium d'origine marine.",
    "Le magnésium contribue à réduire la fatigue et au fonctionnement normal du système nerveux.",
    "Deux gélules par jour avec un grand verre d'eau. Demander conseil en cas de traitement.",
  ]),
  p("complements", "Cheveux et ongles", "Ducray", "Anacaps Expert", "30 gélules", 229, "boite", "vert", ["cheveux"], [
    "Complément pour les cheveux et les ongles fragilisés.",
    "Il associe vitamines, minéraux et acides aminés pour accompagner la croissance du cheveu.",
    "Une gélule par jour au petit-déjeuner, en cure de trois mois.",
  ], { ancien: 255 }),
];
