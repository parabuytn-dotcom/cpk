/* Français · 1re année secondaire · Devoir de synthèse 1 (cahier de la classe, photos du 09/12/2026)
   Lecture : le train de banlieue · le Major Thompson et le Tour de France · L'alpage (A. Daudet)
   Langue : les expansions du nom · la nominalisation · vocabulaire (suffixe -ard, adjectifs, homonymes de genre)
   Langue : les verbes attributifs (attribut du sujet, attribut du COD, ex. 1 et 2 p. 58)
   Écrit : la description objective et subjective (Chambord, Paris p. 68), la rédaction « une scène animée »
   Animations : widgets/francais2.js */

const L = (title, html, extra = {}) => ({ t: 'learn', title, html, ...extra });
const Q = (q, a, e) => ({ t: 'qcm', q, a, e });
const TF = (q, ok, e) => ({ t: 'tf', q, ok, e });
const F = (q, a, hint, e) => ({ t: 'fill', q, a: Array.isArray(a) ? a : [a], hint, e });
const CARD = (front, back) => ({ t: 'flash', front, back });
const PAIRS = (q, pairs) => ({ t: 'pairs', q, pairs });
const SORT = (q, groups, items) => ({ t: 'sort', q, groups, items });

export const lab = null;

export const units = [
  /* =================== LECTURE =================== */
  {
    id: 'lect', title: 'Les textes étudiés', sub: 'Lecture · comprendre et repérer les procédés', color: '#FF4D5E', dark: '#D93445',
    lessons: [
      {
        id: 'l1', title: 'Le train de banlieue', icon: 'book', desc: 'Routine, monotonie et froideur des relations.',
        steps: [
          L('Ce que montre le texte', '<p>Le narrateur décrit les voyageurs d\'un <b>train de banlieue</b>.</p><ul><li>La précision des places indiquées, surtout pour les trois voyageurs, dévoile <b class="r">la routine et la monotonie quotidienne</b> : chaque jour, chacun à sa place.</li><li>Le narrateur <b class="r">critique les relations humaines en France</b> à travers l\'<b>image caricaturale</b> (amusante) des passagers et à travers certains <b>procédés d\'écriture</b>.</li></ul>', { pingo: 'Caricatural : on exagère les traits de quelqu\'un pour s\'en moquer, comme dans une caricature dessinée.' }),
          L('Trois procédés d\'écriture', '<p>Touche chaque procédé, puis appuie sur <b>Analyser</b>.</p>', { w: 'figures', wo: { set: 'train' } }),
          CARD('Le néologisme « mornitude » ?', 'Un mot <b>inventé</b> par l\'auteur :<br><b>morne</b> (tristesse) + <b>solitude</b><br><small>→ il accentue la froideur des relations</small>'),
          CARD('Le refrain du texte ?', '« <b>Nous, ses voisins du train de banlieue</b> »<br><small>une phrase répétée plusieurs fois</small>'),
          Q('Que dévoile la précision des places des voyageurs ?', ['La routine et la monotonie quotidienne', 'La joie du voyage', 'Le danger du train', 'La richesse des passagers'], 'Chacun à sa place, tous les jours : c\'est la routine.'),
          Q('Le narrateur critique…', ['Les relations humaines en France', 'Les horaires des trains', 'La vie à la campagne', 'Le prix des billets'], 'Il le fait par l\'image caricaturale des passagers et par des procédés d\'écriture.'),
          Q('« tenant son attaché-case comme un bouclier devant lui » : quel procédé ?', ['Une comparaison', 'Une métaphore', 'Un refrain', 'Un néologisme'], 'Il y a un outil de comparaison : « comme ».'),
          TF('« Mornitude » est un mot qu\'on trouve dans le dictionnaire.', false, 'C\'est un néologisme : un mot inventé (morne + solitude).'),
          Q('L\'image que le narrateur donne des passagers est…', ['Caricaturale (amusante)', 'Tragique', 'Neutre et objective', 'Héroïque'], 'Il exagère leurs attitudes pour critiquer.'),
          Q('Que met en valeur le néologisme « mornitude » ?', ['La froideur des relations', 'La vitesse du train', 'La beauté de la banlieue', 'La bonne humeur des voyageurs'], 'Morne + solitude : tristesse et isolement.')
        ]
      },
      {
        id: 'l2', title: 'Les mots de la banlieue', icon: 'globe', desc: 'Périphérie, faubourg, rame… et le suffixe -ard.',
        steps: [
          L('Autour de la ville, dans le train', '<p>Touche chaque zone de la ville, puis chaque partie du train.</p>', { w: 'banlieue' }),
          PAIRS('Associe chaque mot à sa définition', [['La périphérie', 'Zone située autour d\'une ville'], ['Le faubourg', 'Quartier situé à la périphérie d\'une ville'], ['La banlieue', 'Communes qui entourent une grande ville'], ['La rame', 'Voitures ou wagons qui forment un train']]),
          TF('Une « voiture » de train sert au transport des marchandises.', false, 'La voiture transporte des voyageurs. Le wagon transporte des marchandises ou des voyageurs.'),
          L('Le suffixe -ard', '<p>Le suffixe <b>-ard</b> forme des noms qui ont souvent un sens <b>péjoratif</b> ou familier. Touche un mot pour le fabriquer.</p>', { w: 'suffixe' }),
          PAIRS('Que veut dire chaque mot en -ard ?', [['Un clochard', 'Un sans-abri'], ['Un mouchard', 'Un espion, un délateur'], ['Un taulard', 'Un prisonnier'], ['Un grognard', 'Un ancien soldat']]),
          Q('Un « banlieusard » est…', ['Une personne qui habite en banlieue', 'Un conducteur imprudent', 'Un ancien soldat', 'Un employé des chemins de fer'], 'banlieue + -ard'),
          F('Un conducteur imprudent est un ___ .', 'chauffard', 'chauffeur + -ard'),
          Q('Un « charognard » est…', ['Un animal qui mange les cadavres', 'Un prisonnier', 'Un espion', 'Un sans-abri'], 'charogne + -ard'),
          CARD('Wagon, voiture, rame ?', '<b>Wagon</b> : véhicule pour les marchandises ou les voyageurs<br><b>Voiture</b> : véhicule d\'un train pour les voyageurs<br><b>Rame</b> : l\'ensemble des voitures ou des wagons qui forment un train')
        ]
      },
      {
        id: 'l3', title: 'Le Major Thompson', icon: 'rocket', desc: 'Étude de texte p. 60 : pourquoi a-t-on arrêté la circulation ?',
        steps: [
          L('La situation', '<p>La scène se passe <b>sur une route de France</b>, lors d\'une traversée <b>entre les Pyrénées et Paris</b>. La circulation est arrêtée et le Major Thompson <b>ne comprend pas tout de suite pourquoi</b>. Suis ses hypothèses !</p>', { w: 'thompson' }),
          { t: 'order', q: 'Remets les idées du Major Thompson dans l\'ordre', items: ['L\'arrestation d\'un criminel', 'Le passage d\'un défilé militaire', 'Le passage du président de la République', 'En réalité : le Tour de France à bicyclette'] },
          Q('Où se passe la scène ?', ['Sur une route de France, entre les Pyrénées et Paris', 'Dans un train de banlieue', 'Dans les Alpes', 'Dans une rue de Londres'], 'Question 1 de l\'étude de texte.'),
          TF('Le Major Thompson a tout de suite compris pourquoi on avait arrêté la circulation.', false, 'Non : il fait trois hypothèses avant de comprendre.'),
          Q('Quelle est sa première hypothèse ?', ['L\'arrestation d\'un criminel', 'Un défilé militaire', 'Le passage du président', 'Un accident de la route'], '« On était sur le point de cerner un bandit de grand chemin. »'),
          Q('En réalité, il s\'agissait…', ['Du Tour de France à bicyclette', 'D\'un défilé militaire', 'Du passage du président de la République', 'D\'une course automobile'], 'Question 4.'),
          SORT('Ces mots appartiennent-ils au champ lexical de la surprise ?', { s: 'Surprise', n: 'Autre' }, [['surprise', 's'], ['étrange', 's'], ['curieusement', 's'], ['stupéfait', 's'], ['route', 'n'], ['circulation', 'n'], ['bicyclette', 'n']]),
          CARD('Le champ lexical de la surprise dans le texte ?', '<b>surprise, étrange, curieusement, stupéfait</b>')
        ]
      },
      {
        id: 'l4', title: 'L\'alpage · A. Daudet', icon: 'leaf', desc: 'Le retour des troupeaux : une vie simple et heureuse.',
        steps: [
          L('Synthèse', '<p>Dans ce texte, l\'auteur décrit <b>le retour des troupeaux de l\'alpage</b>. Cet événement est accueilli par <b>les villageois, les fermiers et la basse-cour</b>.</p><p>La description est <b class="r">subjective</b>, d\'où l\'emploi d\'un <b>vocabulaire mélioratif</b> : <i>défilé, joyeusement, formidable, parfum, grise</i> (verbe griser = exciter), <i>fait danser</i>.</p>'),
          L('Le vocabulaire du texte', '<ul><li><b>L\'alpage</b> : les pâturages de haute montagne, dans les Alpes, où l\'on fait monter les troupeaux pendant l\'été.</li><li><b>La Provence</b> : région du Sud de la France, connue pour son soleil, sa nature et ses traditions.</li><li><b>Le bétail</b> = le troupeau.</li><li><b>Le pâturage</b> : un terrain couvert d\'herbe réservé au bétail.</li><li><b>La vie pastorale</b> : la vie des bergers, la vie champêtre, connue pour l\'élevage et le pâturage.</li></ul>'),
          L('Les images du texte', '<p>Touche chaque procédé, puis appuie sur <b>Analyser</b>.</p>', { w: 'figures', wo: { set: 'alpage' } }),
          L('Conclusion', '<div class="memo">L\'auteur nous donne une <b>image valorisante de la vie pastorale</b> (des bergers) : ils mènent une vie <b>simple, libre, paisible et heureuse</b>.</div>'),
          Q('Qui accueille le retour des troupeaux ?', ['Les villageois, les fermiers et la basse-cour', 'Les touristes', 'Les soldats', 'Les voyageurs du train'], 'Relis la synthèse.'),
          Q('« La basse-cour est comme folle » : quel est le comparant ?', ['folle', 'la basse-cour', 'comme', 'est'], 'Comparé : la basse-cour · outil : comme · comparant : folle (= agitée, excitée).'),
          Q('« Les volailles accueillent les troupeaux par un formidable coup de trompette » est…', ['Une métaphore', 'Une comparaison', 'Un néologisme', 'Un refrain'], 'Pas d\'outil de comparaison : les cris des volailles deviennent un coup de trompette.'),
          TF('Dans le texte, « grise » est un verbe qui veut dire « exciter ».', true, 'Griser = exciter, enivrer de joie.'),
          PAIRS('Associe chaque mot à son sens', [['Le bétail', 'Le troupeau'], ['Le pâturage', 'Un terrain couvert d\'herbe pour le bétail'], ['La Provence', 'Une région du Sud de la France'], ['La vie pastorale', 'La vie des bergers']]),
          Q('Quelle image l\'auteur donne-t-il de la vie des bergers ?', ['Valorisante : simple, libre, paisible et heureuse', 'Dure et triste', 'Dangereuse', 'Ennuyeuse et monotone'], 'C\'est l\'idée de la conclusion.')
        ]
      },
      { id: 'l5', title: 'Défi : les textes', icon: 'trophy', boss: true, desc: 'Lecture et vocabulaire des trois textes.', from: ['l1', 'l2', 'l3', 'l4'], bank: 'lec', n: 10 }
    ]
  },

  /* =================== EXPANSIONS DU NOM =================== */
  {
    id: 'exp', title: 'Les expansions du nom', sub: 'Langue · tout ce qui enrichit un nom', color: '#2F6BFF', dark: '#1E4FD6',
    lessons: [
      {
        id: 'e1', title: 'Épithète et complément du nom', icon: 'pen', desc: 'Les deux expansions collées au nom.',
        steps: [
          L('Enrichir un nom', '<p>Une <b>expansion du nom</b> ajoute une information au nom. Il y en a <b>quatre</b> : l\'adjectif épithète, le complément du nom, la subordonnée relative et l\'apposition. Ajoute-les une par une !</p>', { w: 'expansions' }),
          L('I. L\'adjectif qualificatif épithète', '<p>Il se place <b>juste avant ou juste après le nom</b>, sans virgule. On trouve :</p><ul><li>un <b>adjectif</b> : la <u>jeune</u> <u>jolie</u> fille <u>blonde</u> · un Noir <u>filiforme</u> · une dame <u>importante</u></li><li>un <b>adverbe + adjectif</b> : une dame <u>très importante</u></li></ul>'),
          L('II. Le complément du nom', '<p>C\'est un <b>groupe prépositionnel</b> :</p><div class="memo">préposition (<b>à, de, pour, par, sans</b>…) + <b>nom</b> ou <b>infinitif</b></div><ul><li>des souliers orange <u>à talons épais</u> <small>(orange : adjectif de couleur)</small></li><li>le train <u>de banlieue</u> · curieuses chemises <u>des îles</u></li><li>une machine <u>à coudre</u> · un fer <u>à repasser</u> → préposition + infinitif</li></ul>'),
          SORT('Épithète ou complément du nom ?', { ep: 'Adjectif épithète', cdn: 'Complément du nom' }, [['un oiseau nocturne', 'ep'], ['un oiseau de nuit', 'cdn'], ['la brise marine', 'ep'], ['la brise de la mer', 'cdn'], ['une machine à coudre', 'cdn'], ['une dame importante', 'ep'], ['le train de banlieue', 'cdn'], ['les pays nordiques', 'ep']]),
          PAIRS('Exercice 4 p. 51 : remplace l\'adjectif par un complément du nom', [['Un oiseau nocturne', 'Un oiseau de nuit'], ['La brise marine', 'La brise de la mer'], ['Les pays nordiques', 'Les pays du nord'], ['La réunion familiale', 'La réunion de famille']]),
          Q('Dans « une machine à coudre », « à coudre » est…', ['Un complément du nom (préposition + infinitif)', 'Un adjectif épithète', 'Une apposition', 'Une subordonnée relative'], 'à + coudre (infinitif).'),
          Q('« des souliers orange à talons épais » : quelles sont les expansions de « souliers » ?', ['« orange » (épithète) et « à talons épais » (complément du nom)', 'Seulement « orange »', 'Seulement « épais »', 'Il n\'y en a aucune'], '« épais » complète « talons », pas « souliers ».'),
          TF('Le complément du nom commence toujours par une préposition.', true, 'C\'est un groupe prépositionnel.')
        ]
      },
      {
        id: 'e2', title: 'La subordonnée relative', icon: 'target', desc: 'qui, que, dont, où, lequel…',
        steps: [
          L('III. La proposition subordonnée relative', '<p>Elle complète un nom (l\'<b>antécédent</b>) et elle est introduite par un <b>pronom relatif</b>.</p><table class="fr-tbl"><tr><th>Simples</th><th>Composés</th></tr><tr><td><b>qui</b> → sujet<br><b>que</b> → COD<br><b>dont</b> → COI ou complément du nom<br><b>où</b> → lieu / temps</td><td>lequel, laquelle<br>lesquels, lesquelles<br>auquel, à laquelle<br>duquel, de laquelle</td></tr></table>'),
          L('Fusionne les deux phrases', '<p>Choisis le bon pronom relatif : le nom répété disparaît et la relative se colle à son antécédent.</p>', { w: 'relatif' }),
          CARD('qui · que · dont · où : leur fonction ?', '<b>qui</b> → sujet<br><b>que</b> → COD<br><b>dont</b> → COI ou complément du nom<br><b>où</b> → complément de lieu ou de temps'),
          Q('Le sentier ___ j\'avais suivi était trop étroit.', ['que', 'qui', 'dont', 'où'], 'J\'avais suivi le sentier : COD → que.'),
          Q('L\'obscurité ___ augmentait rendait la piste de moins en moins visible.', ['qui', 'que', 'dont', 'où'], 'L\'obscurité augmentait : sujet → qui.'),
          Q('Il longeait le bord du fleuve ___ le flot clapotait doucement.', ['où', 'que', 'dont', 'qui'], 'Le flot clapotait là : lieu → où.'),
          Q('J\'aperçus une petite plage ___ le sable fin s\'étendait à perte de vue.', ['dont', 'que', 'où', 'qui'], 'Le sable DE la plage : complément du nom → dont.'),
          PAIRS('Exercice 6 p. 52 : remplace la relative par un adjectif', [['Une personne qui croit tout ce qu\'on lui dit', 'Crédule, naïve'], ['Un homme qui ne sait ni lire ni écrire', 'Analphabète'], ['Des propos qui n\'ont pas de sens', 'Insensés'], ['Un roman que beaucoup de gens connaissent', 'Célèbre, connu']]),
          L('Exercice 7 p. 52 : attention aux erreurs !', '<p>Le pronom relatif <b>remplace déjà</b> le nom : on ne le répète pas avec <b>en</b> ou <b>y</b>. Et il faut le pronom qui correspond à la construction du verbe.</p><div class="memo">parler <b>de</b> qqch → <b>dont</b> · passer ses vacances <b>dans</b> un lieu → <b>où</b> · grimper <b>sur</b> → <b>sur lequel</b></div>'),
          Q('Corrige : « Voici la vieille maison que je t\'en avais parlé. »', ['Voici la vieille maison dont je t\'avais parlé.', 'Voici la vieille maison que je t\'avais parlé.', 'Voici la vieille maison où je t\'en avais parlé.', 'Voici la vieille maison qui je t\'avais parlé.'], 'Parler DE la maison → dont, qui remplace déjà « en ».'),
          Q('Corrige : « Ce village de montagne où j\'y passe mes vacances est très agréable. »', ['…où je passe mes vacances…', '…que j\'y passe mes vacances…', '…dont j\'y passe mes vacances…', '…où j\'en passe mes vacances…'], '« où » remplace déjà « y ».'),
          Q('Corrige : « Cet arbre que j\'y ai souvent grimpé est centenaire. »', ['Cet arbre sur lequel j\'ai souvent grimpé est centenaire.', 'Cet arbre que j\'ai souvent grimpé est centenaire.', 'Cet arbre dont j\'y ai souvent grimpé est centenaire.', 'Cet arbre qui j\'ai souvent grimpé est centenaire.'], 'Grimper SUR l\'arbre → sur lequel.'),
          Q('« Vous pouvez emporter tous les livres que vous n\'avez pas ___ . »', ['lus', 'lu', 'lue', 'lues'], 'Avec avoir, le participe s\'accorde avec le COD placé avant (que = les livres) → lus.'),
          TF('« Je te conseille d\'aller voir ce film qui m\'a beaucoup plu. » Cette phrase est correcte.', true, '« qui » est sujet de « a plu ».')
        ]
      },
      {
        id: 'e3', title: 'L\'apposition', icon: 'sparkle', desc: 'L\'expansion détachée par une virgule.',
        steps: [
          L('IV. L\'apposition', '<p>C\'est une expansion <b>détachée</b> du nom <b>par une virgule</b> (ou deux). Choisis sa nature :</p>', { w: 'apposition' }),
          CARD('L\'apposition peut être…', 'un <b>GN</b> · un <b>pronom</b> · un <b>adjectif qualificatif</b> · un <b>participe présent</b> · un <b>participe passé</b> · une <b>relative</b><br><small>toujours détachée par une virgule</small>'),
          SORT('Épithète (collée) ou apposition (détachée) ?', { ep: 'Épithète', app: 'Apposition' }, [['La mère inquiète cherche ses enfants.', 'ep'], ['Inquiète, la mère cherche ses enfants.', 'app'], ['La mère effrayée appelle.', 'ep'], ['La mère, effrayée, appelle.', 'app'], ['Un voyageur pressé descend.', 'ep'], ['Pressé, un voyageur descend.', 'app']]),
          Q('« La mère, effrayée, appela ses enfants. » « effrayée » est une apposition. Sa nature ?', ['Participe passé', 'Participe présent', 'Groupe nominal', 'Subordonnée relative'], 'effrayer → effrayé(e).'),
          Q('« La dame, elle, observe les passagers. » L\'apposition est…', ['Un pronom', 'Un groupe nominal', 'Un adjectif', 'Une relative'], '« elle » est un pronom personnel.'),
          Q('« La mère, ne les voyant plus, s\'affola. » L\'apposition est…', ['Un participe présent', 'Un participe passé', 'Un adjectif', 'Un GN'], 'voyant : participe présent (-ant).'),
          Q('« La mère, qui a raté le train, … » L\'apposition est…', ['Une subordonnée relative', 'Un groupe nominal', 'Un pronom', 'Un participe passé'], 'Elle est introduite par « qui ».'),
          Q('Quelle phrase contient une apposition ?', ['Mon voisin, un homme discret, prend le train chaque matin.', 'Mon voisin discret prend le train chaque matin.', 'Le voisin de ma tante prend le train.', 'Le voisin qui habite en face prend le train.'], 'Seule la première a une expansion détachée par des virgules.'),
          TF('L\'apposition est détachée du nom par une virgule.', true, 'C\'est ce qui la distingue de l\'épithète.')
        ]
      },
      { id: 'e4', title: 'Défi : les expansions du nom', icon: 'trophy', boss: true, desc: 'Épithète, complément du nom, relative, apposition.', from: ['e1', 'e2', 'e3'], bank: 'exp', n: 10 }
    ]
  },

  /* =================== NOMINALISATION ET VOCABULAIRE =================== */
  {
    id: 'voc', title: 'Nominalisation et vocabulaire', sub: 'Langue · du verbe au nom, les mots qui changent de sens', color: '#8B5CF6', dark: '#6D3FE0',
    lessons: [
      {
        id: 'n1', title: 'La nominalisation', icon: 'gear', desc: 'Transformer un verbe ou un adjectif en nom.',
        steps: [
          L('Nominaliser', '<p><b>Nominaliser</b> = changer en un <b>nom</b> :</p><ul><li><b>verbe → nom</b> : traverser → la traversée</li><li><b>adjectif → nom</b> : étrange → l\'étrangeté</li></ul><p>On peut ainsi transformer une <b>phrase verbale</b> en <b>phrase nominale</b>. Mets un mot dans la machine !</p>', { w: 'nominal' }),
          L('Exercice 2 p. 62', '<ul><li>La traversée + de + les Pyrénées → <b>la traversée des Pyrénées</b></li><li><b>L\'interruption du trafic</b></li><li><b>La conversation du public avec les gendarmes</b></li><li><b>L\'étrangeté de cette course</b></li><li><b>L\'obéissance à ses parents</b></li><li><b>La présence de tous les élèves</b></li></ul><div class="memo">de + le = <b>du</b> · de + les = <b>des</b></div>'),
          PAIRS('Associe le mot à son nom', [['traverser', 'la traversée'], ['interrompre', 'l\'interruption'], ['obéir', 'l\'obéissance'], ['étrange', 'l\'étrangeté']]),
          F('Nominalise : « présent » → la ___', 'présence', 'adjectif → nom'),
          F('Nominalise : « converser » → la ___', 'conversation', 'verbe → nom'),
          Q('« Le trafic est interrompu. » Quelle est la phrase nominale ?', ['L\'interruption du trafic', 'L\'interrompu du trafic', 'Le trafic de l\'interruption', 'L\'interrompement du trafic'], 'interrompre → l\'interruption ; de + le = du.'),
          Q('« Ils traversent les Pyrénées. » →', ['La traversée des Pyrénées', 'La traversée de les Pyrénées', 'Le traversement des Pyrénées', 'La travers des Pyrénées'], 'de + les = des.'),
          TF('« L\'obéissance à ses parents » est une phrase nominale.', true, 'Il n\'y a plus de verbe conjugué : le noyau est le nom « obéissance ».')
        ]
      },
      {
        id: 'n2', title: 'Des noms aux adjectifs', icon: 'star', desc: 'Saisons, moments, les cinq sens, et le verbe monter.',
        steps: [
          L('Saisons, moments et sens', '<p>Choisis un moment de la journée ou de l\'année, puis passe aux <b>cinq sens</b>.</p>', { w: 'adjrel' }),
          PAIRS('Exercice 3 : associe le nom à son adjectif', [['le printemps', 'printanier'], ['l\'été', 'estival'], ['l\'automne', 'automnal'], ['le matin', 'matinal']]),
          TF('« Diurne » est le contraire de « nocturne ».', true, 'Un oiseau nocturne vit la nuit ; un oiseau diurne vit le jour.'),
          F('Une journée d\'été est une journée ___ .', 'estivale', 'adjectif au féminin'),
          F('La lumière du matin est la lumière ___ .', 'matinale', 'adjectif au féminin'),
          PAIRS('Exercice 4 : à chaque sens son adjectif', [['la vue', 'le sens visuel'], ['l\'ouïe', 'le sens auditif'], ['l\'odorat', 'le sens olfactif'], ['le goût', 'le sens gustatif'], ['le toucher', 'le sens tactile']]),
          L('Exercice 6 : un verbe, plusieurs noms', '<p class="fr-ex">Les coureurs sont essoufflés par une pénible <b>montée</b>.</p><p><b>monter</b> donne trois noms :</p><ul><li><b>le montage</b> (d\'un film, d\'une vidéo) = l\'assemblage</li><li><b>la montée</b> ≠ la descente : l\'action de monter</li><li><b>la monture</b> : l\'animal sur lequel on monte (cheval, chameau)</li></ul>'),
          Q('Le cavalier caresse sa ___ .', ['monture', 'montée', 'montage', 'monte'], 'L\'animal sur lequel on monte.'),
          Q('Le ___ de cette vidéo a pris des heures.', ['montage', 'montée', 'monture', 'mont'], 'Montage = assemblage.')
        ]
      },
      {
        id: 'n3', title: 'Un mot, deux sens', icon: 'half', desc: 'Isolement ou isolation ? Un voile ou une voile ?',
        steps: [
          L('Exercice 7 : un verbe, deux noms de sens différents', '<table class="fr-tbl"><tr><th>Verbe</th><th>Nom 1</th><th>Nom 2</th></tr><tr><td>isoler</td><td>l\'<b>isolement</b> = la solitude</td><td>l\'<b>isolation</b> (des fils)</td></tr><tr><td>arrêter</td><td>l\'<b>arrestation</b> (des personnes)</td><td>l\'<b>arrêt</b></td></tr><tr><td>déchirer</td><td>la <b>déchirure</b> (du muscle)</td><td>le <b>déchirement</b> (sentiment)</td></tr><tr><td>libre / libérer</td><td>la <b>liberté</b></td><td>la <b>libération</b> (d\'un prisonnier, d\'un pays)</td></tr></table>'),
          Q('Le vieil homme souffre de l\'___ : personne ne lui rend visite.', ['isolement', 'isolation', 'isolage', 'isolité'], 'Isolement = solitude.'),
          Q('L\'___ des fils électriques évite les accidents.', ['isolation', 'isolement', 'isolage', 'isolité'], 'Isolation des fils.'),
          Q('Les policiers ont procédé à l\'___ du voleur.', ['arrestation', 'arrêt', 'arrêtage', 'arrêtement'], 'Arrestation : pour les personnes.'),
          Q('Après le match, il souffre d\'une ___ musculaire.', ['déchirure', 'déchirement', 'déchirage', 'déchire'], 'Déchirure : du muscle. Déchirement : un sentiment.'),
          Q('La ___ du pays a été fêtée dans toutes les villes.', ['libération', 'liberté', 'librairie', 'libre'], 'Libération d\'un pays.'),
          L('Exercice 8 : un ou une ?', '<p>Certains noms <b>changent de sens</b> selon leur <b>genre</b>. Touche « un » ou « une ».</p>', { w: 'homonymes' }),
          PAIRS('Un ou une ? Associe', [['Une voile', 'La toile qui fait avancer le bateau'], ['Un voile', 'Un foulard qui cache'], ['Un moule', 'Pour faire un gâteau'], ['Une moule', 'Un fruit de mer']]),
          PAIRS('Encore des noms à double sens', [['Une mémoire', 'Le souvenir'], ['Un mémoire', 'Un projet écrit, un travail de recherche'], ['Les Mémoires', 'Une autobiographie'], ['Un mode de vie', 'Une manière, une façon de vivre']]),
          TF('« Voiler » veut dire cacher et « dévoiler » veut dire montrer.', true, 'Dévoiler ≠ voiler.'),
          Q('Elle suit toujours ___ : elle porte les vêtements à la tendance.', ['la mode', 'le mode', 'la mémoire', 'le moule'], 'La mode = la tendance.')
        ]
      },
      { id: 'n4', title: 'Défi : nominalisation et vocabulaire', icon: 'trophy', boss: true, desc: 'Du verbe au nom, adjectifs, homonymes.', from: ['n1', 'n2', 'n3'], bank: 'voc', n: 10 }
    ]
  },

  /* =================== LANGUE : LES VERBES ATTRIBUTIFS =================== */
  {
    id: 'attr', title: 'Les verbes attributifs', sub: 'Langue · attribut du sujet et attribut du COD', color: '#14B8C4', dark: '#0E93A0',
    lessons: [
      {
        id: 'a1', title: 'L\'attribut du sujet', icon: 'tag', desc: 'Être, devenir, rester, sembler… : les verbes d\'état.',
        steps: [
          L('Sujet + verbe d\'état + attribut', '<p class="fr-formula"><b>Sujet</b> + <b>verbe d\'état</b> + <b class="g">attribut du sujet</b></p><p>L\'<b>attribut du sujet</b> donne une <b>qualité</b> ou une <b>caractéristique</b> du sujet, <b>par l\'intermédiaire d\'un verbe d\'état</b> (verbe attributif).</p><p><i>Sami <u>est</u> <b class="g">calme</b>.</i> → « calme » dit comment est Sami.</p>', { pingo: 'Astuce : on peut souvent remplacer le verbe d\'état par « = ». Sami = calme.' }),
          L('Quatre sortes de verbes d\'état', '<p>Chaque verbe d\'état dit <b>quel genre d\'état</b> on donne au sujet. Touche chaque verbe.</p>', { w: 'etat' }),
          CARD('être ?', 'un <b>état réel</b><br><small>Sami est calme.</small>'),
          CARD('devenir ?', 'un <b>changement d\'état</b><br><small>Sami devient calme.</small>'),
          CARD('demeurer, rester ?', 'le <b>maintien dans le même état</b><br><small>Sami reste calme.</small>'),
          CARD('paraître, sembler, avoir l\'air, passer pour ?', 'un <b>état apparent</b><br><small>Sami semble calme.</small>'),
          SORT('Quel état exprime le verbe ?', { r: 'État réel', c: 'Changement', m: 'Maintien', a: 'Apparent' }, [['Le ciel est gris.', 'r'], ['La chenille devient papillon.', 'c'], ['Le magasin demeure fermé.', 'm'], ['Il reste silencieux.', 'm'], ['Tu sembles fatigué.', 'a'], ['Elle a l\'air heureuse.', 'a'], ['Il passe pour un génie.', 'a']]),
          Q('« La mer paraît calme. » Le verbe exprime…', ['Un état apparent', 'Un état réel', 'Un changement d\'état', 'Le maintien dans le même état'], 'Paraître, sembler, avoir l\'air, passer pour : l\'état est apparent.'),
          Q('« Le village demeure tranquille. » Le verbe exprime…', ['Le maintien dans le même état', 'Un changement d\'état', 'Un état apparent', 'Une action'], 'Demeurer = rester.'),
          F('« Mon petit frère ___ grand. » (changement d\'état, présent)', ['devient'], 'verbe devenir', 'Devenir exprime un changement d\'état.'),
          TF('Dans « Le directeur est absent », « absent » est attribut du sujet.', true, 'Sujet « le directeur » + verbe d\'état « est » + attribut « absent ».'),
          TF('Dans « Le directeur mange une pomme », « une pomme » est attribut du sujet.', false, '« manger » n\'est pas un verbe d\'état : « une pomme » est COD.')
        ]
      },
      {
        id: 'a2', title: 'La classe de l\'attribut', icon: 'pen', desc: 'Adjectif, infinitif, nom, pronom ou complétive.',
        steps: [
          L('Cinq classes grammaticales', '<p>L\'attribut du sujet peut être :</p><ul><li>un <b>adjectif</b> ou un <b>groupe adjectival</b> <small>(attention à l\'<b>accord</b>)</small></li><li>un <b>infinitif</b> : <i>Leur désir est <u>de connaître la vérité</u>.</i></li><li>un <b>nom</b> (commun / propre)</li><li>un <b>pronom</b> : <i>Ces documents sont <u>les miens</u>.</i></li><li>une <b>proposition subordonnée conjonctive complétive</b> : verbe + <b>que</b> + sujet + verbe</li></ul><p>Touche chaque classe.</p>', { w: 'attrclasse' }),
          L('L\'accord de l\'adjectif attribut', '<p>L\'adjectif attribut <b>s\'accorde en genre et en nombre avec le sujet</b>.</p><table class="fr-tbl"><tr><td>Le garçon est <b>attentif</b>.</td><td>La fille est <b>attentive</b>.</td></tr><tr><td>Les garçons sont <b>attentifs</b>.</td><td>Les filles sont <b>attentives</b>.</td></tr></table><p>Dans la complétive, <b>que</b> est une <b>conjonction de subordination</b> (ce n\'est pas un pronom relatif : il ne remplace aucun nom).</p>'),
          PAIRS('Associe chaque phrase à la classe de son attribut', [['Leur désir est de connaître la vérité.', 'Infinitif'], ['Ces documents sont les miens.', 'Pronom'], ['Mon père est médecin.', 'Nom'], ['La route semble très dangereuse.', 'Groupe adjectival'], ['Mon souhait est que tu réussisses.', 'Complétive']]),
          Q('« Ces documents sont les miens. » L\'attribut est…', ['Un pronom (possessif)', 'Un adjectif', 'Un nom propre', 'Un infinitif'], '« les miens » remplace « mes documents ».'),
          Q('« L\'essentiel est que tu sois là. » L\'attribut est…', ['Une subordonnée conjonctive complétive', 'Une subordonnée relative', 'Un infinitif', 'Un groupe adjectival'], 'verbe + que + sujet + verbe ; « que » est une conjonction de subordination.'),
          Q('Dans la complétive, « que » est…', ['Une conjonction de subordination', 'Un pronom relatif', 'Un adverbe', 'Un COD'], 'Il relie la subordonnée au verbe sans remplacer de nom.'),
          F('« Mes sœurs sont devenues (grand) ___. »', ['grandes'], 'accord avec « mes sœurs »', 'Féminin pluriel : grandes.'),
          F('« Cette histoire paraît (vrai) ___. »', ['vraie'], 'accord avec « cette histoire »', 'Féminin singulier : vraie.'),
          TF('« Partir est mon rêve » et « Mon rêve est de partir » : « de partir » est un infinitif attribut.', true, 'L\'infinitif « (de) partir » est attribut du sujet « mon rêve ».')
        ]
      },
      {
        id: 'a3', title: 'L\'attribut du COD', icon: 'target', desc: 'On a jugé l\'accusé coupable.',
        steps: [
          L('Sujet + verbe + COD + attribut du COD', '<p class="fr-formula"><b>Sujet</b> + <b>verbe</b> + <b class="b">COD</b> + <b class="g">attribut du COD</b></p><p>L\'<b>attribut du COD</b> donne une qualité ou une caractéristique <b>au COD</b> (et non au sujet). Il peut être un <b>adjectif</b> ou un <b>nom</b>.</p><p>Si le COD est un <b>pronom</b>, il se place avant le verbe :</p><p class="fr-formula"><b>Sujet</b> + <b class="b">COD (pronom)</b> + <b>verbe</b> + <b class="g">attribut du COD</b></p><p>Touche <b>Pronom</b> pour voir le COD se déplacer.</p>', { w: 'attrcod' }),
          L('Les verbes qui l\'introduisent', '<ul><li><b>Verbes de jugement</b> : juger, estimer, trouver, croire, déclarer, dire, sentir</li><li><b>Verbes de transformation</b> : faire, rendre</li><li><b>Verbes de désignation</b> : nommer, élire, appeler, surnommer</li></ul><table class="fr-tbl"><tr><td>Son succès <b>l\'</b>a rendu <b class="g">fou</b>.</td><td>transformation · adjectif</td></tr><tr><td>Le juge <b>l\'</b>a déclaré <b class="g">reçu</b>.</td><td>jugement · adjectif</td></tr><tr><td>On a surnommé notre gardien de but <b class="g">le tigre</b>.</td><td>désignation · nom</td></tr></table>'),
          L('Attribut du COD ou épithète ?', '<p>Remplace le COD par un pronom :</p><ul><li><i>J\'ai trouvé ce film <b>passionnant</b>.</i> → <i>Je <b>l\'</b>ai trouvé passionnant.</i> L\'adjectif <b>reste</b> : <b class="g">attribut du COD</b>.</li><li><i>J\'ai vu un film <b>passionnant</b>.</i> → <i>Je <b>l\'</b>ai vu.</i> L\'adjectif <b>part avec le nom</b> : <b class="r">épithète</b>.</li></ul>', { pingo: 'Si l\'adjectif reste après le pronom, c\'est un attribut du COD.' }),
          SORT('Quel verbe ?', { j: 'Jugement', t: 'Transformation', d: 'Désignation' }, [['juger', 'j'], ['estimer', 'j'], ['trouver', 'j'], ['déclarer', 'j'], ['rendre', 't'], ['faire', 't'], ['nommer', 'd'], ['élire', 'd'], ['appeler', 'd']]),
          Q('« Les élèves ont élu Sarra déléguée. » L\'attribut du COD est…', ['déléguée', 'Sarra', 'les élèves', 'ont élu'], '« Sarra » est COD (élu qui ?), « déléguée » est son attribut.'),
          Q('« On a jugé l\'accusé coupable. » « coupable » est…', ['Attribut du COD (adjectif)', 'Attribut du sujet', 'Épithète', 'COD'], 'Il qualifie l\'accusé (COD) par le verbe de jugement « juger ».'),
          Q('Dans « Son succès l\'a rendu fou », le COD est…', ['l\' (pronom)', 'fou', 'son succès', 'rendu'], 'Le pronom COD se place avant le verbe.'),
          Q('« J\'ai acheté une robe rouge. » « rouge » est…', ['Épithète', 'Attribut du COD', 'Attribut du sujet', 'Apposition'], 'Je l\'ai achetée : « rouge » part avec le nom → épithète.'),
          F('Remplace le COD par un pronom : « Le jury a déclaré le candidat admis. » → Le jury ___ a déclaré admis.', ['l\'', 'l’', 'l'], 'pronom COD', 'Le jury l\'a déclaré admis.'),
          TF('L\'attribut du COD peut être un nom.', true, 'On a surnommé notre gardien de but « le tigre ».'),
          TF('« rendre » est un verbe de désignation.', false, 'Rendre et faire sont des verbes de transformation.')
        ]
      },
      { id: 'a4', title: 'Défi : les verbes attributifs', icon: 'trophy', boss: true, desc: 'Attribut du sujet, classes, attribut du COD.', from: ['a1', 'a2', 'a3'], bank: 'att', n: 10 }
    ]
  },

  /* =================== ÉCRIT : LA DESCRIPTION =================== */
  {
    id: 'ecrit', title: 'La description', sub: 'Écrit · objective ou subjective', color: '#1FBF75', dark: '#139A5C',
    lessons: [
      {
        id: 'd1', title: 'Objective ou subjective ?', icon: 'camera', desc: 'Décrire pour informer et pour faire ressentir.',
        steps: [
          L('Deux façons de décrire un lieu', '<ul><li>Description <b class="g">objective</b> : on décrit un lieu d\'une <b>manière neutre</b>, sans sentiments, sans jugement personnel. <small>Exemple : le château de Chambord décrit par sa grandeur, le nombre des pièces, des cheminées, son architecture.</small></li><li>Description <b class="r">subjective</b> : l\'auteur laisse voir ses <b>sentiments</b> et son <b>jugement</b>.</li></ul><p>Compare les deux versions du même lieu.</p>', { w: 'subjectif' }),
          L('Ce qu\'on peut décrire', '<ul><li><b>Un lieu</b> : une ville, un village, une rue, un marché, une gare, un monument.</li><li><b>Un paysage</b> : une plage, une montagne, un jardin.</li><li><b>Une scène de la vie quotidienne</b> : une rue animée, un marché, une terrasse de café, une place publique.</li></ul>'),
          L('Décrire pour informer et pour faire ressentir', '<ul><li>On présente les <b>caractéristiques réelles</b> d\'un lieu ou d\'une scène.</li><li>On donne des <b>informations précises</b> : la localisation du lieu, son organisation, les éléments qui le composent, les activités qui s\'y déroulent, les caractéristiques visibles.</li><li>On choisit aussi les mots qui transmettent une <b>impression personnelle</b> : l\'admiration devant un paysage magnifique, la joie devant une place animée, le calme d\'un jardin, la tristesse d\'une rue abandonnée, l\'étonnement devant un lieu impressionnant.</li></ul>'),
          SORT('Objective ou subjective ?', { o: 'Objective', s: 'Subjective' }, [['La gare compte trois quais.', 'o'], ['Le marché ouvre à sept heures.', 'o'], ['Le jardin est entouré d\'un mur de pierre.', 'o'], ['Cette place magnifique m\'enchante.', 's'], ['Hélas, cette rue abandonnée me serre le cœur.', 's'], ['Le jardin est d\'un calme merveilleux.', 's']]),
          Q('Une description objective est…', ['Neutre, sans sentiments ni jugement personnel', 'Pleine d\'émotions', 'Toujours à la première personne', 'Remplie de comparaisons'], 'Comme la description de Chambord.'),
          TF('Dans une description subjective, l\'auteur transmet une impression personnelle.', true, 'Admiration, joie, calme, tristesse, étonnement…'),
          Q('Décrire le nombre de pièces et de cheminées d\'un château, c\'est…', ['Une description objective', 'Une description subjective', 'Un portrait', 'Un dialogue'], 'Ce sont des faits, sans jugement.')
        ]
      },
      {
        id: 'd2', title: 'Les marques de subjectivité', icon: 'target', desc: 'Paris vu par Marcelot (texte 2 p. 68).',
        steps: [
          L('Paris vu par Marcelot', '<p>La ville de Paris a été décrite à travers le <b>regard de Marcelot et de ses camarades</b>. Cette description est <b class="r">subjective</b> : le texte contient les <b>marques de l\'auteur</b> :</p><ul><li>le lexique <b>mélioratif</b> (+) ou <b>péjoratif</b> (−)</li><li>les <b>verbes d\'opinion</b> ou de <b>sentiment</b></li><li>les <b>adverbes d\'intensité</b></li><li>la <b>prédominance du « je »</b></li><li>les <b>expansions du nom</b></li><li>les <b>procédés d\'écriture</b> : champ lexical, comparaison, métaphore, hyperbole…</li></ul>'),
          L('Dans le texte', '<ul><li><b>Lexique mélioratif</b> : rose, intensité, plaisir, vivre, gigantesque…</li><li><b>Champ lexical de la luminosité</b> : brillant, néon, rouge, rayonnant</li><li><b>Métaphore / hyperbole</b> : « une mer confuse de maisons », pour amplifier le nombre des maisons à Paris</li></ul><p>Entraîne-toi à repérer les marques dans le texte animé : touche une marque dans la légende.</p>', { w: 'subjectif', wo: { mode: 'marques' } }),
          SORT('Champ lexical de la luminosité ou lexique mélioratif ?', { lum: 'Luminosité', mel: 'Mélioratif' }, [['brillant', 'lum'], ['néon', 'lum'], ['rayonnant', 'lum'], ['plaisir', 'mel'], ['gigantesque', 'mel'], ['intensité', 'mel']]),
          CARD('Les marques de subjectivité ?', 'lexique <b>mélioratif / péjoratif</b> · verbes d\'<b>opinion / sentiment</b> · <b>adverbes d\'intensité</b> · le <b>« je »</b> · <b>expansions du nom</b> · <b>procédés d\'écriture</b>'),
          Q('« une mer confuse de maisons » sert à…', ['Amplifier le nombre des maisons de Paris', 'Montrer que Paris est au bord de la mer', 'Décrire la ville de façon objective', 'Critiquer la pollution'], 'Métaphore et hyperbole : on exagère.'),
          Q('Lequel n\'est PAS une marque de subjectivité ?', ['Une mesure précise (« la tour mesure 300 mètres »)', 'Un adverbe d\'intensité', 'Un verbe de sentiment', 'Un vocabulaire péjoratif'], 'Une mesure précise est un fait objectif.'),
          Q('« très », « tellement », « si » sont des…', ['Adverbes d\'intensité', 'Verbes d\'opinion', 'Pronoms relatifs', 'Compléments du nom'], 'Ils renforcent un adjectif ou un verbe.'),
          Q('« je trouve », « j\'adore », « je déteste » sont des…', ['Verbes d\'opinion ou de sentiment', 'Adverbes d\'intensité', 'Néologismes', 'Appositions'], 'Ils montrent ce que pense ou ressent le narrateur.'),
          TF('Le vocabulaire péjoratif donne une image négative.', true, 'Mélioratif (+) / péjoratif (−).')
        ]
      },
      {
        id: 'd3', title: 'Décrire une scène animée', icon: 'camera', desc: 'Le sujet de rédaction et sa proposition corrigée.',
        steps: [
          L('Le sujet', '<p class="fr-sujet">Lors d\'un séjour en France, vous avez assisté à une scène de vie quotidienne animée (un marché, une place, une fête ou une promenade). <b>Racontez</b> et <b>décrivez</b> cette scène en mettant en valeur <b>l\'atmosphère</b> et <b>vos impressions</b>.</p><p>Ce qu\'il faut comprendre :</p><ul><li><b>Racontez et décrivez</b> : un petit récit (ton arrivée, ce qui se passe) <b>et</b> une description.</li><li><b>Vous avez assisté</b> : tu écris à la <b>1re personne</b> (« je »), au passé.</li><li><b>L\'atmosphère et vos impressions</b> : une description <b class="r">subjective</b>, avec les sens et les sentiments.</li></ul>'),
          L('La proposition de rédaction', '<p>Lis le texte, puis touche un outil pour le voir dans le texte. Touche <b>Plan</b> pour voir comment il est organisé.</p>', { w: 'redac' }),
          L('La méthode en 3 parties', '<ul><li><b>Introduction</b> : les circonstances (où ? quand ?) et la première impression. <small>« Dès mon arrivée au cœur de la ville, un spectacle fascinant… »</small></li><li><b>Développement</b> : la description organisée avec des <b>indicateurs de lieu</b> (sur la place, plus loin, près de…) et de <b>temps</b> (au fil des minutes…), en utilisant <b>les cinq sens</b>.</li><li><b>Conclusion</b> : le <b>sentiment final</b>. <small>« J\'ai ressenti un profond sentiment d\'émerveillement… »</small></li></ul><p><b>Les temps</b> : l\'<b>imparfait</b> pour décrire (<i>les passants flânaient</i>), le <b>passé composé</b> ou le <b>passé simple</b> pour les actions ponctuelles (<i>un spectacle s\'est offert à mes yeux</i>).</p>'),
          { t: 'order', q: 'Remets les débuts de paragraphe dans l\'ordre du texte', items: ['Dès mon arrivée au cœur de la ville…', 'Plus loin, un marché coloré…', 'Au fil des minutes, l\'animation gagnait…'] },
          SORT('Quel sens ?', { v: 'La vue', o: 'L\'ouïe', d: 'L\'odorat' }, [['un marché coloré', 'v'], ['les façades baignées de lumière', 'v'], ['le bruit léger des conversations', 'o'], ['une voix joviale', 'o'], ['des mélodies entraînantes', 'o'], ['l\'arôme du café chaud', 'd']]),
          Q('« Plus loin », « près d\'une fontaine », « au cœur de la ville » sont des…', ['Indicateurs de lieu', 'Indicateurs de temps', 'Verbes de perception', 'Adjectifs épithètes'], 'Ils organisent la description dans l\'espace.'),
          Q('« Les étals formaient une véritable mosaïque de saveurs et de couleurs » est…', ['Une métaphore', 'Une comparaison', 'Un néologisme', 'Une description objective'], 'Pas d\'outil de comparaison : c\'est une métaphore.'),
          Q('« Les façades semblaient veiller sur cette effervescence joyeuse » : les façades sont présentées comme des personnes. C\'est…', ['Une personnification', 'Une comparaison', 'Une hyperbole', 'Un refrain'], 'Veiller est une action humaine.'),
          Q('Pourquoi « les passants flânaient » est-il à l\'imparfait ?', ['C\'est l\'imparfait de description', 'C\'est une action ponctuelle', 'C\'est un ordre', 'C\'est un fait futur'], 'L\'imparfait sert à décrire le décor et les habitudes.'),
          TF('La proposition de rédaction est une description objective.', false, 'Elle montre l\'atmosphère et les impressions : elle est subjective.'),
          TF('« souriants et chaleureux » est une apposition au nom « marchands ».', true, 'Ce groupe adjectival est détaché par des virgules.')
        ]
      },
      { id: 'd4', title: 'Défi : la description', icon: 'trophy', boss: true, desc: 'Objective, subjective, marques de l\'auteur et rédaction.', from: ['d1', 'd2', 'd3'], bank: 'des', n: 10 }
    ]
  },

  /* =================== LE JOUR J =================== */
  {
    id: 'final', title: 'Le jour J', sub: 'Tout le cours du DS1', color: '#FF8A1F', dark: '#E06D00',
    lessons: [
      {
        id: 'x1', title: 'Révision express', icon: 'bolt', bonus: true, free: true, desc: '15 fiches flash pour tout revoir en 5 minutes.',
        steps: [
          CARD('Les 4 expansions du nom ?', 'adjectif <b>épithète</b> · <b>complément du nom</b> · <b>subordonnée relative</b> · <b>apposition</b>'),
          CARD('Complément du nom = ?', 'préposition (<b>à, de, pour, par, sans</b>) + nom ou infinitif<br><small>une machine à coudre · le train de banlieue</small>'),
          CARD('qui · que · dont · où ?', 'qui → sujet · que → COD · dont → COI / complément du nom · où → lieu / temps'),
          CARD('Apposition = ?', 'Expansion <b>détachée par une virgule</b> : GN, pronom, adjectif, participe présent ou passé, relative'),
          CARD('Nominaliser = ?', 'Changer un <b>verbe</b> ou un <b>adjectif</b> en <b>nom</b><br><small>traverser → la traversée · étrange → l\'étrangeté</small>'),
          CARD('printemps · été · automne · matin · nuit → adjectifs ?', 'printanier · estival · automnal · matinal · nocturne (≠ diurne)'),
          CARD('Les 5 sens → adjectifs ?', 'visuel · auditif · olfactif · gustatif · tactile'),
          CARD('un voile / une voile · un moule / une moule ?', 'un voile = foulard · une voile = toile du bateau<br>un moule = à gâteau · une moule = fruit de mer'),
          CARD('Suffixe -ard ?', 'Souvent péjoratif : banlieusard, chauffard, clochard, mouchard, grognard, taulard, charognard'),
          CARD('Les verbes d\'état ?', 'être (état réel) · devenir (changement) · rester, demeurer (maintien) · paraître, sembler, avoir l\'air, passer pour (état apparent)'),
          CARD('Classes de l\'attribut du sujet ?', 'adjectif / groupe adjectival (accord !) · infinitif · nom · pronom · complétive (que + sujet + verbe)'),
          CARD('Attribut du COD ?', 'Sujet + verbe + COD + attribut<br><small>On a jugé l\'accusé <b>coupable</b> · On l\'a jugé coupable</small><br>jugement · transformation (faire, rendre) · désignation (nommer, élire, appeler)'),
          CARD('Objective ou subjective ?', 'Objective : neutre, sans sentiments ni jugement<br>Subjective : impression personnelle, marques de l\'auteur'),
          CARD('Le train de banlieue : idées clés ?', 'Routine et monotonie · critique des relations humaines · image caricaturale · comparaison (bouclier), refrain, néologisme « mornitude »'),
          CARD('L\'alpage : idée clé ?', 'Image valorisante de la vie pastorale : simple, libre, paisible et heureuse')
        ]
      },
      { id: 'z1', title: 'Le grand défi du DS1', icon: 'crown', boss: true, final: true, desc: '15 questions sur tout le cours. Vise 3 étoiles !', from: ['l1', 'l2', 'l3', 'l4', 'e1', 'e2', 'e3', 'n1', 'n2', 'n3', 'a1', 'a2', 'a3', 'd1', 'd2', 'd3'], bank: 'all', n: 15, sort: true }
    ]
  }
];

