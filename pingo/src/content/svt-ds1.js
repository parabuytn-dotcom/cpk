/* SVT · Devoir de synthèse 1 — tout le DC1 (microbes, immunité non spécifique)
   + réaction inflammatoire et phagocytose, immunité spécifique, vaccination et sérothérapie, sortie géologique.
   Types d'étapes : learn, qcm (1re réponse = la bonne), qcm2 (une ou deux affirmations exactes, comme au devoir),
   tf, order, pairs, sort, fill, flash, story */

const L = (title, html, extra = {}) => ({ t: 'learn', title, html, ...extra });
const Q = (q, a, e) => ({ t: 'qcm', q, a, e });
const TF = (q, ok, e) => ({ t: 'tf', q, ok, e });
const F = (front, back) => ({ t: 'flash', front, back });
const FILL = (q, a, hint) => ({ t: 'fill', q, a, hint });

/* ---------- QCM « devoir » : une ou deux affirmations exactes (* = exacte) ---------- */
const M = (id, tag, q, opts, e) => ({ id, tag, q, o: opts.map((x) => x.replace(/^\*/, '')), ok: opts.map((x, i) => (x.startsWith('*') ? i : -1)).filter((i) => i >= 0), e });

export const qcmDS = [
  /* DC1 : les microbes */
  M('q1', 'dc1', 'Le point commun entre la levure et une bactérie lactique est que toutes les deux :', ['sont des eucaryotes', '*sont unicellulaires', '*possèdent une paroi', 'sont pathogènes'], 'Levure et bactérie : une seule cellule entourée d\'une paroi. Mais seule la levure a un vrai noyau (eucaryote).'),
  M('q2', 'dc1', 'La paramécie :', ['*possède des cils vibratiles', 'est un procaryote', '*est un protozoaire', 'possède une paroi cellulaire'], 'Protozoaire = animal unicellulaire, sans paroi, avec un vrai noyau. Elle nage grâce à ses cils.'),
  M('q3', 'dc1', 'Les bactéries :', ['*sont des procaryotes', '*se multiplient par bipartition', 'possèdent un vrai noyau', 'sont toutes pathogènes'], 'Pas de noyau (procaryotes), multiplication par bipartition. Beaucoup sont utiles (lactobacilles).'),
  M('q4', 'dc1', 'Les virus :', ['*sont acellulaires', 'se reproduisent seuls', '*sont des parasites obligatoires', 'mesurent environ 10 µm'], 'Ce ne sont pas des cellules : ils doivent pénétrer dans une cellule pour se reproduire.'),
  M('q5', 'dc1', 'La levure de boulanger :', ['*se multiplie par bourgeonnement', 'est un procaryote', '*est un champignon unicellulaire', 'émet des pseudopodes'], 'Champignon unicellulaire eucaryote, multiplication par bourgeonnement.'),
  M('q6', 'dc1', 'Le Trichophyton :', ['*se nourrit de kératine', 'produit la pénicilline', '*est l\'agent de la teigne', 'est une bactérie'], 'Champignon filamenteux qui attaque la peau et les cheveux.'),
  M('q7', 'dc1', 'Les bactéries de forme sphérique sont :', ['les bacilles', '*les coques', 'les vibrions', 'les spirilles'], 'Coques = sphériques ; bacilles = bâtonnets.'),
  M('q8', 'dc1', 'Les protozoaires se distinguent des champignons microscopiques par :', ['l\'absence de chlorophylle', '*une membrane cytoplasmique non entourée d\'une paroi', 'un vrai noyau', 'le fait d\'être des microbes'], 'Les deux n\'ont pas de chlorophylle et ont un vrai noyau. La différence : pas de paroi chez les protozoaires.'),
  M('q9', 'dc1', 'Le Penicillium notatum présente un intérêt médical car il :', ['*produit une substance antibactérienne, la pénicilline', 'est une bactérie', '*permet de fabriquer un antibiotique', 'provoque la teigne'], 'La pénicilline est un antibiotique fabriqué grâce à cette moisissure verte.'),
  M('q10', 'dc1', 'L\'amibe dysentérique :', ['*émet des pseudopodes', 'possède une paroi', '*est pathogène', 'est un champignon'], 'Protozoaire qui change de forme ; elle provoque la dysenterie amibienne.'),
  /* DC1 : immunité non spécifique */
  M('q11', 'dc1', 'La peau :', ['*est une barrière physique grâce à sa couche cornée', '*sécrète la sueur grâce aux glandes sudoripares', 'sécrète le mucus', 'est une muqueuse'], 'Couche cornée + sueur acide.'),
  M('q12', 'dc1', 'Le mucus :', ['*est produit par les muqueuses', '*retient les microbes et les poussières', 'est produit par la peau', 'participe à l\'immunité spécifique'], 'Il appartient à l\'immunité non spécifique.'),
  M('q13', 'dc1', 'L\'immunité non spécifique :', ['*agit contre tous les microbes sans distinction', '*est innée (naturelle)', 'nécessite un vaccin', 'est transférable par le sérum'], 'Elle existe dès la naissance et ne vise pas un microbe précis.'),
  /* réaction inflammatoire et phagocytose */
  M('q14', 'inf', 'Les signes de la réaction inflammatoire sont :', ['*la rougeur et la chaleur', '*le gonflement et la douleur', 'la pâleur de la zone', 'le refroidissement de la zone'], 'Les 4 signes : rougeur, gonflement (œdème), chaleur, douleur.'),
  M('q15', 'inf', 'La rougeur de la zone infectée est due :', ['*à la dilatation des capillaires sanguins', 'à la sortie de liquide vers les tissus', 'à la stimulation des récepteurs de la douleur', 'à la destruction des microbes'], 'Les capillaires se dilatent : plus de sang, donc c\'est rouge.'),
  M('q16', 'inf', 'Le gonflement (œdème) est dû :', ['à la dilatation des capillaires', '*à la sortie de liquides du sang vers les tissus', 'à la multiplication des globules rouges', 'à la digestion des microbes'], 'Du liquide (plasma) sort des capillaires vers les tissus.'),
  M('q17', 'inf', 'La diapédèse :', ['*est la sortie des leucocytes hors des capillaires', '*a lieu pendant la réaction inflammatoire', 'est la digestion du microbe', 'est le rejet des déchets'], 'Les globules blancs se faufilent entre les cellules de la paroi du capillaire.'),
  M('q18', 'inf', 'La phagocytose :', ['*est réalisée par certains globules blancs', '*est un mécanisme de l\'immunité innée', 'est réalisée par les anticorps', 'ne vise qu\'un seul microbe précis'], 'Capture, englobement et digestion des éléments étrangers, sans distinction.'),
  M('q19', 'inf', 'Le phagosome :', ['*est une vésicule qui enferme le microbe ingéré', '*se forme grâce aux pseudopodes', 'contient des anticorps', 'est un microbe'], 'Les pseudopodes entourent le microbe et l\'enferment dans le phagosome.'),
  M('q20', 'inf', 'Les lysosomes :', ['*sont des vésicules contenant des enzymes', '*déversent leurs enzymes dans le phagosome', 'sont des bactéries', 'sont des anticorps'], 'Leurs enzymes digèrent (détruisent) le microbe.'),
  M('q21', 'inf', 'Les étapes de la phagocytose, dans l\'ordre :', ['*adhésion, ingestion, digestion, rejet', 'ingestion, adhésion, digestion, rejet', 'digestion, ingestion, adhésion, rejet', 'adhésion, digestion, ingestion, rejet'], 'Adhésion → ingestion → digestion → rejet des déchets (exocytose).'),
  M('q22', 'inf', 'La septicémie :', ['*est une infection généralisée', '*survient quand les bactéries résistent à la phagocytose', 'est une réaction locale', 'est une méthode de soin'], 'Les bactéries se multiplient trop vite et envahissent tout l\'organisme.'),
  M('q23', 'inf', 'L\'infection, c\'est :', ['*la pénétration et la multiplication de microbes dans l\'organisme', 'la destruction des microbes', 'la fabrication d\'anticorps', 'la sortie des globules blancs'], 'Après une piqûre ou une blessure, les microbes entrent et se multiplient.'),
  /* immunité spécifique */
  M('q24', 'spe', 'L\'anatoxine tétanique :', ['*est une toxine atténuée par la chaleur et le formol', '*a perdu son pouvoir pathogène', 'tue la souris', 'n\'a aucun pouvoir immunogène'], 'Elle n\'est plus dangereuse mais déclenche encore une réponse immunitaire (pouvoir immunogène).'),
  M('q25', 'spe', 'Une souris non immunisée qui reçoit de la toxine tétanique :', ['*meurt', 'survit', 'devient immunisée', 'fabrique de l\'anatoxine'], 'C\'est la souris A de l\'expérience 1.'),
  M('q26', 'spe', 'La souris B (anatoxine, puis toxine tétanique 3 semaines plus tard) survit car :', ['*elle a acquis une immunité contre la toxine tétanique', 'l\'anatoxine est pathogène', '*l\'immunité spécifique est acquise', 'la toxine tétanique est inoffensive'], 'Conclusion de l\'expérience 1 : l\'immunité spécifique est acquise.'),
  M('q27', 'spe', 'La souris C, immunisée contre le tétanos, meurt après une injection de toxine diphtérique. On en déduit que :', ['*l\'immunité est spécifique', 'l\'anatoxine tétanique protège contre la diphtérie', '*l\'immunité antitétanique ne protège pas contre la diphtérie', 'l\'immunité est transférable'], 'Une immunité ne protège que contre l\'antigène qui l\'a provoquée.'),
  M('q28', 'spe', 'La souris E reçoit le sérum de la souris D (immunisée) puis la toxine tétanique, et survit. Donc :', ['*l\'immunité est transférable par le sérum', '*le sérum de D contient des anticorps antitétaniques', 'E avait déjà ses propres anticorps', 'le sérum ne joue aucun rôle'], 'La souris F, qui reçoit le sérum d\'une souris non immunisée T, meurt : c\'est le témoin.'),
  M('q29', 'spe', 'Le sérum :', ['*est la partie liquide libérée lors de la coagulation du sang', '*contient les anticorps', 'contient les globules rouges', 'est un antigène'], 'Définition du « Retenons ».'),
  M('q30', 'spe', 'Un antigène :', ['*est un corps étranger capable d\'induire une réponse immunitaire', 'est fabriqué par l\'organisme pour se défendre', '*peut être une toxine ou un microbe', 'est toujours un virus'], 'L\'anticorps est dirigé contre l\'antigène.'),
  M('q31', 'spe', 'Les anticorps :', ['*sont des substances dirigées contre un antigène', '*sont spécifiques', 'sont des microbes', 'sont fabriqués par les microbes'], 'Un anticorps antitétanique n\'agit pas contre la toxine diphtérique.'),
  M('q32', 'spe', 'Par rapport à la réponse immunitaire primaire, la réponse secondaire est :', ['*plus rapide', '*plus forte', 'plus lente', 'moins durable'], 'Plus rapide (dès le 4e jour), plus forte (≈ 1000 UI au lieu de ≈ 10 UI) et plus durable.'),
  M('q33', 'spe', 'Lors de la réponse primaire antitétanique (graphique du livre) :', ['*le taux maximal d\'anticorps est d\'environ 10 UI', '*le maximum est atteint environ 2 semaines après l\'injection', 'le taux atteint 1000 UI', 'les anticorps apparaissent immédiatement'], 'Les anticorps apparaissent vers le 7e jour, maximum ≈ 10 UI vers la 2e semaine.'),
  M('q34', 'spe', 'La 2e injection contient de l\'anatoxine tétanique ET de l\'anatoxine diphtérique. On observe :', ['*une réponse secondaire pour les anticorps antitétaniques', '*une réponse primaire pour les anticorps antidiphtériques', 'une réponse secondaire pour les deux', 'aucune réponse'], 'C\'est le premier contact avec l\'anatoxine diphtérique : réponse primaire.'),
  M('q35', 'spe', 'La mémoire immunitaire :', ['*explique pourquoi la réponse secondaire est plus efficace', '*est à la base de la vaccination', 'est à la base de la sérothérapie', 'est une propriété de l\'immunité non spécifique'], 'Le vaccin provoque une réponse primaire ; le vrai microbe déclenche ensuite une réponse secondaire.'),
  /* vaccination et sérothérapie */
  M('q36', 'app', 'La vaccination :', ['*est préventive', '*confère une immunité active', 'confère une immunité passive', 'est curative'], 'On vaccine des personnes saines ; c\'est l\'organisme vacciné qui fabrique ses anticorps.'),
  M('q37', 'app', 'La sérothérapie :', ['*est curative', '*confère une immunité passive', 'a une action tardive', 'protège pendant des années'], 'Action immédiate mais de courte durée.'),
  M('q38', 'app', 'Un vaccin :', ['*contient un germe ou une toxine atténué(e)', '*a gardé son pouvoir immunogène', 'contient des anticorps', 'a gardé son pouvoir pathogène'], 'Il déclenche une réponse immunitaire sans rendre malade.'),
  M('q39', 'app', 'On utilise la sérothérapie :', ['*en urgence après une piqûre de scorpion', '*après une morsure de serpent', 'pour protéger une personne saine pendant des années', 'uniquement avant la maladie'], 'Sérum anti-scorpionique, sérum antivenimeux…'),
  M('q40', 'app', 'Dans la vaccination, les anticorps :', ['*sont élaborés par l\'organisme vacciné', 'sont injectés dans le sang', '*ont une action tardive mais de longue durée', 'ont une action immédiate et de courte durée'], 'Immunité active : l\'organisme travaille lui-même.'),
  M('q41', 'app', 'Dans la sérothérapie, les anticorps :', ['*sont élaborés par un autre organisme', '*sont injectés dans le sang du malade', 'sont fabriqués par le malade', 'agissent toute la vie'], 'Immunité passive : on reçoit des anticorps tout faits.'),
  M('q42', 'app', 'La naissance de la sérothérapie :', ['*Von Behring pense que le sang des animaux guéris de la diphtérie contient des substances anti-diphtériques', '*Roux immunise un cheval avec des doses croissantes et répétées de toxine diphtérique', 'Pasteur invente le vaccin contre la diphtérie en 1894', 'Roux soigne le cheval avec le sang d\'un malade'], '1890 : idée de Von Behring. 1894 : le cheval hyper-immunisé de Roux.'),
  M('q43', 'app', 'Le cheval hyper-immunisé de Roux :', ['*a reçu des doses croissantes et répétées de toxine diphtérique', '*produit de grandes quantités d\'anticorps anti-diphtériques', 'meurt de la diphtérie', 'fabrique un vaccin'], 'Son sérum, transféré aux malades, les guérit.'),
  /* géologie */
  M('q44', 'geo', 'La géologie :', ['*est la science de la Terre', '*est pluridisciplinaire', 'étudie uniquement les fossiles', 'étudie les microbes'], 'Stratigraphie, tectonique, pétrographie, paléontologie…'),
  M('q45', 'geo', 'La stratigraphie étudie :', ['*la disposition des couches de roches (strates), leur épaisseur et leur âge', 'les plis et les failles', 'les fossiles', 'la composition des roches en minéraux'], 'Strates = couches de roches.'),
  M('q46', 'geo', 'La tectonique étudie :', ['la disposition des strates', '*les déformations des couches de roches (plis, failles)', 'les fossiles', 'les minéraux'], 'Tectonique = déformations.'),
  M('q47', 'geo', 'La paléontologie :', ['*étudie les fossiles', '*étudie les restes d\'êtres vivants contenus dans les roches', 'décrit la composition en minéraux', 'étudie les failles'], 'Ex : coquilles de mollusques, dents de requin.'),
  M('q48', 'geo', 'La pétrographie :', ['*décrit la composition des roches en minéraux', 'étudie les fossiles', 'étudie les plis', '*nous apprend qu\'une roche est un assemblage de minéraux'], 'Une roche = matériau terrestre formé par un assemblage de minéraux.')
];
const D = (id) => ({ t: 'qcm2', ...qcmDS.find((x) => x.id === id) });

