/* Technologie · 1re année · Devoir de synthèse 1
   Thème 1 : analyse fonctionnelle (CD1.1, CD3.1)
   Thème 2 : lecture d'un dessin d'ensemble · graphe de montage et de démontage (CD2.1) · dessin de définition (CD3.3)
   Tout le texte du cours est repris ici. Les animations « dessin » viennent de widgets/techno*.js,
   les mécanismes 3D de three/mecaModels.js (étape « meca »). */

const L = (title, html, extra = {}) => ({ t: 'learn', title, html, ...extra });
const Q = (q, a, e) => ({ t: 'qcm', q, a, e });
const TF = (q, ok, e) => ({ t: 'tf', q, ok, e });
const F = (front, back) => ({ t: 'flash', front, back });
const FILL = (q, a, hint) => ({ t: 'fill', q, a, hint });
const MECA = (model, title, html, start, cta) => ({ t: 'meca', model, title, html, start, cta });
const EX = (w, q, hint, wo, extra = {}) => ({ t: 'labels', w, q, hint, wo, kind: 'Exercice', ...extra });

/* ---------- QCM « devoir » : une ou deux réponses exactes (* = exacte) ---------- */
const M = (id, tag, q, opts, e) => ({ id, tag, q, o: opts.map((x) => x.replace(/^\*/, '')), ok: opts.map((x, i) => (x.startsWith('*') ? i : -1)).filter((i) => i >= 0), e });

export const qcmDS = [
  /* analyse fonctionnelle */
  M('t1', 'af', 'Un système technique est :', ['*un ensemble d\'éléments bien organisés', '*organisé en fonction d\'un but à atteindre', 'un objet unique sans fonction', 'le dessin d\'un mécanisme'], 'Définition : un ensemble d\'éléments bien organisés en fonction d\'un but à atteindre.'),
  M('t2', 'af', 'La frontière d\'étude :', ['*est une limite fictive', '*distingue le système de son environnement', 'est une pièce du système', 'contient l\'énergie électrique'], 'Elle inclut les éléments humains et matériels nécessaires au fonctionnement.'),
  M('t3', 'af', 'Pour le rétroprojecteur, sont À L\'INTÉRIEUR de la frontière d\'étude :', ['*l\'opérateur', '*l\'écran', 'l\'énergie électrique', 'les informations sur transparents'], 'Dedans : opérateur, rétroprojecteur, support, écran. Dehors : énergie, informations, réglage.'),
  M('t4', 'af', 'La fonction globale :', ['*s\'exprime par un verbe d\'action à l\'infinitif', '*définit la transformation de la matière d\'œuvre', 's\'exprime par un nom', 'est une sortie secondaire'], 'Elle transforme la MO d\'un état initial donné à un état final souhaité.'),
  M('t5', 'af', 'La fonction globale d\'une machine à laver est :', ['*laver le linge', 'linge propre', 'le lavage', 'l\'énergie électrique'], '« Linge propre » = MOS ; « lavage » = valeur ajoutée.'),
  M('t6', 'af', 'La matière d\'œuvre du rétroprojecteur :', ['*est de nature information', '*entre sous forme d\'informations sur transparents', 'est de nature matière', 'est de nature énergie'], 'MOE : informations sur transparents → MOS : informations projetées et agrandies sur écran.'),
  M('t7', 'af', 'Pour l\'éolienne :', ['*la MOE est l\'énergie éolienne (le vent)', '*la MOS est l\'énergie électrique', 'la MO est de nature matière', 'la valeur ajoutée est le bruit'], 'Nature : énergie. Valeur ajoutée : la transformation de l\'énergie.'),
  M('t8', 'af', 'Pour le sèche-cheveux :', ['*la MOE est « cheveux mouillés »', '*la MO est de nature matière', 'la MOS est « chaleur »', 'la fonction globale est « séchage »'], 'MOS : cheveux secs. FG : sécher les cheveux.'),
  M('t9', 'af', 'La valeur ajoutée :', ['*est la modification des caractéristiques de la MO', '*se trouve en comparant la MOE et la MOS', 'est une donnée de contrôle', 'est une nuisance'], 'MOE + VA = MOS (pièce non percée + perçage = pièce percée).'),
  M('t10', 'af', 'La valeur ajoutée du rétroprojecteur est :', ['*la projection et l\'agrandissement', 'l\'écran', 'la chaleur', 'l\'énergie électrique'], 'Ce qui a changé entre la MOE et la MOS.'),
  M('t11', 'af', 'Les données de contrôle :', ['*permettent d\'enclencher le fonctionnement', '*permettent de modifier le fonctionnement', 'sont des sorties du système', 'sont la valeur ajoutée'], 'W, C, R, E.'),
  M('t12', 'af', 'La contrainte « C » désigne :', ['*la configuration', '*le programme', 'l\'énergie', 'l\'opérateur'], 'C = configuration (programme).'),
  M('t13', 'af', 'Régler la température ou le temps, c\'est une contrainte :', ['*de réglage', '*notée R', 'd\'exploitation', 'notée W'], 'R = réglage (temps, température, vitesse, position).'),
  M('t14', 'af', 'La contrainte « E » :', ['*est la contrainte d\'exploitation', '*correspond à l\'opérateur', 'est l\'énergie électrique', 'est le programme'], 'E = exploitation (opérateur).'),
  M('t15', 'af', '« Wp » désigne :', ['*l\'énergie pneumatique', '*une contrainte d\'énergie', 'l\'énergie électrique', 'une contrainte de réglage'], 'We électrique, Wp pneumatique, Wm mécanique.'),
  M('t16', 'af', 'Les sorties secondaires :', ['*sont non productrices de valeur ajoutée', '*peuvent être des nuisances (bruit, chaleur…)', 'sont la MOS', 'sont des données de contrôle'], 'Ce sont des informations (signalisation, sonore) ou des nuisances.'),
  M('t17', 'af', 'Dans l\'actigramme A-0 :', ['*les données de contrôle arrivent par le haut', '*la MOE entre par la gauche', 'la MOS sort par le bas', 'le support est en haut'], 'Le support (processeur matériel) est en bas ; MOS et SS à droite.'),
  M('t18', 'af', 'Tout système est caractérisé par :', ['*une frontière d\'étude et une fonction globale', '*une matière d\'œuvre et une valeur ajoutée', 'un format A4', 'une nomenclature'], 'Et aussi : des données de contrôle et des sorties secondaires (6 caractéristiques).'),
  M('t19', 'af', 'Pour le mini-étau :', ['*la FG est « maintenir en position »', '*la MOE est « pièce non maintenue »', 'la MOS est « bruit »', 'la MO est de nature information'], 'MOS : pièce maintenue.'),
  M('t20', 'af', 'Pour l\'ascenseur d\'immeuble :', ['*la MOE est la charge à l\'étage de départ', '*la MOS est la charge à l\'étage d\'arrivée', 'la FG est « monter l\'immeuble »', 'le bruit est une donnée de contrôle'], 'FG : se déplacer (déplacer la charge). SS : bruit, signalisation.'),
  /* dessin d'ensemble */
  M('t21', 'de', 'Le dessin d\'ensemble :', ['*regroupe toutes les pièces d\'un mécanisme', '*montre la disposition relative et la forme des pièces', 'représente une seule pièce cotée', 'est un schéma électrique'], 'Il donne aussi des idées générales sur le fonctionnement.'),
  M('t22', 'de', 'Les formats normalisés :', ['*vont de A0 à A4', '*A0 a une surface de 1 m²', 'A4 est le plus grand', 'A5 est le format du cartouche'], 'A0, A1, A2, A3, A4 : chaque format est la moitié du précédent.'),
  M('t23', 'de', 'Le cartouche :', ['*est dessiné généralement en bas du format', '*permet l\'identification et l\'exploitation du document', 'donne la liste des pièces', 'se trouve en haut de la feuille'], 'La liste des pièces, c\'est la nomenclature.'),
  M('t24', 'de', 'Dans le cartouche, on trouve :', ['*l\'échelle', '*le titre du dessin', 'la matière de chaque pièce', 'le nombre de chaque pièce'], 'Matière et nombre sont dans la nomenclature.'),
  M('t25', 'de', 'La nomenclature précise pour chaque pièce :', ['*le repère et le nombre', '*la désignation et la matière', 'l\'échelle', 'le format'], 'Et les éventuelles observations.'),
  M('t26', 'de', 'La nomenclature :', ['*se lit de bas en haut', '*est placée juste au-dessus du cartouche', 'se lit de haut en bas', 'est placée sous le cartouche'], 'Le repère 1 est en bas.'),
  M('t27', 'de', 'Une échelle 1:2 :', ['*est une échelle de réduction', '*donne un dessin 2 fois plus petit que l\'objet', 'est une échelle d\'agrandissement', 'est la vraie grandeur'], '2:1 = agrandissement ; 1:1 = vraie grandeur.'),
  M('t28', 'de', 'Une vis à tête fendue se manœuvre avec :', ['*un tournevis', 'une clé plate', 'une clé à six pans', 'la main'], 'La fente reçoit la lame du tournevis.'),
  M('t29', 'de', 'Une vis sans tête HC (hexagonale creuse) se manœuvre avec :', ['*une clé à six pans', 'un tournevis', 'une clé à pipe', 'une pince'], 'HC = six pans creux.'),
  M('t30', 'de', 'Une vis à tête hexagonale (H) se manœuvre avec :', ['*une clé plate', '*une clé à pipe', 'un tournevis', 'une clé à six pans'], 'Ou une clé à œil.'),
  M('t31', 'de', 'Étau de bricolage : le rôle des vis à tête fraisée est :', ['*d\'encastrer (fixer) les plaquettes de serrage sur les mors', 'de guider le mors mobile', 'de fixer l\'étau sur la table', 'de manœuvrer le mors mobile'], 'L\'étau se fixe sur la table grâce à la vis de fixation.'),
  M('t32', 'de', 'Mini-étau : la goupille :', ['*lie la tête de la vis à la tige filetée', '*fait tourner ensemble la tête et la tige filetée', 'guide le mors mobile', 'se manœuvre avec un tournevis'], 'Le rôle d\'une goupille : lier deux pièces.'),
  M('t33', 'de', 'Mini-étau : quand on tourne la tête de la vis :', ['*le mouvement d\'entrée est une rotation', '*le mors mobile se déplace en translation', 'le mors fixe se déplace', 'le mouvement de sortie est une rotation'], 'Entrée : rotation ; sortie : translation du mors mobile.'),
  /* graphes */
  M('t34', 'gr', 'Le graphe de montage :', ['*est un outil graphique de description de l\'assemblage', '*a l\'ordre de montage sur l\'abscisse', 'a l\'ordre de montage sur l\'ordonnée', 'remplace la nomenclature'], 'Sur l\'ordonnée : les composants nécessaires à l\'assemblage.'),
  M('t35', 'gr', 'Dans un graphe de montage, le support de montage :', ['*est tracé en trait continu fort', '*est le composant sur lequel on monte les autres', 'est toujours la plus petite pièce', 'est tracé en pointillés'], 'Principe, étape 3 : préciser le support en traçant sa ligne en trait fort.'),
  M('t36', 'gr', 'Étau de serrage : le sous-ensemble SE :', ['*est formé par la vis de manœuvre, le levier et l\'axe', '*se démonte d\'un seul bloc (on le dévisse)', 'est formé par le socle et le mors', 'est le support de l\'ensemble'], 'L\'ensemble E = le support (le socle) + le sous-ensemble SE + le mors + la goupille.'),
  M('t37', 'gr', 'Étau de serrage : l\'ordre de démontage validé est :', ['*goupille → SE → axe → levier → mors → socle', 'axe → levier → goupille → vis → mors → socle', 'socle → mors → vis → levier → axe → goupille', 'mors → goupille → SE → axe → levier → socle'], 'On ne peut pas enlever l\'axe en premier : il faut d\'abord chasser la goupille, puis dévisser tout le sous-ensemble SE.'),
  M('t38', 'gr', 'Étau de serrage : pour enlever la goupille, on utilise :', ['*un pointeau', '*un maillet', 'une clé à six pans', 'un tournevis'], 'Puis une pince pour l\'axe.'),
  M('t39', 'gr', 'Le graphe de démontage :', ['*est la succession logique des opérations pour séparer les pièces', '*s\'établit après consultation des dessins ou en observant le mécanisme', 'est l\'ordre de fabrication des pièces', 'se lit de droite à gauche seulement'], 'On utilise le plan de démontage s\'il existe.'),
  M('t40', 'gr', 'Vé réglable :', ['*le mouvement d\'entrée est une rotation', '*le mouvement de sortie est une translation', 'le mouvement d\'entrée est une translation', 'le vé de positionnement tourne'], 'On tourne la vis d\'entraînement ; le vé de positionnement monte ou descend.'),
  M('t41', 'gr', 'Vé réglable : l\'ordre de montage est :', ['*corps → guide → vé → vis d\'entraînement → vis sans tête → écrou', 'écrou → vis sans tête → vis d\'entraînement → vé → guide → corps', 'corps → vis d\'entraînement → guide → vé → vis sans tête → écrou', 'vis d\'entraînement → corps → guide → vé → vis sans tête → écrou'], 'Le corps est le support : on commence par lui.'),
  M('t42', 'gr', 'Pied à coulisse : l\'ordre de démontage est :', ['*vis de blocage → les deux vis → vernier → cale → règle', 'règle → vernier → cale → les deux vis → vis de blocage', 'cale → vernier → règle → les deux vis → vis de blocage', 'vis de blocage → vernier → règle → cale → les deux vis'], 'Montage : règle graduée (support) → vernier → cale → les deux vis → vis de blocage.'),
  /* dessin de définition */
  M('t43', 'dd', 'En projection européenne, la vue de droite D se place :', ['*à gauche de la vue de face', 'à droite de la vue de face', 'sous la vue de face', 'au-dessus de la vue de face'], 'Elle se projette sur la paroi opposée à l\'œil.'),
  M('t44', 'dd', 'La vue de dessus H se place :', ['*sous la vue de face', 'au-dessus de la vue de face', 'à gauche', 'à droite'], 'Et la vue de gauche G se place à droite de F.'),
  M('t45', 'dd', 'La vue de face et la vue de dessus ont :', ['*la même longueur', '*leurs détails alignés verticalement (lignes de rappel)', 'la même hauteur', 'la même profondeur'], 'F et D ont la même hauteur ; D et H la même profondeur (droite à 45°).'),
  M('t46', 'dd', 'Une arête cachée se représente en :', ['*trait interrompu fin', 'trait continu fort', 'trait mixte fin', 'trait continu fin'], 'Les arêtes vues : trait continu fort.'),
  M('t47', 'dd', 'Un axe de trou se représente en :', ['*trait mixte fin', 'trait interrompu fin', 'trait continu fort', 'il ne se dessine pas'], 'Trait mixte fin (trait-point).'),
  M('t48', 'dd', 'Dans une coupe simple :', ['*la matière coupée est hachurée', '*on ne dessine plus les traits cachés', 'les hachures sont en trait fort', 'on dessine tout en pointillés'], 'Hachures : traits fins inclinés à 45°.'),
  M('t49', 'dd', 'La vue en coupe A-A :', ['*porte le nom « A-A »', '*correspond au plan de coupe indiqué par des flèches A', 'n\'a pas de hachures', 'montre les traits cachés'], 'Le plan est indiqué sur une autre vue par un trait mixte, des flèches et des lettres.'),
  M('t50', 'dd', 'Représentation d\'un filetage (vis) :', ['*le sommet des filets en trait fort', '*le fond des filets en trait continu fin', 'le sommet en trait fin', 'le fond en trait interrompu'], 'La normalisation est internationale (ISO).'),
  M('t51', 'dd', 'Vu de bout, un filetage se représente par :', ['*un cercle en trait fort et ¾ de cercle en trait fin', 'deux cercles en trait fort', 'un seul cercle en pointillés', 'un hexagone'], 'Le ¾ de cercle fin représente le fond des filets.'),
  M('t52', 'dd', 'Le taraudage :', ['*est un filetage intérieur (écrou)', '*est souvent représenté en coupe', 'est toujours débouchant', 'est le filet d\'une vis'], 'Il est débouchant ou borgne.'),
  M('t53', 'dd', 'Un taraudage borgne :', ['*ne traverse pas la pièce', '*se termine par le cône du foret', 'traverse toute la pièce', 'n\'a pas de hachures en coupe'], 'Le débouchant traverse toute la pièce.'),
  M('t54', 'dd', 'La cotation d\'encombrement donne :', ['*la longueur, la hauteur et la largeur hors tout', '*les dimensions maximales de la pièce', 'le diamètre des trous', 'l\'échelle du dessin'], 'Encombrement = dimensions maximales.')
];
const D = (id) => ({ t: 'qcm2', ...qcmDS.find((x) => x.id === id) });

