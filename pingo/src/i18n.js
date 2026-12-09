/* Langue de l'interface : français (par défaut) ou derja tunisienne en lettres latines.
   t('texte français') renvoie la traduction en derja si elle existe, sinon le français.
   Les cours restent dans la langue du devoir (français ou arabe) : seule l'interface change. */
import { getState, setState } from './store.js';

export const LANGS = [['fr', 'Français'], ['dz', 'Derja']];
export const lang = () => getState().lang || 'fr';
export const setLang = (l) => setState({ lang: l });

const DZ = {
  /* navigation */
  'Apprendre': 'Na9ra', 'Classement': 'Tartib', 'Messages': 'Messaget', 'Profil': 'Profil',
  'Bonjour': 'Sbe7 el 5ir', 'Salut': '3aslema', 'Bonsoir': 'Mse el 5ir', 'Encore debout': 'Mazelt fe9',
  'Tout est terminé !': 'Kmelt kol chay !', 'du devoir': 'mel devoir', 'Continuer': 'Kammel', 'Commencer': 'Ebda', 'Revoir le parcours': 'Arja3 lel parcours',
  'Choisis ta matière': '5tar el madda', 'Nouveau': 'Jdid', 'Bientôt !': '9rib !', 'Mon profil': 'Profil mte3i',
  'Pas encore de devoir ici. Reviens bientôt !': 'Mazel ma famma 7atta devoir lehna. Arja3 9rib !',
  'Labo 3D': 'Labo 3D', 'Labo de code': 'Labo mta3 code',
  /* leçon */
  'Choisis la bonne réponse': '5tar el jaweb es7i7', 'Vrai ou faux ?': 'S7i7 walla ghalet ?', 'Remets dans l\'ordre': 'Rattebhom',
  'Carte mémo · touche pour retourner': 'Carta · enzel 3liha bech tdourha', 'Associe les paires': 'Rabet kol wa7da b mte3ha', 'Trie': 'Ferre9hom',
  'Écris la bonne forme': 'Ekteb el kelma es7i7a', 'QCM du devoir · une ou deux réponses exactes': 'QCM mta3 devoir · jaweb walla zouz s7a7',
  'Essaie de répondre de tête avant de retourner la carte.': 'Jawweb fi rasek 9bal ma tdour el carta.', 'Redis-le dans ta tête, puis continue.': '3awedha fi rasek, ba3d kammel.',
  'Vérifier': 'Thabbet', 'Terminer': 'Kammelt', 'Bravo !': 'Bravo 3lik !', 'Parfait !': 'Mrigel !', 'Excellent !': 'Ya3tik essa7a !', 'Trop fort !': 'Wa7ch enti !', 'Exact !': 'S7i7 !', 'Bien joué !': 'Behi barcha !',
  'Pas tout à fait…': 'Mouch bel dhabt…', 'Bonne réponse : ': 'El jaweb es7i7 : ', 'C\'était': 'Kenet', 'VRAI': 'S7I7', 'FAUX': 'GHALET',
  'Cette question reviendra à la fin.': 'Es-soual hedha bech yarja3lek fel e5er.', 'Pas compris ? Demande à Pingo IA': 'Ma fhemtech ? Is2el Pingo IA',
  'On réessaie celle-là !': 'Nzidou nja3bou hedhi !', 'Tu pars déjà ?': 'Bech temchi deja ?', 'Ta progression dans cette leçon sera perdue.': 'Elli 3maltou fel dars hedha bech ymchi.',
  'Continuer la leçon': 'Kammel ed-dars', 'Quitter': 'O5roj', 'C\'est parti !': 'Yalla !', 'Termine l\'exercice': 'Kammel el exercice', 'Passer l\'histoire': 'Fawwet el 7kéya',
  'Lis chaque carte, manipule les animations, puis appuie sur Continuer. Si tu te trompes, la question revient à la fin !': 'A9ra kol carta, l3ab bel animations, ba3d enzel 3la Kammel. Ken ghlatt, es-soual yarja3lek fel e5er !',
  /* profil */
  'jours de suite': 'nhar wra ba3dhhom', 'XP au total': 'XP lkol', 'au classement': 'fel tartib', 'leçons finies': 'drous kmelthom', 'gemmes': 'gemmet',
  'duels gagnés': 'duels rba7thom', 'questions IA': 'as2la lel IA', 'gels de série': 'glaçons mta3 série', 'Pingo IA': 'Pingo IA', 'Mes duels': 'Duels mte3i', 'Boutique': 'Boutique',
  'Modifier mon avatar et mon nom': 'Baddel l\'avatar w esmek', 'Revoir les conseils de Pingo': 'Arja3 lel nasa2e7 mta3 Pingo', 'Se déconnecter': 'O5roj mel compte',
  'Se déconnecter ?': 'T7eb to5roj ?', 'Tu pourras revenir avec ton numéro et ton code secret.': 'Tnajjem tarja3 b noumrouk w el code secret mte3ek.', 'Annuler': 'Batel',
  'Langue de l\'appli': 'Loughet l\'appli', 'Lien copié !': 'El lien tcopia !', 'Inviter mes potes': 'Aya3ti l s7abi',
  /* Pingo IA */
  'Pose ta question à Pingo !': 'Is2el Pingo !', 'Toutes': 'Kolhom', 'Nouvelle discussion': 'Discussion jdida', 'Écris ta question…': 'Ekteb sou2lek…',
  'Il connaît tous tes cours et peut aussi t\'aider sur le reste. Tu peux même envoyer une photo d\'un exercice.': 'Ya3ref drousek lkol w ynajjem y3awnek fi ay 7aja. Tnajjem zeda tab3athlou taswira mta3 exercice.',
  'Ma clé Gemini': 'El clé Gemini mte3i', 'Questions illimitées avec ta clé': 'As2la bla 7sab b el clé mte3ek',
  /* boutique et duels */
  'Duels': 'Duels', 'Nouveau duel': 'Duel jdid', 'Accessoires': 'Accessoires', 'Bonus': 'Bonus', 'Acheter': 'Echri', 'Équiper': 'Elbes', 'Équipé': 'Lébsou', 'Possédé': 'Mte3ek', 'Garçon': 'Weld', 'Fille': 'Bnaya'
};

export function t(fr) {
  if (lang() !== 'dz') return fr;
  return DZ[fr] || fr;
}