export const units = [
  {
    id: 'revision', title: 'Révision express du DC1', sub: 'Les microbes · L\'immunité non spécifique', color: '#1FBF75', dark: '#139A5C',
    lessons: [
      {
        id: 'r1', title: 'Flash : les microbes', icon: 'micro', desc: 'Les 4 groupes de microbes en cartes mémo.',
        steps: [
          L('Le DC1 revient au DS1 !', '<p>Ton devoir de synthèse reprend <b>tout le DC1</b>. On fait une révision express : retourne chaque carte <b>après</b> avoir essayé de répondre de tête.</p>', { pingo: 'Dans ton DC1, les erreurs venaient surtout des comparaisons : on insiste dessus !', w: 'groups' }),
          F('Protozoaire : 3 caractéristiques ?', '<b>Unicellulaire</b>, <b>vrai noyau</b> (eucaryote), <b>pas de paroi</b> autour de la membrane → animal.<br><small>Ex : paramécie (cils), amibe (pseudopodes)</small>'),
          F('Champignon microscopique : différence avec un protozoaire ?', 'Sa membrane est <b>entourée d\'une paroi</b>.<br><small>Unicellulaire (levure) ou pluricellulaire filamenteux (moisissures : mycélium)</small>'),
          F('Bactérie : eucaryote ou procaryote ?', '<b>Procaryote</b> : pas de vrai noyau. Une paroi. Multiplication par <b>bipartition</b>.'),
          F('Virus : 3 mots-clés ?', '<b>Acellulaire</b>, <b>parasite obligatoire</b>, taille de quelques <b>dixièmes de µm</b>. Il détruit la cellule infectée.'),
          D('q8'),
          D('q1'),
          { t: 'pairs', q: 'Relie chaque microbe à son effet sur l\'homme', pairs: [['Amibe dysentérique', 'Dysenterie amibienne'], ['Levure', 'Fabrication du pain'], ['VIH', 'SIDA'], ['Bacille lactique', 'Yaourt']] },
          D('q4')
        ]
      },
      {
        id: 'r2', title: 'Flash : les défenses naturelles', icon: 'shield', desc: 'Peau, muqueuses, mucus, suc gastrique.',
        steps: [
          F('Les deux barrières naturelles ?', 'La <b>peau</b> (couche cornée, sueur, larmes) et les <b>muqueuses</b> (mucus).'),
          F('Sueur et larmes : quelles glandes ?', 'Sueur → glandes <b>sudoripares</b>. Larmes → glandes <b>lacrymales</b>. Leur <b>acidité</b> ralentit les microbes.'),
          F('Pourquoi « non spécifique » ?', 'Ces défenses agissent contre <b>tous</b> les microbes, <b>sans distinction</b>.'),
          D('q12'),
          D('q11'),
          TF('Le suc gastrique est très acide et détruit la plupart des microbes avalés.', true, 'C\'est une défense de l\'immunité non spécifique.')
        ]
      },
      { id: 'r3', title: 'Défi : tout le DC1', icon: 'trophy', boss: true, desc: 'Les questions du parcours DC1 + des QCM façon devoir.', fromExam: 'svt-dc1', from: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'i1', 'i2', 'i3'], bank: 'all', tag: 'dc1', n: 12, sort: true }
    ]
  },
  {
    id: 'inflam', title: 'La réaction inflammatoire', sub: 'Quand un microbe franchit la peau', color: '#FF4D5E', dark: '#D93445',
    lessons: [
      {
        id: 'a1', title: 'Les 4 signes', icon: 'flame', desc: 'Rougeur, gonflement, chaleur, douleur.',
        steps: [
          L('Une épine dans le doigt…', '<p>À la suite d\'une <b>piqûre</b> ou d\'une <b>blessure</b>, la barrière naturelle (la peau) est franchie : des microbes, surtout des <b>bactéries</b>, s\'introduisent dans l\'organisme et s\'y <b class="r">multiplient</b>. C\'est l\'<b class="r">infection</b>.</p><p>Le système immunitaire répond alors par des réactions <b>locales non spécifiques</b> : la <b>réaction inflammatoire</b> et la <b>phagocytose</b>.</p>', { w: 'inflammation', pingo: 'Plante l\'épine et regarde ce qui se passe sous la peau !' }),
          Q('L\'infection, c\'est…', ['La pénétration et la multiplication de microbes dans l\'organisme', 'La destruction des microbes par les globules blancs', 'La fabrication d\'anticorps', 'Une maladie forcément mortelle'], 'Les microbes entrent… et se multiplient.'),
          L('Les 4 signes à connaître', '<ul><li><b class="r">Rougeur</b> : dilatation des capillaires sanguins.</li><li><b class="r">Gonflement (œdème)</b> : sortie de liquides du sang vers les tissus.</li><li><b class="r">Chaleur</b> locale : augmentation de l\'afflux sanguin dans la région infectée.</li><li><b class="r">Douleur</b> : stimulation chimique et physique des récepteurs sensoriels de la douleur.</li></ul>', { pingo: 'Astuce : « RGCD » → Rouge, Gonflé, Chaud, Douloureux.' }),
          { t: 'pairs', q: 'Relie chaque signe à sa cause', pairs: [['Rougeur', 'Dilatation des capillaires'], ['Gonflement', 'Sortie de liquides vers les tissus'], ['Chaleur', 'Afflux de sang augmenté'], ['Douleur', 'Récepteurs de la douleur stimulés']] },
          D('q14'),
          L('Les leucocytes arrivent', '<p>Pendant la réaction inflammatoire, des <b>globules blancs</b> (leucocytes) sont attirés vers la zone infectée. Ils sortent des capillaires en se faufilant à travers leur paroi : c\'est la <b class="r">diapédèse</b>.</p><p>Puis ils <b>ingèrent</b> et <b>digèrent</b> les microbes : c\'est la <b>phagocytose</b>.</p>'),
          D('q17'),
          TF('La réaction inflammatoire est un mécanisme de l\'immunité innée (non spécifique).', true, 'C\'est même son mécanisme essentiel.'),
          FILL('La sortie des leucocytes hors des capillaires s\'appelle la ___.', ['diapédèse', 'diapedese'])
        ]
      },
      {
        id: 'a2', title: 'La phagocytose', icon: 'micro', desc: 'Adhésion, ingestion, digestion, rejet.',
        steps: [
          L('Définition', '<p>La <b class="r">phagocytose</b> est un mécanisme de défense immunitaire <b>inné</b> par lequel certains globules blancs (les <b>phagocytes</b>) <b>capturent</b>, <b>englobent</b> et <b>digèrent</b> des éléments étrangers (bactéries…).</p>', { pingo: 'Avance étape par étape : c\'est le schéma de ton cours !' }),
          L('Les étapes', '<p>Avance dans l\'animation.</p>', { w: 'phago2' }),
          { t: 'order', q: 'Remets les étapes dans l\'ordre', items: ['Adhésion : le microbe se fixe au phagocyte', 'Ingestion : les pseudopodes l\'englobent dans un phagosome', 'Digestion : les lysosomes déversent leurs enzymes', 'Rejet des déchets non digérés (exocytose)'] },
          D('q19'),
          D('q20'),
          { t: 'pairs', q: 'Relie chaque mot à sa définition', pairs: [['Phagosome', 'Vésicule qui enferme le microbe'], ['Lysosome', 'Vésicule pleine d\'enzymes'], ['Pseudopodes', 'Englobent le microbe'], ['Exocytose', 'Rejet des déchets']] },
          L('Remarque importante', '<p>Il peut arriver que des bactéries qui se multiplient <b>très rapidement</b> résistent à la phagocytose par les polynucléaires (granulocytes). Elles envahissent alors l\'organisme : c\'est la <b class="r">septicémie</b>, une <b>infection généralisée</b>.</p>'),
          D('q22'),
          FILL('Les vésicules contenant des enzymes s\'appellent les ___.', ['lysosomes'])
        ]
      },
      { id: 'a3', title: 'Défi : l\'inflammation', icon: 'trophy', boss: true, desc: 'Tout sur la réaction inflammatoire et la phagocytose.', from: ['a1', 'a2'], tag: 'inf', n: 8 }
    ]
  },
  {
    id: 'specifique', title: 'L\'immunité spécifique', sub: 'Acquise, spécifique, transférable', color: '#8B5CF6', dark: '#6D3FE0',
    lessons: [
      {
        id: 's1', title: 'Elle est acquise', icon: 'shield', desc: 'Toxine, anatoxine et les souris A et B.',
        steps: [
          L('Une défense sur mesure', '<p>La phagocytose ne sert pas qu\'à digérer les microbes : elle est aussi nécessaire pour déclencher une immunité <b>plus efficace</b>, dirigée <b>spécifiquement</b> contre chaque microbe : l\'<b class="r">immunité spécifique</b>.</p><p>Quelles sont ses propriétés ? Comment aider l\'organisme à la renforcer ? On mène l\'enquête avec des souris.</p>'),
          L('Toxine ou anatoxine ?', '<ul><li>La <b class="r">toxine tétanique</b> : substance toxique sécrétée par le <b>bacille tétanique</b>.</li><li>L\'<b class="g">anatoxine tétanique</b> : toxine rendue <b>inactive</b> par la <b>chaleur</b> et le <b>formol</b> (atténuée).</li></ul>'),
          L('Expérience 1 : le labo des souris', '<p>Fais les injections et observe ce qui arrive 3 semaines plus tard.</p>', { w: 'souris', wo: { exp: 1 }, pingo: 'Teste d\'abord la souris A, puis la souris B.' }),
          L('Conclusion', '<p>L\'introduction de l\'anatoxine tétanique a permis à la souris B d\'<b>acquérir</b> une immunité qu\'elle ne possédait pas avant.</p><p class="big-c">1<sup>re</sup> propriété : l\'immunité spécifique est <b class="r">acquise</b>.</p>'),
          L('Pouvoir pathogène, pouvoir immunogène', '<p>L\'anatoxine a perdu son <b>pouvoir pathogène</b> (= capacité de provoquer une maladie), mais elle reste capable de provoquer une <b>réponse immunitaire</b> : elle possède un <b class="r">pouvoir immunogène</b>.</p><p>La toxine, elle, possède <b>les deux</b> pouvoirs.</p>'),
          D('q24'),
          D('q25'),
          FILL('L\'anatoxine possède un pouvoir ___ mais plus de pouvoir pathogène.', ['immunogène', 'immunogene']),
          TF('L\'anatoxine tétanique tue la souris.', false, 'Elle est atténuée : elle a perdu son pouvoir pathogène.')
        ]
      },
      {
        id: 's2', title: 'Elle est spécifique', icon: 'target', desc: 'Tétanos contre diphtérie : la souris C.',
        steps: [
          L('Expérience 2', '<p>La souris C reçoit de l\'<b>anatoxine tétanique</b>. 3 semaines plus tard, on lui injecte de la <b>toxine diphtérique</b>…</p>', { w: 'souris', wo: { exp: 2 } }),
          L('Conclusion', '<p>L\'immunité contre l\'agent du tétanos (la toxine tétanique) <b>ne protège pas</b> contre la diphtérie (la toxine diphtérique).</p><p class="big-c">2<sup>e</sup> propriété : l\'immunité est <b class="r">spécifique</b>.</p><p>On parle d\'immunité spécifique (= adaptative).</p>'),
          D('q27'),
          TF('Une souris immunisée contre le tétanos est aussi protégée contre la diphtérie.', false, 'L\'immunité est spécifique : elle ne vise que l\'antigène qui l\'a provoquée.'),
          Q('L\'immunité spécifique est aussi appelée…', ['Immunité adaptative', 'Immunité innée', 'Immunité naturelle', 'Phagocytose'], 'Spécifique = adaptative.')
        ]
      },
      {
        id: 's3', title: 'Elle est transférable', icon: 'spin', desc: 'Le sérum des souris D, E, T et F.',
        steps: [
          L('Expérience 3', '<p>On récupère le <b>sérum</b> d\'une souris et on l\'injecte à une autre, avant de lui donner la toxine tétanique. Fais les deux expériences : la vraie et le <b>témoin</b>.</p>', { w: 'souris', wo: { exp: 3 } }),
          L('Conclusion', '<p>Le sérum d\'une souris <b>immunisée</b> contre le tétanos protège une souris non immunisée.</p><p class="big-c">3<sup>e</sup> propriété : l\'immunité spécifique est <b class="r">transférable par le sérum</b>.</p><p>On parle de <b>sérothérapie</b>.</p>'),
          L('Les anticorps', '<p>Les substances contenues dans le sérum de la souris D et responsables de l\'immunité sont les <b class="r">anticorps</b> : des substances <b>dirigées contre un antigène</b>.</p><p>Le <b>sérum</b>, c\'est la partie liquide du sang (avec les anticorps) libérée lors de la <b>coagulation</b>.</p>'),
          D('q28'),
          D('q29'),
          Q('À quoi sert la souris T (expérience témoin) ?', ['Montrer que c\'est bien le sérum d\'une souris immunisée qui protège', 'Fabriquer de l\'anatoxine', 'Produire de la toxine tétanique', 'Prouver que l\'immunité est spécifique'], 'Le sérum de T (non immunisée) ne protège pas F : la protection vient des anticorps de D.'),
          TF('Le sérum est injecté à titre préventif.', false, 'Il est injecté à titre CURATIF, parfois en urgence (morsure de serpent, piqûre de scorpion : sérum anti-scorpionique).')
        ]
      },
      {
        id: 's4', title: 'Réponse primaire et secondaire', icon: 'sparkle', desc: 'Le graphique des anticorps et la mémoire.',
        steps: [
          L('Le graphique à savoir lire', '<p>On dose les anticorps d\'une souris après <b>deux injections</b> : la 1re (semaine 0) contient de l\'anatoxine tétanique ; la 2e, <b>un mois plus tard</b>, contient de l\'anatoxine <b>tétanique</b> et de l\'anatoxine <b>diphtérique</b>.</p><p>Fais avancer le temps et regarde la souris se remplir d\'anticorps.</p>', { w: 'courbeAc', pingo: 'L\'axe des anticorps est en échelle ×10 : 10, 100, 1000 UI.' }),
          L('Comparer les deux réponses', '<table class="cmp"><tr><th></th><th>RI primaire</th><th>RI secondaire</th></tr><tr><td>Début</td><td>vers le <b>7e jour</b></td><td>dès le <b>4e jour</b></td></tr><tr><td>Taux max</td><td>≈ <b>10 UI</b></td><td>≈ <b>1000 UI</b></td></tr><tr><td>Durée</td><td>courte</td><td><b>longue</b></td></tr></table><p>La réponse secondaire est plus <b class="r">rapide</b>, plus <b class="r">forte</b> et plus <b class="r">durable</b> : elle est <b>plus efficace</b>. L\'organisme a gardé une <b>mémoire immunitaire</b>.</p>'),
          { t: 'pairs', q: 'Complète le tableau de comparaison', pairs: [['Début RI primaire', '7e jour'], ['Début RI secondaire', '4e jour'], ['Max RI primaire', '≈ 10 UI'], ['Max RI secondaire', '≈ 1000 UI']] },
          D('q32'),
          D('q34'),
          F('RI II<sup>aire</sup> plus efficace car… ? (3 mots)', 'Plus <b>rapide</b>, plus <b>forte</b> (intense), plus <b>durable</b>.'),
          D('q33'),
          FILL('Les substances du sérum dirigées contre un antigène sont les ___.', ['anticorps', 'Anticorps'])
        ]
      },
      { id: 's5', title: 'Défi : l\'immunité spécifique', icon: 'trophy', boss: true, desc: 'Expériences, anticorps et graphique.', from: ['s1', 's2', 's3', 's4'], tag: 'spe', n: 10 }
    ]
  },
  {
    id: 'applications', title: 'Vaccination et sérothérapie', sub: 'Les applications médicales', color: '#FF8A1F', dark: '#E06D00',
    lessons: [
      {
        id: 'v1', title: 'L\'histoire de la sérothérapie', icon: 'play', desc: 'Le dessin animé : Von Behring, Roux et le cheval.',
        steps: [
          { t: 'story', story: 'sero', title: 'La naissance de la sérothérapie' },
          D('q42'),
          { t: 'order', q: 'Remets l\'histoire dans l\'ordre', items: ['1890 : Von Behring pense que le sang des animaux guéris contient des substances anti-diphtériques', '1894 : Roux injecte au cheval des doses croissantes de toxine diphtérique', 'Le cheval hyper-immunisé fabrique beaucoup d\'anticorps', 'Son sérum est injecté aux malades, qui guérissent'] },
          D('q43'),
          Q('Qui était le docteur Roux ?', ['Un disciple de Pasteur', 'L\'inventeur de la pénicilline', 'Le découvreur du VIH', 'Un élève de Von Behring'], 'Émile Roux travaillait à l\'Institut Pasteur, à Paris.')
        ]
      },
      {
        id: 'v2', title: 'La vaccination', icon: 'shield', desc: 'Une réponse primaire « artificielle » qui protège.',
        steps: [
          L('En quoi consiste le vaccin ?', '<p>Il s\'agit de <b>provoquer une réponse immunitaire primaire</b> dans un organisme par un agent pathogène (antigène) <b class="r">atténué</b> par des moyens physiques (la chaleur…) ou chimiques (le formol…). C\'est une RI I<sup>aire</sup> <b>artificielle</b>.</p><p>Lorsque le vrai agent pathogène s\'introduit pour la 1re fois, c\'est une <b>RI II<sup>aire</sup></b> qui se déclenche : plus efficace car plus <b>intense</b>, plus <b>rapide</b> et plus <b>durable</b>.</p>', { w: 'vaccin' }),
          L('Le vaccin protège… contre un seul microbe', '<p>Le vaccin contient l\'agent de la maladie (bactérie, virus, toxine…) <b>atténué</b> : il a gardé <b>uniquement son pouvoir immunogène</b>. Il protège contre l\'effet pathogène du <b>même antigène</b> et pas d\'un autre : c\'est <b>spécifique</b>.</p>'),
          D('q38'),
          D('q35'),
          FILL('Un vaccin contient un germe ou une toxine ___.', ['atténué', 'atténuée', 'attenue', 'attenuee']),
          TF('Le vaccin a gardé son pouvoir pathogène.', false, 'Il a gardé seulement son pouvoir immunogène.')
        ]
      },
      {
        id: 'v3', title: 'Vaccination ou sérothérapie ?', icon: 'spin', desc: 'Le tableau de comparaison du cours.',
        steps: [
          L('Le grand tableau', '<p>Touche chaque ligne pour comparer.</p>', { w: 'vaxSero', pingo: 'C\'est LE tableau qui tombe au devoir !' }),
          { t: 'sort', q: 'Range chaque caractéristique', groups: { vac: 'Vaccination', sero: 'Sérothérapie' }, items: [['Préventive', 'vac'], ['Curative', 'sero'], ['Immunité active', 'vac'], ['Immunité passive', 'sero'], ['Anticorps fabriqués par la personne', 'vac'], ['Anticorps venant d\'un autre organisme', 'sero'], ['Action tardive', 'vac'], ['Action immédiate', 'sero'], ['Longue durée', 'vac'], ['Courte durée', 'sero'], ['Personnes saines', 'vac'], ['Personnes malades ou à risque', 'sero']] },
          D('q36'),
          D('q37'),
          D('q40'),
          D('q41'),
          D('q39')
        ]
      },
      {
        id: 'v4', title: 'Retenons : les définitions', icon: 'book', desc: 'Les 7 définitions du livre.',
        steps: [
          F('Vaccination ?', 'Traitement <b>préventif</b> destiné à protéger l\'organisme contre un agent infectieux donné, par injection d\'une forme <b>non pathogène</b>.'),
          F('Vaccin ?', 'Germe ou toxine <b>atténué(e)</b> qui, injecté(e) à un organisme, lui permet d\'<b>acquérir une immunité</b> contre l\'agent pathogène.'),
          F('Sérothérapie ?', 'Méthode <b>curative</b> fondée sur l\'injection de <b>sérums contenant des anticorps</b> destinés à neutraliser un agent pathogène donné.'),
          F('Sérum ?', 'Partie <b>liquide</b>, contenant des <b>anticorps</b>, libérée lors de la <b>coagulation</b> du sang.'),
          F('Antigène ?', 'Corps <b>étranger</b> capable d\'<b>induire une réponse immunitaire</b>.'),
          F('Immunité ?', 'Résistance (<b>naturelle</b> ou <b>acquise</b>) d\'un organisme à un agent infectieux (microbes ou toxines).'),
          F('Immunité acquise ?', 'Immunité acquise à la suite d\'un <b>contact</b> avec un antigène, grâce à la fabrication d\'<b>anticorps spécifiques</b> dirigés contre cet antigène.'),
          { t: 'pairs', q: 'Relie chaque mot à sa définition', pairs: [['Vaccin', 'Germe ou toxine atténué'], ['Sérum', 'Liquide de coagulation avec anticorps'], ['Antigène', 'Corps étranger'], ['Sérothérapie', 'Méthode curative']] },
          D('q30'),
          D('q31')
        ]
      },
      { id: 'v5', title: 'Défi : vaccin et sérum', icon: 'trophy', boss: true, desc: 'Vaccination, sérothérapie et définitions.', from: ['v1', 'v2', 'v3', 'v4'], tag: 'app', n: 10 }
    ]
  },
  {
    id: 'geologie', title: 'Sortie géologique', sub: 'Étude d\'un site géologique local', color: '#A0613A', dark: '#7E4A2A',
    lessons: [
      {
        id: 'g1', title: 'La géologie', icon: 'globe', desc: 'Les 4 spécialités de la géologie.',
        steps: [
          L('La science de la Terre', '<p>La <b>géologie</b> (du grec <i>gê</i>, la Terre, et <i>logos</i>, la science) est la <b class="r">science de la Terre</b>. Elle est <b>pluridisciplinaire</b>.</p><p>Touche chaque spécialité.</p>', { w: 'geologie' }),
          { t: 'pairs', q: 'Relie chaque spécialité à ce qu\'elle étudie', pairs: [['Stratigraphie', 'Couches de roches (strates)'], ['Tectonique', 'Plis et failles'], ['Pétrographie', 'Minéraux des roches'], ['Paléontologie', 'Fossiles']] },
          D('q45'),
          D('q47'),
          D('q46'),
          F('Une roche, c\'est quoi ?', 'Un <b>matériau terrestre</b> formé par un <b>assemblage de minéraux</b>.'),
          D('q44')
        ]
      }
    ]
  },
  {
    id: 'final', title: 'Le jour J', sub: 'Entraîne-toi comme au vrai devoir', color: '#2F6BFF', dark: '#1E4FD6',
    lessons: [
      { id: 'x1', title: 'QCM du devoir · 10 points', icon: 'pen', exam: true, free: true, n: 10, minutes: 15, desc: '10 items, une ou deux réponses exactes, noté sur 10 comme ton devoir. Les questions changent à chaque fois !' },
      { id: 'x2', title: 'Le grand défi du DS1', icon: 'crown', boss: true, final: true, desc: '15 questions sur tout le programme. Vise 3 étoiles !', from: ['r1', 'r2', 'a1', 'a2', 's1', 's2', 's3', 's4', 'v1', 'v2', 'v3', 'v4', 'g1'], tag: 'all', n: 15 }
    ]
  }
];