export const bank = [
  ['lec', 'Dans « Le train de banlieue », la répétition « Nous, ses voisins du train de banlieue » est…', ['Un refrain', 'Une métaphore', 'Un néologisme', 'Une apposition']],
  ['lec', '« Mornitude » vient de…', ['morne + solitude', 'mort + attitude', 'monotonie + habitude', 'morne + multitude']],
  ['lec', 'Le faubourg est…', ['Un quartier situé à la périphérie d\'une ville', 'Le centre d\'une ville', 'Un wagon de marchandises', 'Une grande ville']],
  ['lec', 'Un « mouchard » est…', ['Un espion, un délateur', 'Un prisonnier', 'Un sans-abri', 'Un ancien soldat']],
  ['lec', 'Un « grognard » est…', ['Un ancien soldat', 'Un conducteur imprudent', 'Un espion', 'Un habitant de la banlieue']],
  ['lec', 'Le Major Thompson pense d\'abord à…', ['L\'arrestation d\'un criminel', 'Un défilé militaire', 'Le Tour de France', 'Un accident']],
  ['lec', 'Dans L\'alpage, la description est…', ['Subjective, avec un vocabulaire mélioratif', 'Objective et neutre', 'Péjorative', 'Scientifique']],
  ['lec', 'La vie pastorale, c\'est…', ['La vie des bergers', 'La vie des marins', 'La vie en banlieue', 'La vie des soldats']],
  ['exp', 'Dans « le train de banlieue », « de banlieue » est…', ['Un complément du nom', 'Un adjectif épithète', 'Une apposition', 'Une relative']],
  ['exp', '« dont » peut être…', ['COI ou complément du nom', 'Sujet', 'COD', 'Complément de lieu']],
  ['exp', '« que » est le plus souvent…', ['COD', 'Sujet', 'Complément du nom', 'Complément de lieu']],
  ['exp', '« Un fer à repasser » : « à repasser » est formé de…', ['préposition + infinitif', 'préposition + nom', 'adverbe + adjectif', 'pronom relatif + verbe']],
  ['exp', 'Lequel est un pronom relatif composé ?', ['duquel', 'dont', 'que', 'où']],
  ['exp', '« Inquiète, la mère cherche ses enfants. » « Inquiète » est…', ['Une apposition (adjectif)', 'Une épithète', 'Un complément du nom', 'Une relative']],
  ['exp', 'Ce qui distingue l\'apposition de l\'épithète, c\'est…', ['La virgule qui la détache', 'Sa place avant le nom', 'Sa longueur', 'Le pronom relatif']],
  ['voc', 'obéir → ?', ['l\'obéissance', 'l\'obéition', 'l\'obéisement', 'l\'obéité']],
  ['voc', 'étrange → ?', ['l\'étrangeté', 'l\'étrangement', 'l\'étrangion', 'l\'étranger']],
  ['voc', 'automne → adjectif ?', ['automnal', 'automnier', 'automneux', 'automnique']],
  ['voc', 'Le sens de l\'odorat est le sens…', ['olfactif', 'auditif', 'gustatif', 'tactile']],
  ['voc', 'Le sens du toucher est le sens…', ['tactile', 'visuel', 'olfactif', 'auditif']],
  ['voc', '« Les Mémoires » (au pluriel) désignent…', ['Une autobiographie', 'Un projet de recherche', 'Le souvenir', 'Une manière de vivre']],
  ['voc', 'La déchirure concerne…', ['Le muscle', 'Un sentiment', 'Un pays', 'Les fils électriques']],
  ['att', 'Dans « Le ciel devient gris », le verbe exprime…', ['Un changement d\'état', 'Un état réel', 'Un état apparent', 'Le maintien dans le même état']],
  ['att', '« avoir l\'air » exprime…', ['Un état apparent', 'Un changement d\'état', 'Un état réel', 'Une action']],
  ['att', 'Lequel n\'est PAS un verbe d\'état ?', ['courir', 'sembler', 'demeurer', 'devenir']],
  ['att', '« Ma plus grande joie est de vous voir. » L\'attribut est…', ['Un infinitif', 'Un pronom', 'Un nom propre', 'Une complétive']],
  ['att', '« Le vainqueur est Ahmed. » L\'attribut est…', ['Un nom propre', 'Un adjectif', 'Un pronom', 'Un infinitif']],
  ['att', '« Ces livres sont les tiens. » L\'attribut est…', ['Un pronom', 'Un nom commun', 'Un adjectif', 'Un infinitif']],
  ['att', 'L\'adjectif attribut du sujet s\'accorde avec…', ['Le sujet', 'Le verbe', 'Le COD', 'Le complément du nom']],
  ['att', '« On a nommé Youssef capitaine. » « capitaine » est…', ['Attribut du COD', 'Attribut du sujet', 'COD', 'Épithète']],
  ['att', '« faire » et « rendre » sont des verbes de…', ['Transformation', 'Jugement', 'Désignation', 'Perception']],
  ['att', '« Je trouve cet exercice facile. » Le verbe « trouver » est ici un verbe de…', ['Jugement', 'Transformation', 'Désignation', 'Mouvement']],
  ['att', 'Avec un pronom COD, l\'ordre devient…', ['Sujet + COD + verbe + attribut', 'Sujet + verbe + attribut + COD', 'COD + sujet + attribut + verbe', 'Sujet + attribut + verbe + COD']],
  ['des', 'Dans la rédaction, « Dès mon arrivée » et « Au fil des minutes » sont des…', ['Indicateurs de temps', 'Indicateurs de lieu', 'Métaphores', 'Appositions']],
  ['des', '« l\'arôme du café chaud » fait appel à…', ['L\'odorat', 'L\'ouïe', 'Le toucher', 'La vue']],
  ['des', 'Pour décrire le décor au passé, on utilise surtout…', ['L\'imparfait', 'Le futur', 'L\'impératif', 'Le conditionnel']],
  ['des', 'Le sujet demande de mettre en valeur « vos impressions » : la description sera…', ['Subjective', 'Objective', 'Scientifique', 'Argumentative']],
  ['des', 'Une description qui donne la localisation, l\'organisation et les éléments d\'un lieu sert à…', ['Informer', 'Raconter une histoire', 'Donner un ordre', 'Argumenter']],
  ['des', '« brillant, néon, rouge, rayonnant » forment le champ lexical de…', ['La luminosité', 'La tristesse', 'La campagne', 'La surprise']],
  ['des', 'Le lexique mélioratif donne une image…', ['Positive', 'Négative', 'Neutre', 'Scientifique']],
  ['des', 'La prédominance du « je » est une marque…', ['De subjectivité', 'D\'objectivité', 'Du passé simple', 'Du complément du nom']]
];

export const sortGame = {
  q: 'Quelle expansion du nom ?',
  groups: { ep: 'Épithète', cdn: 'Complément du nom', rel: 'Relative', app: 'Apposition' },
  items: [['une dame importante', 'ep'], ['une machine à coudre', 'cdn'], ['le sentier que j\'avais suivi', 'rel'], ['La mère, effrayée, …', 'app'], ['un oiseau nocturne', 'ep'], ['la brise de la mer', 'cdn'], ['une plage dont le sable est fin', 'rel']]
};
