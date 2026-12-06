/* Généré par scripts/gen-meca-meta.mjs — ne pas modifier à la main */
export const MECA_META = [
 {
  "id": "mini-etau",
  "name": "Mini-étau",
  "full": "Mini-étau (étau de modéliste)",
  "fg": "Maintenir en position une ou plusieurs pièces (collage, perçage…)",
  "desc": "Petit étau de modéliste : en tournant la tête (7), la tige filetée (6) fait avancer le mors mobile (3).",
  "echelle": "2 : 1",
  "cut": true,
  "seq": true,
  "support": "2",
  "noNomen": false,
  "nomen": [
   [
    "1",
    1,
    "Vis sans tête HC, M4-10",
    "Acier",
    "#3F4A6B"
   ],
   [
    "2",
    1,
    "Mors fixe",
    "Acier",
    "#2F6BFF"
   ],
   [
    "3",
    1,
    "Mors mobile",
    "Acier",
    "#FF4D5E"
   ],
   [
    "4",
    1,
    "Plaque",
    "Acier",
    "#1FBF75"
   ],
   [
    "5",
    2,
    "Vis à tête fendue, M3-10",
    "Acier",
    "#FFB020"
   ],
   [
    "6",
    1,
    "Tige filetée M6",
    "Acier",
    "#9AA7B8"
   ],
   [
    "7",
    1,
    "Tête de la vis",
    "Acier",
    "#8B5CF6"
   ],
   [
    "8",
    1,
    "Goupille 2×14",
    "Acier",
    "#14B8C4"
   ]
  ],
  "demontage": [
   [
    "Dévisser la vis sans tête (1)",
    "Visser la vis sans tête (1)",
    "Clé à six pans"
   ],
   [
    "Chasser la goupille (8)",
    "Mettre la goupille (8)",
    "Chasse-goupille + marteau"
   ],
   [
    "Retirer la tête (7)",
    "Emmancher la tête (7) sur la tige (6)",
    "À la main"
   ],
   [
    "Dévisser la tige filetée (6)",
    "Visser la tige filetée (6) dans le mors mobile (3)",
    "À la main"
   ],
   [
    "Dévisser les deux vis (5)",
    "Visser les deux vis (5)",
    "Tournevis plat"
   ],
   [
    "Retirer la plaque (4)",
    "Placer la plaque (4) sous le mors mobile",
    "À la main"
   ],
   [
    "Faire glisser le mors mobile (3) hors de la rainure",
    "Engager le mors mobile (3) dans la rainure du mors fixe (2)",
    "À la main"
   ]
  ]
 },
 {
  "id": "etau-serrage",
  "name": "Étau de serrage",
  "full": "Étau de serrage (machine-outil)",
  "fg": "Maintenir les pièces afin de les usiner",
  "desc": "Étau fixé sur la table d'une machine-outil : le levier (4) fait tourner la vis (3) qui pousse le mors (2).",
  "echelle": "1 : 2",
  "cut": true,
  "seq": true,
  "support": "1",
  "noNomen": false,
  "nomen": [
   [
    "1",
    1,
    "Socle",
    "Fonte",
    "#1FBF75"
   ],
   [
    "2",
    1,
    "Mors",
    "Fonte",
    "#FF4D5E"
   ],
   [
    "3",
    1,
    "Vis de manœuvre",
    "Acier",
    "#9AA7B8"
   ],
   [
    "4",
    1,
    "Levier",
    "Acier",
    "#8B5CF6"
   ],
   [
    "5",
    1,
    "Axe",
    "Acier",
    "#FFB020"
   ],
   [
    "6",
    1,
    "Goupille",
    "Acier",
    "#14B8C4"
   ]
  ],
  "demontage": [
   [
    "Chasser la goupille (6)",
    "Mettre la goupille (6) : la vis est liée au mors",
    "Pointeau + maillet"
   ],
   [
    "Dévisser la vis (3) avec le levier (4) et l'axe (5) : le sous-ensemble SE sort",
    "Visser le sous-ensemble SE (3, 4, 5) dans le socle (1)",
    "À la main (on manœuvre le levier)"
   ],
   [
    "Retirer le mors (2)",
    "Poser le mors (2) sur le socle (1)",
    "À la main"
   ],
   [
    "Chasser l'axe (5)",
    "Mettre l'axe (5) : le levier est retenu",
    "Une pince"
   ],
   [
    "Retirer le levier (4) de la vis (3)",
    "Passer le levier (4) dans la tête de la vis (3)",
    "À la main"
   ]
  ]
 },
 {
  "id": "etau-bricolage",
  "name": "Étau de bricolage",
  "full": "Étau de bricolage (à mors parallèles)",
  "fg": "Immobiliser des pièces entre ses deux mors",
  "desc": "Il se fixe temporairement sur le bord d'une table grâce à la vis de fixation (11). Le levier (2) fait tourner la vis de manœuvre (1).",
  "echelle": "1 : 2",
  "cut": true,
  "seq": true,
  "support": "3",
  "noNomen": false,
  "nomen": [
   [
    "1",
    1,
    "Vis de manœuvre",
    "Acier C35",
    "#9AA7B8"
   ],
   [
    "2",
    1,
    "Levier de manœuvre",
    "Acier C30",
    "#8B5CF6"
   ],
   [
    "3",
    1,
    "Mors fixe",
    "Fonte EN-GJL 250",
    "#2F6BFF"
   ],
   [
    "4",
    4,
    "Vis à tête fraisée",
    "Acier C35",
    "#FFB020"
   ],
   [
    "5",
    2,
    "Plaquette de serrage",
    "Acier C55",
    "#FF6FB5"
   ],
   [
    "6",
    1,
    "Mors mobile",
    "Fonte EN-GJL 250",
    "#FF4D5E"
   ],
   [
    "7",
    2,
    "Tige de guidage",
    "Acier C50",
    "#C3CCD8"
   ],
   [
    "8",
    1,
    "Rondelle",
    "Acier S275",
    "#14B8C4"
   ],
   [
    "9",
    2,
    "Embout",
    "Acier S275",
    "#FF8A1F"
   ],
   [
    "10",
    1,
    "Cuvette",
    "Acier C50",
    "#1FBF75"
   ],
   [
    "11",
    1,
    "Vis de fixation",
    "Acier C50",
    "#6B7A90"
   ],
   [
    "12",
    1,
    "Tige de manœuvre",
    "Acier C30",
    "#8B5CF6"
   ]
  ],
  "demontage": [
   [
    "Dévisser la vis de fixation (11) avec la cuvette (10) et la tige (12)",
    "Visser la vis de fixation (11) avec la cuvette (10) et la tige (12)",
    "À la main (tige 12)"
   ],
   [
    "Enlever les embouts (9)",
    "Mettre les embouts (9)",
    "Une pince"
   ],
   [
    "Retirer le levier de manœuvre (2)",
    "Passer le levier (2) dans la tête de la vis (1)",
    "À la main"
   ],
   [
    "Dévisser la vis (1) : le mors mobile (6) sort avec ses tiges (7)",
    "Visser la vis (1) : le mors mobile (6) s'approche",
    "À la main"
   ],
   [
    "Retirer la rondelle (8) et la vis (1)",
    "Mettre la vis (1) dans le mors mobile et river la rondelle (8)",
    "Marteau"
   ],
   [
    "Chasser les tiges de guidage (7)",
    "Emmancher les tiges de guidage (7) dans le mors mobile (6)",
    "Chasse-goupille + marteau"
   ],
   [
    "Dévisser les vis à tête fraisée (4)",
    "Visser les 4 vis à tête fraisée (4)",
    "Tournevis"
   ],
   [
    "Retirer les plaquettes de serrage (5)",
    "Placer les plaquettes de serrage (5) sur les mors",
    "À la main"
   ]
  ]
 },
 {
  "id": "ve-reglable",
  "name": "Vé réglable",
  "full": "Vé réglable",
  "fg": "Positionner un arbre cylindrique à une hauteur déterminée",
  "desc": "Il se fixe sur la table d'une machine. En tournant la vis (2), le guide (3) glisse et fait monter ou descendre le vé (4).",
  "echelle": "1 : 2",
  "cut": true,
  "seq": true,
  "support": "1",
  "noNomen": false,
  "nomen": [
   [
    "1",
    1,
    "Corps",
    "S235",
    "#2F6BFF"
   ],
   [
    "2",
    1,
    "Vis d'entraînement",
    "S235",
    "#9AA7B8"
   ],
   [
    "3",
    1,
    "Guide",
    "E295",
    "#FFB020"
   ],
   [
    "4",
    1,
    "Vé de positionnement",
    "S235",
    "#FF4D5E"
   ],
   [
    "5",
    1,
    "Vis sans tête",
    "Acier",
    "#3F4A6B"
   ],
   [
    "6",
    1,
    "Écrou",
    "Acier",
    "#14B8C4"
   ]
  ],
  "demontage": [
   [
    "Dévisser l'écrou (6)",
    "Visser l'écrou (6) au bout de la vis",
    "Clé plate"
   ],
   [
    "Dévisser la vis sans tête (5)",
    "Visser la vis sans tête (5)",
    "Clé à six pans"
   ],
   [
    "Dévisser et retirer la vis d'entraînement (2)",
    "Engager la vis (2) dans le corps et le guide",
    "À la main"
   ],
   [
    "Retirer le vé (4)",
    "Poser le vé (4) sur le guide",
    "À la main"
   ],
   [
    "Retirer le guide (3)",
    "Placer le guide (3) dans le corps",
    "À la main"
   ]
  ]
 },
 {
  "id": "pied-coulisse",
  "name": "Pied à coulisse",
  "full": "Pied à coulisse au 1/20",
  "fg": "Mesurer des dimensions (cotes extérieures, diamètres, profondeurs)",
  "desc": "Instrument de mesure : le vernier (2) glisse sur la règle graduée (1). On lit les millimètres sur la règle et les vingtièmes sur le vernier.",
  "echelle": "1 : 1",
  "cut": false,
  "seq": true,
  "support": "1",
  "noNomen": false,
  "nomen": [
   [
    "1",
    1,
    "Règle graduée",
    "Acier inoxydable",
    "#C3CCD8"
   ],
   [
    "2",
    1,
    "Vernier",
    "Acier inoxydable",
    "#2F6BFF"
   ],
   [
    "3",
    1,
    "Vis de blocage",
    "Acier",
    "#FF4D5E"
   ],
   [
    "4",
    1,
    "Cale",
    "Acier",
    "#1FBF75"
   ],
   [
    "5",
    1,
    "Vis",
    "Acier",
    "#FFB020"
   ],
   [
    "6",
    1,
    "Vis",
    "Acier",
    "#FF8A1F"
   ]
  ],
  "demontage": [
   [
    "Dévisser la vis de blocage (3)",
    "Visser la vis de blocage (3)",
    "À la main"
   ],
   [
    "Dévisser la vis (5)",
    "Visser la vis (5)",
    "Petit tournevis"
   ],
   [
    "Dévisser la vis (6)",
    "Visser la vis (6)",
    "Petit tournevis"
   ],
   [
    "Faire glisser le vernier (2) hors de la règle",
    "Engager le vernier (2) (avec la cale 4) sur la règle (1)",
    "À la main"
   ],
   [
    "Retirer la cale (4) du vernier",
    "Mettre la cale (4) dans le vernier (2)",
    "À la main"
   ]
  ]
 },
 {
  "id": "dispositif-serrage",
  "name": "Dispositif de serrage",
  "full": "Dispositif de serrage (bride pivotante)",
  "fg": "Bloquer une pièce afin de la percer",
  "desc": "La rotation de la vis (4) par la manette (1) fait avancer le coulisseau (5) : le galet (6) soulève la bride (11) qui pivote autour de l'axe (10) et serre la pièce.",
  "echelle": "1 : 1",
  "cut": true,
  "seq": true,
  "support": "2",
  "noNomen": false,
  "nomen": [
   [
    "1",
    1,
    "Manette",
    "Acier",
    "#8B5CF6"
   ],
   [
    "2",
    1,
    "Support",
    "Fonte",
    "#2F6BFF"
   ],
   [
    "3",
    1,
    "Anneau élastique pour arbre 14×2",
    "Acier",
    "#FF6FB5"
   ],
   [
    "4",
    1,
    "Vis de manœuvre",
    "Acier",
    "#9AA7B8"
   ],
   [
    "5",
    1,
    "Coulisseau",
    "Acier",
    "#FF4D5E"
   ],
   [
    "6",
    1,
    "Galet",
    "Acier",
    "#FFB020"
   ],
   [
    "7",
    1,
    "Axe",
    "Acier",
    "#C3CCD8"
   ],
   [
    "8",
    1,
    "Rondelle",
    "Acier",
    "#14B8C4"
   ],
   [
    "9",
    1,
    "Chape",
    "Acier",
    "#1FBF75"
   ],
   [
    "10",
    1,
    "Axe",
    "Acier",
    "#C3CCD8"
   ],
   [
    "11",
    1,
    "Bride",
    "Acier",
    "#FF8A1F"
   ],
   [
    "12",
    1,
    "Anneau élastique pour arbre 10×1",
    "Acier",
    "#FF6FB5"
   ],
   [
    "13",
    1,
    "Anneau élastique pour arbre 10×1",
    "Acier",
    "#FF6FB5"
   ]
  ],
  "demontage": [
   [
    "Enlever l'anneau élastique (12)",
    "Mettre l'anneau élastique (12)",
    "Pince à circlips"
   ],
   [
    "Chasser l'axe (10)",
    "Mettre l'axe (10) : la bride pivote dans la chape",
    "Chasse-goupille + marteau"
   ],
   [
    "Retirer la bride (11)",
    "Placer la bride (11) dans la chape (9)",
    "À la main"
   ],
   [
    "Dévisser la chape (9) et enlever la rondelle (8)",
    "Mettre la rondelle (8) et visser la chape (9)",
    "Clé plate"
   ],
   [
    "Enlever l'anneau élastique (3)",
    "Mettre l'anneau élastique (3) sur la vis",
    "Pince à circlips"
   ],
   [
    "Dévisser la vis (4) avec la manette (1)",
    "Engager la vis (4) dans le support et la visser dans le coulisseau",
    "À la main (manette)"
   ],
   [
    "Sortir le coulisseau (5) avec le galet (6)",
    "Placer le coulisseau (5) équipé entre les glissières",
    "À la main"
   ],
   [
    "Enlever l'anneau (13) et chasser l'axe (7)",
    "Mettre l'axe (7) et l'anneau (13)",
    "Pince à circlips + chasse-goupille"
   ],
   [
    "Retirer le galet (6)",
    "Placer le galet (6) dans le coulisseau",
    "À la main"
   ]
  ]
 },
 {
  "id": "retroprojecteur",
  "name": "Rétroprojecteur",
  "full": "Rétroprojecteur",
  "fg": "Projeter et agrandir les informations sur écran",
  "desc": "Un ensemble d'éléments bien organisés : la lampe, la lentille, le miroir et le bouton travaillent ensemble pour projeter et agrandir l'information du transparent.",
  "echelle": "—",
  "cut": false,
  "seq": false,
  "support": null,
  "noNomen": true,
  "nomen": [
   [
    "1",
    1,
    "Boîte de lumière",
    "",
    "#3F4A6B"
   ],
   [
    "2",
    1,
    "Lampe",
    "",
    "#FFD45C"
   ],
   [
    "3",
    1,
    "Plateau vitré (lentille de Fresnel)",
    "",
    "#9FD9FF"
   ],
   [
    "4",
    1,
    "Bras (support de la tête)",
    "",
    "#6B7A90"
   ],
   [
    "5",
    1,
    "Bouton de réglage",
    "",
    "#1FBF75"
   ],
   [
    "6",
    1,
    "Tête de projection : lentille",
    "",
    "#2F6BFF"
   ],
   [
    "7",
    1,
    "Tête de projection : miroir",
    "",
    "#C3E3FF"
   ],
   [
    "8",
    1,
    "Bouton de mise en marche",
    "",
    "#FF4D5E"
   ],
   [
    "9",
    1,
    "Cordon d'alimentation",
    "",
    "#16203a"
   ]
  ],
  "demontage": null
 }
];