export const bank = [
  ['spe', 'La 1re propriété de l\'immunité spécifique :', ['Elle est acquise', 'Elle est innée', 'Elle est non spécifique', 'Elle est héréditaire']],
  ['spe', 'L\'anatoxine est rendue inactive par…', ['La chaleur et le formol', 'Le froid et le sel', 'Les antibiotiques', 'Les anticorps']],
  ['spe', 'La souris F (sérum de T puis toxine) :', ['Meurt', 'Survit', 'Devient immunisée', 'Fabrique des anticorps antidiphtériques']],
  ['spe', 'Unité du taux d\'anticorps dans le graphique :', ['UI (unité internationale)', 'mg', 'µm', 'mL']],
  ['inf', 'Les globules blancs sont aussi appelés…', ['Leucocytes', 'Hématies', 'Plaquettes', 'Anticorps']],
  ['inf', 'La réaction inflammatoire est une réaction…', ['Locale', 'Généralisée', 'Spécifique', 'Acquise']],
  ['app', 'Le sérum anti-scorpionique est un exemple de…', ['Sérothérapie', 'Vaccination', 'Phagocytose', 'Antibiotique']],
  ['app', 'Le vaccin déclenche chez la personne vaccinée…', ['Une réponse immunitaire primaire', 'Une septicémie', 'Une immunité passive', 'Une réaction allergique']],
  ['app', 'En 1894, le docteur Roux utilise…', ['Un cheval', 'Une vache', 'Un lapin', 'Un singe']]
];

/* l'histoire racontée (voir src/stories/sero.jsx) */
export const lab = null;