export const units = [
  /* =================== THÈME 1 : ANALYSE FONCTIONNELLE =================== */
  {
    id: 'af', title: 'Analyse fonctionnelle', sub: 'Thème 1 · Le système technique', color: '#8B5CF6', dark: '#6D3FE0',
    lessons: [
      {
        id: 'f1', title: 'Un système technique', icon: 'cube', desc: 'Le rétroprojecteur : projeter et agrandir.',
        steps: [
          L('Analyse fonctionnelle d\'un système technique', '<p class="tw-comp"><b>CD1.1</b> : Étudier le fonctionnement d\'un objet ou système technique.<br><b>CD3.1</b> : Modéliser le comportement fonctionnel d\'un objet ou système technique.</p><p><b>I – Mise en situation.</b> Exemple introductif : le <b>rétroprojecteur</b>.</p><p>Le système technique rétroprojecteur est l\'association de plusieurs éléments utilisés pour <b class="r">projeter</b> et <b class="r">agrandir</b> les informations.</p>', { w: 'retro', pingo: 'Avance étape par étape : allume la lampe !' }),
          MECA('retroprojecteur', 'Le rétroprojecteur en 3D', '<p>Tête de projection (miroir + lentille), réglage, boîte de lumière, bouton de mise en marche : lance le <b>fonctionnement</b> pour voir l\'image projetée et agrandie.</p>', 'use', 'Voir le rétroprojecteur fonctionner'),
          L('Définition', '<p><b>II – Définition et caractéristiques.</b></p><p class="big-c">Un système technique est un ensemble d\'<b class="r">éléments</b> bien organisés en fonction d\'un <b class="r">but</b> à atteindre.</p>'),
          FILL('Un système technique est un ensemble d\'___ bien organisés en fonction d\'un but à atteindre.', ['éléments', 'elements']),
          Q('Le rétroprojecteur sert à…', ['Projeter et agrandir les informations', 'Écrire les informations', 'Imprimer des transparents', 'Éclairer la classe'], 'Projeter et agrandir.'),
          F('Un système technique, c\'est quoi en gros ?', 'Plusieurs éléments organisés ensemble pour atteindre un but (ex. le rétroprojecteur : projeter et agrandir).'),
          D('t1')
        ]
      },
      {
        id: 'f2', title: 'La frontière d\'étude', icon: 'target', desc: 'Qui est dedans, qui est dehors ?',
        steps: [
          L('2-1) La frontière d\'étude', '<p><b>Question :</b> Représenter la frontière du système rétroprojecteur.</p>', { w: 'frontiere' }),
          L('Définition', '<p class="big-c">C\'est une <b class="r">limite</b> fictive qui permet de distinguer le système de son <b>environnement</b>.</p><p>Elle inclut les éléments <b class="r">humains</b> et <b class="r">matériels</b> nécessaires au fonctionnement de ce système.</p>', { pingo: 'Piège classique : l\'opérateur est DANS la frontière !' }),
          { t: 'sort', q: 'Rétroprojecteur : range chaque élément', groups: { in: 'Dans la frontière', out: 'Hors de la frontière' }, items: [['Opérateur', 'in'], ['Rétroprojecteur (miroir, lentille, bouton, cordon…)', 'in'], ['Support', 'in'], ['Écran', 'in'], ['Énergie électrique', 'out'], ['Informations sur transparents', 'out'], ['Informations projetées et agrandies sur écran', 'out'], ['Réglage', 'out']] },
          D('t2'),
          D('t3'),
          FILL('La frontière inclut les éléments humains et ___ nécessaires au fonctionnement.', ['matériels', 'materiels']),
          F('La frontière d\'étude, ça sert à quoi ?', 'À séparer ce qui fait partie du système (le système, l\'opérateur…) de ce qui est autour (énergie, matière d\'œuvre…).')
        ]
      },
      {
        id: 'f3', title: 'Fonction globale et matière d\'œuvre', icon: 'spin', desc: 'Verbe à l\'infinitif · MOE → MOS · 3 natures.',
        steps: [
          L('2-2) La fonction globale', '<p><b>Question :</b> Dans quel but le rétroprojecteur est utilisé ?</p><p>→ <b class="r">Projeter</b> et <b class="r">agrandir</b> les informations sur écran.</p><p class="big-c"><b>Définition :</b> la fonction globale définit la <b>transformation</b> de la matière d\'œuvre d\'un état initial donné à un état final souhaité ; elle est exprimée par un <b class="r">verbe d\'action</b> à l\'infinitif.</p><table class="cmp"><tr><th>Système</th><th>F.G</th></tr><tr><td>Machine à laver</td><td><b>laver</b> (le linge)</td></tr><tr><td>Fer à repasser</td><td><b>repasser</b> (le linge)</td></tr></table>'),
          D('t5'),
          L('2-3) La matière d\'œuvre', '<p><b>Question :</b> Sur quoi agit le rétroprojecteur ?<br>→ <b>Informations sur transparents</b> : on l\'appelle <b class="r">MOE</b>, matière d\'œuvre d\'entrée.</p><p><b>Question :</b> Pour donner quoi ?<br>→ <b>Informations sur écran</b> : on l\'appelle <b class="r">MOS</b>, matière d\'œuvre de sortie.</p><p>La nature de la matière d\'œuvre est : <table class="cmp"><tr><td>Énergie</td><td></td></tr><tr><td>Information</td><td><b>✕</b></td></tr><tr><td>Matière</td><td></td></tr></table></p>'),
          L('Définitions', '<ul><li><b class="r">Matière d\'œuvre à l\'entrée</b> : c\'est le produit (matière), énergie ou l\'information <b>avant</b> l\'action du système.</li><li><b class="r">Matière d\'œuvre à la sortie</b> : c\'est le produit (matière), énergie ou l\'information <b>après</b> l\'action du système.</li></ul><table class="cmp"><tr><th>Système</th><th>MOE</th><th>MOS</th><th>Nature</th></tr><tr><td>Sèche-cheveux</td><td>cheveux mouillés</td><td>cheveux secs</td><td>matière</td></tr><tr><td>Éolienne</td><td>énergie éolienne (vent)</td><td>énergie électrique</td><td>énergie</td></tr></table>'),
          L('Change de système !', '<p>Choisis un système : regarde la MO entrer, être transformée, puis ressortir.</p>', { w: 'systeme' }),
          { t: 'sort', q: 'Quelle est la nature de la matière d\'œuvre ?', groups: { m: 'Matière', e: 'Énergie', i: 'Information' }, items: [['Sèche-cheveux', 'm'], ['Machine à laver', 'm'], ['Mini-étau', 'm'], ['Éolienne', 'e'], ['Rétroprojecteur', 'i'], ['Cafetière', 'm']] },
          D('t6'),
          D('t7'),
          FILL('La fonction globale s\'exprime par un verbe d\'action à l\'___.', ['infinitif']),
          F('MOE, MOS, nature : éolienne ?', 'Énergie du vent → énergie électrique. Nature : <b>énergie</b>.')
        ]
      },
      {
        id: 'f4', title: 'Valeur ajoutée et données de contrôle', icon: 'sparkle', desc: 'MOE + VA = MOS · W, C, R, E.',
        steps: [
          L('2-4) La valeur ajoutée', '<p class="big-c">MOE + V.A = MOS</p><p>Exemple : pièce non percée + <b>perçage</b> = pièce percée.</p><p><b>Question :</b> Quelle est la différence entre la MOE et la MOS du rétroprojecteur ?<br>→ La <b class="r">projection</b> et l\'<b class="r">agrandissement</b>.</p><p><b>Définition :</b> on appelle <b>valeur ajoutée</b> la <b class="r">modification</b> des caractéristiques de la MO après l\'intervention du système.</p><table class="cmp"><tr><th>Système</th><th>Valeur ajoutée</th></tr><tr><td>Machine à laver</td><td>lavage</td></tr><tr><td>Éolienne</td><td>transformation (de l\'énergie)</td></tr></table>'),
          { t: 'pairs', q: 'Relie chaque système à sa valeur ajoutée', pairs: [['Machine à laver', 'Lavage'], ['Éolienne', 'Transformation de l\'énergie'], ['Rétroprojecteur', 'Projection et agrandissement'], ['Perceuse', 'Perçage']] },
          D('t9'),
          L('2-5) Les données de contrôle', '<p><b>Question :</b> Quels sont les paramètres qui modifient le fonctionnement du rétroprojecteur ?<br>→ Énergie, opérateur, réglage…</p><p><b>Définition :</b> on appelle données de contrôle les paramètres qui permettent de <b class="r">modifier</b> ou d\'<b class="r">enclencher</b> le fonctionnement d\'un système.</p>', { w: 'dcontrole' }),
          L('Les 4 lettres à connaître', '<ul><li><b class="r">« W »</b> : contrainte d\'énergie — « We » énergie électrique, « Wp » énergie pneumatique, « Wm » énergie mécanique.</li><li><b class="r">« C »</b> : contrainte de configuration (programme).</li><li><b class="r">« R »</b> : contrainte de réglage (réglage du temps, température, vitesse, position).</li><li><b class="r">« E »</b> : contrainte d\'exploitation (opérateur).</li></ul>'),
          { t: 'pairs', q: 'Machine à laver : relie chaque donnée à sa lettre', pairs: [['Énergie électrique', 'We'], ['Le programme', 'C'], ['Réglage du temps', 'R'], ['L\'opérateur', 'E']] },
          D('t12'),
          D('t13'),
          D('t15'),
          F('Que désigne R ?', 'La contrainte de <b>réglage</b> (temps, température, vitesse, position…).')
        ]
      },
      {
        id: 'f5', title: 'Sorties secondaires et résumé', icon: 'bell', desc: 'Bruit, chaleur, signalisation… et les 6 caractéristiques.',
        steps: [
          L('2-6) Les sorties secondaires', '<p><b>Question :</b> Dégager les sorties non productrices d\'une valeur ajoutée pendant le fonctionnement du rétroprojecteur.<br>→ <b>bruit</b>, <b>chaleur</b>, <b>lumière</b>.</p><p><b>Définition :</b> les sorties secondaires données par le système en fonctionnement sont des sorties <b class="r">non productrices d\'une valeur ajoutée</b>.</p><p>Exemples :</p><ul><li>des <b>informations</b> (signalisation ou sonore) ;</li><li>des <b>nuisances</b> (bruit, déchets, odeur, chaleur…).</li></ul>', { w: 'sorties' }),
          { t: 'sort', q: 'Information ou nuisance ?', groups: { i: 'Information', n: 'Nuisance' }, items: [['Voyant lumineux', 'i'], ['Signal sonore de fin', 'i'], ['Bruit', 'n'], ['Chaleur', 'n'], ['Odeur', 'n'], ['Déchets', 'n']] },
          D('t16'),
          L('Résumé', '<p>Tout système est caractérisé par :</p><ol><li>une <b>frontière d\'étude</b> ;</li><li>une <b>fonction globale</b> ;</li><li>une <b>matière d\'œuvre</b> ;</li><li>une <b>valeur ajoutée</b> ;</li><li>des <b>données de contrôle</b> ;</li><li>des <b>sorties secondaires</b>.</li></ol>', { pingo: 'Moyen mnémo : « Fred Fait Muscler Vingt Dauphins Sportifs » 🐬' }),
          { t: 'pairs', q: 'Relie chaque caractéristique à son indice', pairs: [['Frontière d\'étude', 'Limite fictive'], ['Fonction globale', 'Verbe à l\'infinitif'], ['Valeur ajoutée', 'Modification de la MO'], ['Données de contrôle', 'W, C, R, E'], ['Sorties secondaires', 'Sans valeur ajoutée']] },
          D('t18'),
          F('Les 6 caractéristiques d\'un système ?', 'Frontière d\'étude, fonction globale, matière d\'œuvre, valeur ajoutée, données de contrôle, sorties secondaires.')
        ]
      },
      {
        id: 'f6', title: 'Modéliser : l\'actigramme', icon: 'pen', desc: 'Rétroprojecteur, machine à laver, ascenseur, cafetière.',
        steps: [
          L('II – Modélisation', '<p><b>Définition :</b> un système technique peut être représenté selon un <b class="r">modèle normalisé</b>, pour faciliter son identification et l\'analyse de ses différentes caractéristiques.</p><p>DC (W, R, C, E) en haut · MOE à gauche · <b>F.G</b> dans la boîte · MOS à droite · SS à droite · en bas, le <b>processeur matériel qui intervient</b>.</p>', { w: 'actigramme', pingo: 'Change de système avec les boutons du haut !' }),
          L('Modélisation du rétroprojecteur', '<table class="cmp"><tr><td>DC</td><td>W.e · opérateur · réglage de la position de l\'écriture</td></tr><tr><td>MOE</td><td>information sur transparent</td></tr><tr><td>F.G</td><td><b>projeter et agrandir</b></td></tr><tr><td>MOS</td><td>information sur écran</td></tr><tr><td>SS</td><td>bruit, chaleur</td></tr><tr><td>Support</td><td>rétroprojecteur</td></tr></table>'),
          L('Exemples : machine à laver, ascenseur, cafetière', '<table class="cmp"><tr><th></th><th>Machine à laver</th><th>Ascenseur d\'immeuble</th><th>Cafetière électrique</th></tr><tr><td>DC</td><td>W.e, opérateur, programme, réglage du temps, eau + produits de lavage</td><td>W.e, opérateur, réglage de position des étages</td><td>eau, W.e, opérateur, réglage de température</td></tr><tr><td>MOE</td><td>linge sale</td><td>charge à l\'étage de départ</td><td>poudre de café + eau</td></tr><tr><td>F.G</td><td><b>laver</b></td><td><b>se déplacer</b></td><td><b>préparer</b> (le café)</td></tr><tr><td>MOS</td><td>linge propre</td><td>charge à l\'étage d\'arrivée</td><td>café chaud</td></tr><tr><td>SS</td><td>bruit, signalisation, eau usée</td><td>bruit, signalisation</td><td>bruit, chaleur</td></tr></table><p><b>III – Évaluation :</b> réaliser les activités du manuel d\'activités.</p>'),
          { t: 'sort', q: 'Machine à laver : où va chaque élément de l\'actigramme ?', groups: { moe: 'MOE (gauche)', mos: 'MOS (droite)', dc: 'DC (haut)', ss: 'SS (droite, flèche simple)' }, items: [['Linge sale', 'moe'], ['Linge propre', 'mos'], ['Programme', 'dc'], ['Opérateur', 'dc'], ['Énergie électrique', 'dc'], ['Bruit', 'ss'], ['Eau usée', 'ss']] },
          D('t17'),
          D('t20'),
          { t: 'order', q: 'Construis l\'actigramme dans l\'ordre', items: ['La boîte avec la fonction globale', 'La MOE à gauche', 'La MOS à droite', 'Les données de contrôle en haut', 'Les sorties secondaires à droite', 'Le support en bas'] },
          F('Actigramme : où va chaque élément ?', 'MOE à gauche, MOS à droite, DC en haut, SS à droite sous la MOS, le support en bas, la FG dans la boîte.')
        ]
      },
      { id: 'f7', title: 'Défi : analyse fonctionnelle', icon: 'trophy', boss: true, desc: 'Les 6 caractéristiques et l\'actigramme.', from: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'], tag: 'af', n: 12, sort: true }
    ]
  },

  /* =================== THÈME 2 : LECTURE D'UN DESSIN D'ENSEMBLE =================== */
  {
    id: 'de', title: 'Lecture d\'un dessin d\'ensemble', sub: 'Thème 2 · Leçon 2 · Format, cartouche, nomenclature', color: '#2F6BFF', dark: '#1E4FD6',
    lessons: [
      {
        id: 'e1', title: 'Le dessin d\'ensemble et les formats', icon: 'book', desc: 'Toutes les pièces d\'un mécanisme · A0 → A4.',
        steps: [
          L('Lecture d\'un dessin d\'ensemble', '<p><b>Thème 2 : analyse structurelle et conception.</b></p><p><b>1- Définition :</b> le dessin d\'ensemble est une représentation qui regroupe <b class="r">toutes les pièces</b> d\'un mécanisme. Il représente la <b>disposition relative</b> et la <b>forme</b> des pièces et donne des idées générales sur le <b>fonctionnement</b> du mécanisme.</p>'),
          MECA('etau-bricolage', 'Un mécanisme : l\'étau de bricolage', '<p>Le dessin d\'ensemble montre toutes ces pièces à la fois. Touche une pièce pour voir son nom, puis essaie la <b>coupe</b>.</p>'),
          L('2- Règles de représentation · 2-1 Le format', '<p>Le dessin d\'ensemble est représenté en une ou plusieurs <b>vues</b> avec les détails éventuels, sur un document de <b>format normalisé</b> (A0, A1, A2, A3, A4).</p>', { w: 'formats' }),
          L('Retiens', '<ul><li><b>A0</b> : 1 m² (841 × 1189 mm).</li><li>Chaque format est <b>la moitié</b> du précédent.</li><li><b>A4</b> : 210 × 297 mm.</li><li>Il existe aussi la série B : <b>B0</b> = 1,5 m².</li></ul>'),
          D('t21'),
          D('t22'),
          Q('Quel est le plus petit format normalisé du cours ?', ['A4', 'A0', 'A2', 'A3'], 'A4 = 210 × 297 mm.'),
          F('À quoi sert un dessin d\'ensemble ?', 'À voir toutes les pièces d\'un mécanisme, où elles sont placées et leur forme, pour comprendre comment il fonctionne.')
        ]
      },
      {
        id: 'e2', title: 'Cartouche, nomenclature, échelle', icon: 'tag', desc: 'Lire les tableaux en bas de la feuille.',
        steps: [
          L('2-2 Le cartouche', '<p>Le cartouche est un <b>tableau</b> dessiné généralement <b class="r">en bas du format</b>. Il permet l\'<b class="r">identification</b> et l\'<b class="r">exploitation</b> du document.</p>', { w: 'cartouche' }),
          L('2-3 La nomenclature', '<p>La nomenclature est une <b>liste complète des pièces</b> constituant l\'ensemble, qui précise pour chacune d\'elles le <b class="r">repère</b>, le <b class="r">nombre</b>, la <b class="r">désignation</b>, la <b class="r">matière</b> et les éventuelles <b>observations</b>.</p><table class="cmp"><tr><td>5</td><td>2</td><td>Plaquette de serrage</td><td>Acier C 55</td><td></td></tr><tr><td>4</td><td>4</td><td>Vis à tête fraisée</td><td>Acier C 35</td><td></td></tr><tr><td>3</td><td>1</td><td>Mors fixe</td><td>Fonte EN-JM 1050</td><td>Encastrée avec 7</td></tr><tr><td>2</td><td>1</td><td>Levier de manœuvre</td><td>Acier C 30</td><td></td></tr><tr><td>1</td><td>1</td><td>Vis de manœuvre</td><td>Acier C 35</td><td></td></tr><tr><th>Rp</th><th>Nb</th><th>Désignation</th><th>Matière</th><th>Observation</th></tr></table><p class="muted">Nomenclature de l\'étau à mors parallèles (échelle 1/2, format A4).</p>'),
          L('Lis-la comme un pro', '<p>Une nomenclature se lit <b>de bas en haut</b> et on additionne la colonne <b>Nb</b> pour compter les pièces.</p>', { w: 'nomenclature' }),
          { t: 'pairs', q: 'Où trouve-t-on chaque information ?', pairs: [['L\'échelle', 'Cartouche'], ['Le titre du dessin', 'Cartouche'], ['La matière d\'une pièce', 'Nomenclature'], ['Le nombre de pièces', 'Nomenclature']] },
          L('L\'échelle', '<p>Le rapport entre la taille du dessin et la taille réelle de l\'objet.</p>', { w: 'echelle' }),
          D('t23'),
          D('t26'),
          D('t27'),
          F('Échelle 2:1 ?', 'Agrandissement : le dessin est 2 fois plus grand que l\'objet.')
        ]
      },
      {
        id: 'e3', title: 'Application : l\'étau de bricolage', icon: 'pen', desc: 'Colorier, rôle et outil des vis à tête fraisée.',
        steps: [
          L('III – Application', '<p>L\'<b>étau de bricolage</b>, représenté par son dessin d\'ensemble, permet d\'<b>immobiliser des pièces</b> entre ses deux mors. Cet étau peut se fixer temporairement sur le bord d\'une table de travail à l\'aide de la vis <b>(11)</b>.</p><p><b>Travail demandé :</b></p><ol><li>Sur le dessin d\'ensemble, colorier les parties visibles : le mors fixe (3) en <b class="g">vert</b>, la vis de manœuvre (1) en <b class="r">rouge</b> et les plaquettes de serrage (5) en <b style="color:var(--gold-d)">jaune</b>.</li><li>Donner le rôle de la vis (4).</li><li>Par quel moyen on serre la vis (4) ?</li></ol>'),
          MECA('etau-bricolage', 'Explore l\'étau de bricolage', '<p>Repère le mors fixe 3, la vis de manœuvre 1, les plaquettes 5, les vis à tête fraisée 4 et la vis de fixation 11. Puis lance le <b>démontage</b>.</p>'),
          L('Correction', '<ul><li><b>Rôle de la vis (4)</b> : <b class="r">encastrer la pièce 5 sur 3 et 6</b> (fixer les plaquettes de serrage sur les mors).</li><li><b>Moyen de serrage de la vis (4)</b> : <b class="r">par un tournevis</b> (vis à tête fraisée fendue).</li></ul>'),
          D('t31'),
          L('Avec quoi on la tourne ?', '<p>La <b>désignation</b> donne la forme de la tête : c\'est elle qui indique l\'outil.</p>', { w: 'manoeuvre' }),
          D('t28'),
          D('t29'),
          D('t30'),
          F('Vis à tête fendue, HC, H : quel outil ?', 'Fendue → <b>tournevis</b> · HC → <b>clé à six pans</b> · H → <b>clé plate, à pipe ou à œil</b>.')
        ]
      },
      {
        id: 'e4', title: 'Exercice : le mini-étau', icon: 'target', desc: 'Modéliser, colorier, rôle de la goupille, de la plaque et de la vis sans tête.',
        steps: [
          L('Système : mini-étau', '<p>L\'<b>étau de modéliste</b> est un outil employé par les modélistes pour <b>maintenir en position</b> une ou plusieurs pièces entre elles afin de réaliser des opérations diverses telles que : collage, perçage…</p><p><b>Modéliser le système :</b> pièce non maintenue → <b>maintenir en position</b> → pièce maintenue · SS : chaleur, bruit · support : mini-étau.</p><table class="cmp"><tr><td>8</td><td>1</td><td>Goupille 2×14</td></tr><tr><td>7</td><td>1</td><td>Tête de la vis</td></tr><tr><td>6</td><td>1</td><td>Tige filetée M6</td></tr><tr><td>5</td><td>2</td><td>Vis à tête fendue, M3-10</td></tr><tr><td>4</td><td>1</td><td>Plaque</td></tr><tr><td>3</td><td>1</td><td>Mors mobile</td></tr><tr><td>2</td><td>1</td><td>Mors fixe</td></tr><tr><td>1</td><td>1</td><td>Vis sans tête HC, M4-10</td></tr><tr><th>Rp</th><th>Nb</th><th>Désignation</th></tr></table><p class="muted">Échelle 2:1 · format A4.</p>'),
          MECA('mini-etau', 'Le mini-étau en 3D', '<p>Fais la <b>coupe</b> (comme la coupe A-A du dessin), l\'<b>éclaté</b> (comme la question 6), puis le <b>fonctionnement</b>.</p>'),
          L('Analyse fonctionnelle', '<ol><li>Colorier sur les deux vues avec la même couleur : mors mobile (3) en <b class="r">rouge</b>, mors fixe (2) en <b class="g">vert</b>, tige filetée (6) en <b style="color:var(--primary)">bleu</b>.</li><li>Par quel moyen s\'effectue la manœuvre de la vis (05) ? → <b>Tournevis</b> (vis à tête fendue).</li><li>Rôle de la plaque (4) : <b>positionner (guider) le mors mobile 3</b>.</li><li>Nom et rôle de la pièce (08) : <b>goupille 2×14</b> (Ø 2 mm, longueur 14 mm) : <b>encastrer (lier) la tête 7 avec la tige filetée 6</b>.</li><li>Rôle de la pièce (1), vis sans tête HC : <b>empêcher la translation de la tête 7</b> (donc de la tige 6) : la vis peut tourner sans avancer.</li><li>La surface (S) indiquée sur le dessin appartient à la <b>pièce (3)</b>.</li></ol><p>Mouvements : le mors mobile 3 fait une <b>translation</b> ; la tige 6 tourne (<b>rotation</b>).</p>'),
          { t: 'pairs', q: 'Mini-étau : relie chaque pièce à son rôle', pairs: [['Goupille', 'Lier la tête de la vis et la tige filetée'], ['Vis sans tête', 'Empêcher la translation de la tête'], ['Plaque', 'Positionner le mors mobile'], ['Vis à tête fendue', 'Fixer la plaque (tournevis)']] },
          D('t19'),
          D('t32'),
          F('Mini-étau : FG, MOE, MOS ?', 'Maintenir en position · pièces non maintenues → pièces maintenues.')
        ]
      },
      {
        id: 'e5', title: 'Mouvements et rôle d\'une pièce', icon: 'refresh', desc: 'Entrée, sortie, et comment rédiger un rôle.',
        steps: [
          L('Entrée et sortie', '<p>Dans un étau, on <b>tourne</b> la tête ou le levier : c\'est le mouvement d\'<b>entrée</b>. Le mors mobile <b>avance ou recule</b> : c\'est le mouvement de <b>sortie</b>.</p>', { w: 'mouvements' }),
          MECA('mini-etau', 'Regarde les mouvements en 3D', '<p>Lance le <b>fonctionnement</b> : rotation de la tête 7, translation du mors mobile 3.</p>', 'use', 'Voir le fonctionnement'),
          L('Répondre « rôle de la pièce »', '<p>La méthode : <b>un verbe + la ou les pièces</b>.</p><table class="cmp"><tr><td><b>Goupille</b></td><td>Lier deux pièces (elles tournent ensemble)</td></tr><tr><td><b>Vis sans tête</b></td><td>Empêcher la translation d\'une pièce</td></tr><tr><td><b>Vis de fixation</b></td><td>Fixer (encastrer) une pièce sur une autre</td></tr><tr><td><b>Plaque, glissière</b></td><td>Guider une pièce en translation</td></tr></table><p>Le jour du devoir, regarde le dessin et écris toujours les <b>repères</b> des pièces concernées : « lier (6) et (7) ».</p>'),
          D('t33'),
          TF('Dans un étau, le mouvement de sortie du mors mobile est une rotation.', false, 'C\'est une translation.'),
          Q('Le rôle d\'une goupille est en général de…', ['Lier deux pièces', 'Guider une pièce', 'Mesurer une pièce', 'Chauffer une pièce'], 'Exemple : dans le mini-étau, la goupille lie la tête de la vis et la tige filetée.')
        ]
      },
      { id: 'e6', title: 'Défi : dessin d\'ensemble', icon: 'trophy', boss: true, desc: 'Formats, cartouche, nomenclature, outils, rôles.', from: ['e1', 'e2', 'e3', 'e4', 'e5'], tag: 'de', n: 12 }
    ]
  },

  /* =================== GRAPHE DE MONTAGE ET DE DÉMONTAGE =================== */
  {
    id: 'gr', title: 'Graphe de montage et de démontage', sub: 'CD2.1 · Monter et démonter un mécanisme', color: '#FF8A1F', dark: '#E06D00',
    lessons: [
      {
        id: 'g1', title: 'Situation : l\'étau de serrage', icon: 'shield', desc: 'Maintenance : proposer un ordre de démontage.',
        steps: [
          L('I. Situation déclenchante', '<p class="tw-comp"><b>Compétence CD2.1</b> : Monter et démonter un mécanisme pour identifier ses composants.</p><p>Le dessin d\'ensemble représente un <b>étau de serrage</b> utilisé sur les machines-outils, pour <b>maintenir les pièces</b> afin de les <b>usiner</b>.</p><table class="cmp"><tr><td>6</td><td>1</td><td>Goupille</td></tr><tr><td>5</td><td>1</td><td>Axe</td></tr><tr><td>4</td><td>1</td><td>Levier</td></tr><tr><td>3</td><td>1</td><td>Vis de manœuvre</td></tr><tr><td>2</td><td>1</td><td>Mors</td></tr><tr><td>1</td><td>1</td><td>Socle</td></tr><tr><th>Rp</th><th>Nb</th><th>Désignation</th></tr></table><p class="muted">Échelle 1:2 · A4 · Lycée pilote du Kef.</p>'),
          L('Problématique', '<p>Dans le cadre de la <b>maintenance annuelle</b> du matériel du labo de technologie, on se propose de vérifier le bon fonctionnement des pièces des étaux de serrage disponibles.</p><p>Pour mener à bien cette opération de maintenance, et en vous aidant du dessin d\'ensemble de l\'étau, <b>proposer un ordre de démontage</b>.</p><p><b>Hypothèses :</b> 5 – 4 – 6 – 3 – 2 – 1</p>'),
          MECA('etau-serrage', 'Vérification des hypothèses', '<p>En se servant du matériel fourni (clés, chasse-goupille…), démonter l\'étau de serrage. Lance le <b>démontage pas à pas</b>.</p>', 'demontage', 'Démonter l\'étau de serrage'),
          L('Résultat', '<p><b>Vérification :</b> 6 – SE (3, 4, 5) – 5 – 4 – 3 – 2 – 1</p><p>L\'hypothèse est <b class="r">partiellement validée</b> : on ne peut pas enlever l\'axe 5 en premier, il faut d\'abord chasser la <b>goupille 6</b> puis dévisser tout le <b>sous-ensemble SE (3, 4, 5)</b>.</p>'),
          { t: 'order', q: 'Remets l\'ordre de démontage validé', items: ['La goupille', 'Le sous-ensemble SE : on le dévisse', 'L\'axe', 'Le levier', 'Le mors', 'Il reste le socle'] },
          D('t37'),
          D('t38')
        ]
      },
      {
        id: 'g2', title: 'Le graphe de montage', icon: 'spin', desc: 'Composants, ordre, support, sous-ensembles.',
        steps: [
          L('II. 1. Le graphe de montage', '<p><b>a) Définition :</b> le graphe de montage est un <b>outil graphique</b> de description de l\'assemblage des différentes pièces constituant un mécanisme. Il est constitué de <b>deux axes</b> d\'écriture et de lecture :</p><ul><li>sur l\'<b class="r">abscisse</b> sont repérés l\'<b>ordre</b> de montage ;</li><li>sur l\'<b class="r">ordonnée</b> sont repérés les <b>composants</b> nécessaires à l\'assemblage.</li></ul><p>Exemple : jante (3) + pneu (1) + axe (2) → ensemble (E).</p><p class="muted">Vocabulaire : <b>manœuvrer</b> = rotation (visser, dévisser) · <b>enlever</b> = translation.</p>'),
          L('b) Principe', '<ol><li>Rechercher les différents <b>sous-ensembles indépendants</b>.</li><li>Dans chaque sous-ensemble, agencer le montage des différents composants.</li><li>Préciser le composant choisi comme <b>support de montage</b> en traçant la ligne en <b>trait continu fort</b>.</li><li>Organiser le montage des différents sous-ensembles.</li></ol>'),
          L('Le graphe de l\'étau de serrage', '<p>L\'ensemble E de l\'étau est formé par un <b>support (socle 1)</b> et un <b>sous-ensemble SE (3, 4, 5)</b>.</p>', { w: 'graphe', wo: { g: 'serrage' }, pingo: 'Avance étape par étape : le graphe se construit tout seul !' }),
          L('Interprétation', '<ul><li><b>Sous-ensemble SE :</b> le composant <b>3</b> est choisi comme support ; <b>4</b> se monte sur 3, puis <b>5</b> sur 3.</li><li><b>Ensemble E :</b> le composant <b>1</b> est choisi comme support. Le sous-ensemble SE se monte sur 1, puis 2 se monte sur 1, et enfin on monte 6.</li></ul><table class="cmp"><tr><th>N°</th><th>Étape de montage</th><th>Matériel</th></tr><tr><td>1</td><td>Monter SE : on choisit 3 comme support</td><td></td></tr><tr><td>2</td><td>Monter 4 puis 5</td><td>pince</td></tr><tr><td>3</td><td>On choisit 1 comme support pour E</td><td></td></tr><tr><td>4</td><td>Monter SE et 2, puis 6 sur 1</td><td></td></tr></table>'),
          MECA('etau-serrage', 'Monte l\'étau', '<p>Le montage se fait dans l\'ordre <b>inverse</b> du démontage.</p>', 'montage', 'Monter l\'étau pas à pas'),
          D('t34'),
          D('t35'),
          D('t36'),
          { t: 'order', q: 'Principe du graphe de montage : remets dans l\'ordre', items: ['Rechercher les sous-ensembles indépendants', 'Agencer le montage dans chaque sous-ensemble', 'Tracer le support en trait fort', 'Organiser le montage des sous-ensembles'] }
        ]
      },
      {
        id: 'g3', title: 'Le graphe de démontage', icon: 'cut', desc: 'Le tableau : ordre, étapes, matériels.',
        steps: [
          L('2. Le graphe de démontage', '<p>C\'est la <b>succession logique, méthodique</b>, des opérations à accomplir pour <b>séparer</b> les organes et les pièces du système.</p><ul><li>Utiliser et suivre le <b>plan de démontage</b> (lorsqu\'il existe).</li><li>Établir, lorsqu\'il n\'est pas évident, le plan de démontage <b>par écrit</b> après consultation des dessins et/ou en observant le mécanisme.</li></ul><table class="cmp"><tr><th>Ordre de démontage</th><th>1</th><th>2</th><th>3</th><th>Consignes</th><th>Outillage</th></tr><tr><td>(2)</td><td>✕</td><td></td><td></td><td>Serré (2) sur étau</td><td>Pince</td></tr><tr><td>(1)</td><td></td><td>✕</td><td></td><td></td><td>Tournevis</td></tr><tr><td>(3)</td><td></td><td></td><td>✕</td><td></td><td></td></tr></table><p class="muted">Exemple de présentation d\'un graphe de démontage.</p>'),
          L('Le graphe de démontage de l\'étau de serrage', '<p>Avance ligne par ligne.</p>', { w: 'tableDem', wo: { g: 'serrage' } }),
          L('Les sous-ensembles indépendants', '<p>L\'ensemble E de l\'étau de serrage est formé par :</p><ul><li>un <b>support</b> : le <b>socle 1</b> ;</li><li>un <b>sous-ensemble SE (3, 4, 5)</b> : vis de manœuvre, levier, axe.</li></ul>'),
          { t: 'pairs', q: 'Étau de serrage : quel matériel pour quelle pièce ?', pairs: [['La goupille', 'Pointeau + maillet'], ['L\'axe', 'Une pince'], ['Le sous-ensemble SE', 'Manœuvrer (dévisser)'], ['Le mors', 'Enlever']] },
          D('t39'),
          TF('« Manœuvrer » une pièce, c\'est la faire tourner (visser ou dévisser).', true, 'Manœuvrer : rotation. Enlever : translation.')
        ]
      },
      {
        id: 'g4', title: 'Exercice 1 : le vé réglable', icon: 'target', desc: 'Entrée, sortie, graphe de montage.',
        steps: [
          L('III. Évaluation · Exercice 1', '<p>Le <b>vé réglable</b> se fixe sur la table d\'une machine. Il permet de <b>positionner un arbre cylindrique</b> à une hauteur déterminée par rapport à la table de la machine.</p><table class="cmp"><tr><td>6</td><td>1</td><td>Écrou</td><td></td></tr><tr><td>5</td><td>1</td><td>Vis sans tête</td><td></td></tr><tr><td>4</td><td>1</td><td>Vé de positionnement</td><td>S235</td></tr><tr><td>3</td><td>1</td><td>Guide</td><td>E295</td></tr><tr><td>2</td><td>1</td><td>Vis d\'entraînement</td><td>S235</td></tr><tr><td>1</td><td>1</td><td>Corps</td><td>S235</td></tr><tr><th>Rp</th><th>Nb</th><th>Désignation</th><th>Matière</th></tr></table><p class="muted">Échelle 1:2 · A4.</p><ol><li>Numéroter la vue éclatée.</li><li>Compléter la nomenclature : 5 = <b>vis sans tête</b>, 6 = <b>écrou</b>.</li><li>Le mouvement d\'entrée est une <b>rotation</b> ; le mouvement de sortie est une <b>translation</b>.</li><li>Déterminer le graphe de montage.</li></ol>'),
          MECA('ve-reglable', 'Le vé réglable en 3D', '<p>Tourne la vis d\'entraînement : le guide 3 (en forme de coin) pousse le vé 4 vers le haut.</p>', 'use', 'Voir le fonctionnement'),
          L('Graphe de montage du vé réglable', '<p>Support : le <b>corps 1</b>. Ordre de montage : <b>1, 3, 4, 2, 5, 6</b>.</p>', { w: 'graphe', wo: { g: 've' } }),
          L('Graphe de démontage', '<p>Le démontage se fait dans l\'ordre inverse : <b>6, 5, 2, 4, 3</b>, il reste le corps 1.</p>', { w: 'tableDem', wo: { g: 've' } }),
          MECA('ve-reglable', 'Démonte le vé réglable', '<p>Vérifie l\'ordre en 3D.</p>', 'demontage', 'Démonter pas à pas'),
          D('t40'),
          D('t41'),
          { t: 'order', q: 'Vé réglable : ordre de montage', items: ['Le corps (support)', 'Le guide', 'Le vé de positionnement', 'La vis d\'entraînement', 'La vis sans tête', 'L\'écrou'] }
        ]
      },
      {
        id: 'g5', title: 'Exercice 2 : le pied à coulisse', icon: 'target', desc: 'Graphe de démontage et de montage.',
        steps: [
          L('Exercice 2', '<p>Le <b>pied à coulisse</b> est un instrument de mesure très utilisé en mécanique ; il permet de mesurer facilement les <b>cotes extérieures</b> d\'une pièce, le <b>diamètre</b> d\'un cylindre ou d\'un alésage, une <b>profondeur</b>…</p><table class="cmp"><tr><td>6</td><td>1</td><td>Vis</td></tr><tr><td>5</td><td>1</td><td>Vis</td></tr><tr><td>4</td><td>1</td><td>Cale</td></tr><tr><td>3</td><td>1</td><td>Vis de blocage</td></tr><tr><td>2</td><td>1</td><td>Vernier</td></tr><tr><td>1</td><td>1</td><td>Règle graduée</td></tr><tr><th>Rp</th><th>Nb</th><th>Désignation</th></tr></table><p class="muted">Échelle 1:2 · A4.</p><ol><li>Numéroter la vue éclatée.</li><li>Compléter le graphe de démontage : ordre <b>3, 5, 6, 2, 4, 1</b>.</li><li>Compléter le graphe de montage : ordre <b>1, 2, 4, 5, 6, 3</b>.</li></ol>'),
          MECA('pied-coulisse', 'Le pied à coulisse en 3D', '<p>Lance le <b>fonctionnement</b> : on lit une mesure au vernier au 1/20.</p>', 'use', 'Mesurer avec le pied à coulisse'),
          L('Graphe de démontage', '', { w: 'tableDem', wo: { g: 'pied' } }),
          L('Graphe de montage', '<p>Support : la <b>règle graduée 1</b>.</p>', { w: 'graphe', wo: { g: 'pied' } }),
          D('t42'),
          { t: 'order', q: 'Pied à coulisse : ordre de démontage', items: ['La vis de blocage', 'Les deux vis', 'Le vernier', 'La cale', 'Il reste la règle graduée'] }
        ]
      },
      { id: 'g6', title: 'Défi : les graphes', icon: 'trophy', boss: true, desc: 'Montage, démontage, sous-ensembles.', from: ['g1', 'g2', 'g3', 'g4', 'g5'], tag: 'gr', n: 10 }
    ]
  },

  /* =================== LE DESSIN DE DÉFINITION =================== */
  {
    id: 'dd', title: 'Le dessin de définition', sub: 'CD3.3 · Vues, coupe, filetage', color: '#1FBF75', dark: '#139A5C',
    lessons: [
      {
        id: 'v1', title: 'La projection orthogonale', icon: 'cube', desc: 'La boîte en verre : F, D, H.',
        steps: [
          L('Leçon 4 : le dessin de définition', '<p class="tw-comp"><b>Compétence CD3.3</b> : Représenter le dessin de définition d\'une pièce extraite d\'un système.</p><p><b>I – La projection orthogonale.</b> Choisissons tout d\'abord une vue principale que nous appellerons : <b class="r">vue de face</b> (soit <b>F</b> cette vue).</p><p>On obtient ainsi la projection des différentes vues avec :</p><ul><li><b>F</b> : vue de face ;</li><li><b>D</b> : vue de droite ;</li><li><b>H</b> : vue de dessus.</li></ul>', { pingo: 'C\'est LA partie difficile. On y va doucement, avec la 3D !' }),
          L('La boîte en verre', '<p>Fais tourner la boîte, puis avance étape par étape.</p>', { w: 'projCube' }),
          L('Pourquoi D est à GAUCHE ?', '<p>L\'œil regarde la pièce <b>depuis la droite</b>… et l\'image se forme <b>derrière</b> la pièce, sur la paroi de <b>gauche</b>. Quand on déplie la boîte, cette paroi reste à gauche de F.</p><p class="big-c">Projection européenne :<br><b>D à gauche de F · H sous F</b><br>(et G à droite de F)</p>', { pingo: 'Astuce : la vue se dessine du côté OPPOSÉ à l\'œil.' }),
          D('t43'),
          D('t44'),
          { t: 'pairs', q: 'Où se place chaque vue (projection européenne) ?', pairs: [['Vue de droite D', 'À gauche de F'], ['Vue de gauche G', 'À droite de F'], ['Vue de dessus H', 'Sous F'], ['Vue de face F', 'Au centre']] },
          F('La vue de droite, on la regarde d\'où, et on la dessine où ?', 'On la regarde <b>depuis la droite</b> de la pièce, et on la dessine <b>à gauche</b> de la vue de face.')
        ]
      },
      {
        id: 'v2', title: 'Lignes de rappel et traits', icon: 'pen', desc: 'Aligner les vues · vu ou caché ?',
        steps: [
          L('Les vues sont alignées', '<p>Les vues ne sont pas placées n\'importe où : elles sont reliées par des <b>lignes de rappel</b>.</p>', { w: 'rappel' }),
          L('Les traits du dessin technique', '', { w: 'traits' }),
          L('Nommer les trois vues', '<p>Choisis une pièce et observe ses 3 vues. Active les <b>lignes de rappel</b> pour voir les correspondances.</p>', { w: 'vues' }),
          D('t45'),
          EX('traitQuiz', 'Vu ou caché ?', 'Regarde la pièce en 3D, puis décide comment se dessine le trait <b>orange</b>.', { rounds: 5 }, { tol: 1 }),
          D('t46'),
          D('t47'),
          TF('Les lignes de rappel et la droite à 45° permettent de reporter la profondeur entre la vue de droite et la vue de dessus.', true, 'D et H ont la même profondeur.')
        ]
      },
      {
        id: 'v3', title: 'Trouve la vue !', icon: 'target', desc: 'Entraînement : associer pièce et vues.',
        steps: [
          L('La méthode', '<ol><li>Repère la flèche <b>F</b> : c\'est la vue de face.</li><li>Place ton œil du côté demandé (D : à droite, H : au-dessus, G : à gauche).</li><li>Cherche le <b>contour</b> extérieur, puis les arêtes intérieures.</li><li>Ce qui est derrière de la matière → <b>traits interrompus</b>.</li><li>Piège : D et G sont <b>symétriques</b> l\'une de l\'autre.</li></ol>'),
          EX('trouveVue', 'Quelle est la bonne vue ?', 'Touche le dessin qui correspond à la vue demandée.', { rounds: 4 }, { tol: 1 }),
          EX('trouveVue', 'Encore un tour, plus difficile', 'Attention aux traits cachés et à la symétrie D / G.', { rounds: 4, ask: ['G', 'H', 'D', 'H'] }, { tol: 1 }),
          Q('Une arête vue à travers de la matière (derrière la pièce) se dessine…', ['En trait interrompu fin', 'En trait fort', 'Elle ne se dessine pas', 'En trait mixte'], 'C\'est une arête cachée.')
        ]
      },
      {
        id: 'v4', title: 'La coupe simple', icon: 'cut', desc: 'Plan A-A, hachures, plus de traits cachés.',
        steps: [
          L('II – La coupe simple', '<p>Quand une pièce a des formes intérieures (trous, rainures), les traits cachés se mélangent. On <b>coupe</b> la pièce pour voir l\'intérieur.</p>', { w: 'coupe' }),
          L('Les règles de la coupe', '<ul><li>Le <b>plan de coupe</b> est indiqué sur une autre vue par un <b>trait mixte fin</b> (renforcé aux extrémités), des <b>flèches</b> (sens d\'observation) et des <b>lettres</b> (A).</li><li>La vue coupée est nommée <b>A-A</b>.</li><li>La matière coupée est <b>hachurée</b> : traits fins, parallèles, inclinés à <b>45°</b>.</li><li>On <b>ne dessine plus les traits cachés</b> dans la vue coupée.</li><li>Les trous coupés apparaissent en <b>traits forts</b>, sans hachures.</li><li>Dans un dessin d\'ensemble, les pièces pleines (vis, axes, goupilles) <b>ne sont pas coupées</b>.</li></ul>'),
          MECA('mini-etau', 'Coupe un vrai mécanisme', '<p>Active <b>Coupe</b> : les pièces coupées sont hachurées, mais la tige filetée, les vis et la goupille (pièces pleines) restent entières.</p>'),
          D('t48'),
          D('t49'),
          TF('Dans une vue en coupe, on continue de dessiner les arêtes cachées en traits interrompus.', false, 'Non : on ne dessine plus les traits cachés.'),
          FILL('Les hachures sont des traits fins inclinés à ___ degrés.', ['45', '45°'])
        ]
      },
      {
        id: 'v5', title: 'Filetage et taraudage', icon: 'spin', desc: 'Sommet trait fort, fond trait fin.',
        steps: [
          L('III – Les filetages et le taraudage', '<p><b>1) Représentation des filetages :</b> la représentation conventionnelle permet un dessin simplifié des filetages et pièces filetées. La normalisation est <b>internationale (ISO)</b>.</p><p><b>Principe :</b> le <b class="r">sommet</b> des filets est limité par un <b>trait fort</b> et le <b class="r">fond</b> par un <b>trait continu fin</b>.</p>', { w: 'filetage' }),
          L('2) Représentation des taraudages', '<p>Les taraudages sont les <b>filetages internes</b> des écrous ; il est souvent représenté <b>en coupe</b>.</p><p>Il existe 2 types de taraudages :</p><ul><li><b>taraudage débouchant</b> : il traverse la pièce ;</li><li><b>taraudage borgne</b> : il ne traverse pas (fond conique du foret).</li></ul><p><b>Application :</b> compléter le traçage des filetages de la vis (vue de face et vue de bout).</p>'),
          D('t50'),
          D('t51'),
          D('t52'),
          D('t53'),
          { t: 'pairs', q: 'Relie chaque élément à son trait', pairs: [['Sommet des filets (vis)', 'Trait fort'], ['Fond des filets (vis)', 'Trait continu fin'], ['Vue de bout du fond', '¾ de cercle fin'], ['Limite du filetage', 'Trait fort']] }
        ]
      },
      {
        id: 'v6', title: 'Applications : mini-étau et dispositif de serrage', icon: 'pen', desc: 'Nommer les vues, coter l\'encombrement, la bride 11.',
        steps: [
          L('IV – Applications · Exercice 01', '<p>En se référant au dessin d\'ensemble du <b>mini-étau</b> :</p><ol><li>Nommer les vues : <b>vue de dessus</b> (en haut), <b>vue de face</b>, <b>vue de droite en coupe A-A</b> (à gauche de la vue de face).</li><li>Coter l\'<b>encombrement</b> de la pièce (longueur – hauteur – largeur).</li><li>Compléter : la vue de face, la vue de dessous, la vue de droite en coupe A-A.</li></ol><p class="muted">Sur la coupe, on voit un <b>chanfrein</b> : une petite arête cassée en biais.</p>'),
          L('La cotation d\'encombrement', '', { w: 'encombrement' }),
          D('t54'),
          L('Exercice 02 · Dispositif de serrage', '<p><b>Présentation :</b> ce dispositif permet de <b>bloquer une pièce afin de la percer</b>. La rotation de la vis de manœuvre (4) par la manette (1) permet la translation du coulisseau (5) assurant le pivotement de la bride (11) autour de l\'axe (10) permettant le serrage de la pièce à percer.</p><table class="cmp"><tr><td>13</td><td>Anneau élastique pour arbre 10×1</td><td>7</td><td>Axe</td></tr><tr><td>12</td><td>Anneau élastique pour arbre 10×1</td><td>6</td><td>Galet</td></tr><tr><td>11</td><td>Bride</td><td>5</td><td>Coulisseau</td></tr><tr><td>10</td><td>Axe</td><td>4</td><td>Vis de manœuvre</td></tr><tr><td>9</td><td>Chape</td><td>3</td><td>Anneau élastique pour arbre 14×2</td></tr><tr><td>8</td><td>Rondelle</td><td>2</td><td>Support</td></tr><tr><td></td><td></td><td>1</td><td>Manette</td></tr></table><p class="muted">Échelle 1:1.</p>'),
          MECA('dispositif-serrage', 'Le dispositif de serrage en 3D', '<p>Lance le <b>fonctionnement</b> : la manette tourne, le coulisseau avance, la bride pivote et serre la pièce.</p>', 'use', 'Voir le serrage'),
          L('Analyse fonctionnelle', '<ol><li>Colorier en <b class="r">rouge</b> la bride (11) sur le dessin d\'ensemble.</li><li>Compléter le dessin de définition de la bride (11) : la <b>vue de droite</b> et la <b>vue de dessus en coupe B-B</b>.</li><li>Colorier en <b style="color:var(--primary)">bleu</b> la chape (9).</li><li>Compléter le dessin de définition de la chape (9) : la <b>vue de gauche</b> et la <b>vue de dessus</b>.</li></ol><p>Astuce : ouvre l\'atelier 3D, touche la bride 11 ou la chape 9, puis utilise les boutons <b>Face</b>, <b>Dessus</b>, <b>Gauche</b> pour voir chaque vue.</p>'),
          Q('Dans le dispositif de serrage, le mouvement du coulisseau est…', ['Une translation', 'Une rotation', 'Un pivotement', 'Aucun'], 'La vis de manœuvre tourne, le coulisseau avance : translation.'),
          Q('Dans le dispositif de serrage, la bride…', ['Pivote autour d\'un axe', 'Tourne avec la manette', 'Avance en translation', 'Reste immobile'], 'Le coulisseau la pousse : elle pivote autour de son axe et serre la pièce à percer.')
        ]
      },
      { id: 'v7', title: 'Défi : dessin de définition', icon: 'trophy', boss: true, desc: 'Vues, coupe, filetage, encombrement.', from: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'], tag: 'dd', n: 10 }
    ]
  },

  /* =================== LE JOUR J =================== */
  {
    id: 'final', title: 'Le jour J', sub: 'Entraîne-toi comme au vrai devoir', color: '#E8590C', dark: '#B8450A',
    lessons: [
      { id: 'x1', title: 'QCM du devoir · 10 points', icon: 'pen', exam: true, free: true, n: 10, minutes: 15, desc: '10 items, une ou deux réponses exactes, noté sur 10. Les questions changent à chaque fois !' },
      {
        id: 'x3', title: 'Atelier 3D : tous les systèmes', icon: 'cube', bonus: true, free: true, desc: 'Les 7 mécanismes du cours : démontage, montage, fonctionnement, coupe.',
        steps: [
          MECA('mini-etau', 'L\'atelier des mécanismes', '<p>Choisis un mécanisme en bas de l\'écran : mini-étau, étau de serrage, étau de bricolage, vé réglable, pied à coulisse, dispositif de serrage, rétroprojecteur.</p>')
        ]
      },
      { id: 'x2', title: 'Le grand défi techno', icon: 'crown', boss: true, final: true, desc: '15 questions sur tout le programme. Vise 3 étoiles !', from: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'e1', 'e2', 'e3', 'e4', 'e5', 'g1', 'g2', 'g3', 'g4', 'g5', 'v1', 'v2', 'v4', 'v5', 'v6'], tag: 'all', bank: 'all', n: 15 }
    ]
  }
];

/* banque de questions des défis (1re réponse = la bonne) */
export const bank = [
  ['af', 'La fonction globale s\'exprime par :', ['Un verbe d\'action à l\'infinitif', 'Un nom', 'Un adjectif', 'Une phrase au passé']],
  ['af', 'La fonction globale d\'une machine à laver est :', ['Laver le linge', 'Linge propre', 'Lavage', 'Machine à laver']],
  ['af', 'La matière d\'œuvre d\'un rétroprojecteur est de nature :', ['Information', 'Matière', 'Énergie', 'Lumière']],
  ['af', 'La matière d\'œuvre d\'une éolienne est de nature :', ['Énergie', 'Matière', 'Information', 'Vent']],
  ['af', 'La matière d\'œuvre d\'un sèche-cheveux est de nature :', ['Matière', 'Énergie', 'Information', 'Chaleur']],
  ['af', 'Le programme d\'une machine à laver est une contrainte :', ['C', 'W', 'R', 'E']],
  ['af', 'Régler la température d\'un fer à repasser, c\'est une contrainte :', ['R', 'W', 'C', 'E']],
  ['af', 'L\'utilisateur qui appuie sur marche, c\'est une contrainte :', ['E', 'W', 'C', 'R']],
  ['af', '« We » désigne :', ['L\'énergie électrique', 'L\'énergie éolienne', 'L\'énergie pneumatique', 'L\'eau']],
  ['af', 'Le bruit d\'un rétroprojecteur est :', ['Une sortie secondaire', 'La MOS', 'Une donnée de contrôle', 'La valeur ajoutée']],
  ['af', 'Dans un actigramme, les données de contrôle arrivent :', ['Par le haut', 'Par la gauche', 'Par la droite', 'Par le bas']],
  ['af', 'Que place-t-on sous la boîte de l\'actigramme ?', ['Le support (le système)', 'La MOE', 'Les sorties secondaires', 'La valeur ajoutée']],
  ['af', 'Rétroprojecteur : quel élément est HORS de la frontière ?', ['L\'énergie électrique', 'L\'opérateur', 'L\'écran', 'Le support']],
  ['af', 'MOE + VA = …', ['MOS', 'FG', 'DC', 'SS']],
  ['de', 'Le dessin d\'ensemble représente :', ['Toutes les pièces d\'un mécanisme', 'Une seule pièce cotée', 'Un schéma électrique', 'Une photo']],
  ['de', 'Le plus petit format normalisé du cours est :', ['A4', 'A0', 'A2', 'A3']],
  ['de', 'Le cartouche se trouve généralement :', ['En bas du format', 'En haut', 'Au milieu', 'Au dos']],
  ['de', 'Quelle information n\'est PAS dans la nomenclature ?', ['L\'échelle', 'Le repère', 'La matière', 'La désignation']],
  ['de', 'Une échelle 1:2 est une échelle :', ['De réduction', 'D\'agrandissement', 'Vraie grandeur', 'Normalisée A4']],
  ['de', 'Un petit objet est dessiné à l\'échelle 2:1. C\'est :', ['Un agrandissement', 'Une réduction', 'La vraie grandeur', 'Une coupe']],
  ['de', 'Dans la nomenclature, « Nb » signifie :', ['Le nombre de pièces identiques', 'Le numéro de page', 'Le nom du dessinateur', 'La note']],
  ['de', 'Le filetage d\'une vis est une surface :', ['Hélicoïdale', 'Plane', 'Conique', 'Sphérique']],
  ['de', 'Le symbole (cône + cercles) du cartouche indique :', ['La projection européenne', 'L\'échelle', 'Le format', 'La matière']],
  ['gr', 'Sur l\'ordonnée d\'un graphe de montage, on trouve :', ['Les composants', 'L\'ordre de montage', 'Les outils', 'Le temps']],
  ['gr', 'Le support de montage est tracé en :', ['Trait continu fort', 'Trait interrompu', 'Trait mixte', 'Pointillés']],
  ['gr', 'Étau de serrage : le support de l\'ensemble E est :', ['Le socle', 'Le mors', 'La vis de manœuvre', 'La goupille']],
  ['gr', 'Étau de serrage : le support du sous-ensemble SE est :', ['La vis de manœuvre', 'Le levier', 'L\'axe', 'Le socle']],
  ['gr', '« Enlever » une pièce correspond à un mouvement de :', ['Translation', 'Rotation', 'Pivotement', 'Vissage']],
  ['dd', 'La vue de dessus se place :', ['Sous la vue de face', 'Au-dessus de la vue de face', 'À gauche', 'À droite']],
  ['dd', 'La vue de gauche se place :', ['À droite de la vue de face', 'À gauche de la vue de face', 'Sous la vue de face', 'Au-dessus']],
  ['dd', 'Les hachures sont inclinées à :', ['45°', '30°', '60°', '90°']],
  ['dd', 'Un trait interrompu fin représente :', ['Une arête cachée', 'Une arête vue', 'Un axe', 'Une hachure']],
  ['dd', 'Le fond des filets d\'une vis se dessine en :', ['Trait continu fin', 'Trait fort', 'Trait interrompu', 'Trait mixte']],
  ['dd', 'La vue principale d\'un dessin de définition est :', ['La vue de face', 'La vue de dessus', 'La vue de droite', 'La vue en coupe']]
];

export const sortGame = {
  q: 'Rétroprojecteur : range chaque élément de l\'actigramme',
  groups: { moe: 'MOE', mos: 'MOS', dc: 'Donnée de contrôle', ss: 'Sortie secondaire' },
  items: [['Informations sur transparents', 'moe'], ['Informations projetées sur écran', 'mos'], ['Énergie électrique (We)', 'dc'], ['Opérateur (E)', 'dc'], ['Réglage de la position (R)', 'dc'], ['Bruit', 'ss'], ['Chaleur', 'ss']]
};

/* le bouton « labo » du parcours ouvre l'atelier 3D */
export const lab = 'meca/mini-etau';
