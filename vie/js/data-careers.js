window.LS = window.LS || {};

// Niveaux d'études (index = niveau)
LS.EDU = ['Aucun diplôme', 'Certificat d’études primaires', 'Brevet', 'Baccalauréat', 'BTS / Formation pro', 'Licence', 'Master', 'Doctorat'];

LS.FIELDS = {
  info: 'Informatique', ingenierie: 'Ingénierie', sciences: 'Sciences', medecine: 'Médecine', sante: 'Soins infirmiers',
  droit: 'Droit', eco: 'Économie & gestion', politique: 'Sciences politiques', lettres: 'Lettres, langues & arts',
  commerce: 'Commerce', mecanique: 'Mécanique & électricité', hotellerie: 'Hôtellerie-restauration', militaire: 'Formation militaire'
};

// Cursus : years = durée, level = niveau obtenu, req = niveau requis, fields = filières possibles
LS.PROGRAMS = {
  primaire: { name: 'École primaire', years: 6, level: 1, req: 0, auto: true },
  college: { name: 'Collège', years: 4, level: 2, req: 1, auto: true },
  lycee: { name: 'Lycée', years: 3, level: 3, req: 2, auto: true },
  bts: { name: 'BTS / Formation professionnelle', years: 2, level: 4, req: 3, fields: ['commerce', 'mecanique', 'hotellerie', 'info', 'sante'] },
  licence: { name: 'Licence (université)', years: 3, level: 5, req: 3, fields: ['info', 'ingenierie', 'sciences', 'medecine', 'sante', 'droit', 'eco', 'politique', 'lettres'] },
  master: { name: 'Master', years: 2, level: 6, req: 5, fields: ['info', 'ingenierie', 'sciences', 'medecine', 'droit', 'eco', 'politique', 'lettres'] },
  doctorat: { name: 'Doctorat', years: 3, level: 7, req: 6, fields: ['info', 'ingenierie', 'sciences', 'medecine', 'droit', 'eco', 'politique', 'lettres'] },
  officier: { name: 'École militaire d’officiers', years: 3, level: 5, req: 3, fields: ['militaire'], citizen: true }
};

// Carrières salariées. ranks : [titre, multiplicateur du salaire moyen du pays, mois minimum dans le grade précédent]
LS.CAREERS = {
  petits: { name: 'Petits boulots (vendeur, serveur, manœuvre)', icon: '🧹', edu: 0, informal: true,
    ranks: [['Employé non qualifié', .45, 0], ['Employé expérimenté', .6, 12], ['Chef d’équipe', .85, 24]] },
  vtc: { name: 'Chauffeur VTC / taxi', icon: '🚕', edu: 0, permis: true, informal: true,
    ranks: [['Chauffeur', .75, 0], ['Chauffeur premium', 1.0, 12], ['Gestionnaire de flotte', 1.6, 30]] },
  agri: { name: 'Agriculture', icon: '🌾', edu: 0, informal: true,
    ranks: [['Ouvrier agricole', .4, 0], ['Contremaître', .7, 24], ['Régisseur de domaine', 1.2, 48]] },
  btp: { name: 'BTP & industrie', icon: '🏗️', edu: 0, informal: true,
    ranks: [['Ouvrier', .6, 0], ['Ouvrier qualifié', .85, 18], ['Chef de chantier', 1.4, 36], ['Conducteur de travaux', 2.0, 48]] },
  hotel: { name: 'Hôtellerie & restauration', icon: '🍽️', edu: 0, informal: true,
    ranks: [['Commis', .55, 0], ['Cuisinier / réceptionniste', .8, 12], ['Chef / responsable', 1.3, 36], ['Directeur d’hôtel', 2.5, 60]] },
  commerce: { name: 'Commerce & vente', icon: '🛍️', edu: 2,
    ranks: [['Vendeur', .7, 0], ['Commercial', 1.0, 12], ['Responsable des ventes', 1.6, 24], ['Directeur commercial', 3.0, 36]] },
  admin: { name: 'Administration & bureau', icon: '🗂️', edu: 3,
    ranks: [['Assistant administratif', .8, 0], ['Gestionnaire', 1.1, 18], ['Responsable administratif', 1.7, 30], ['Directeur administratif', 3.0, 48]] },
  fonction: { name: 'Fonction publique (sur concours)', icon: '🏛️', edu: 3, citizen: true,
    ranks: [['Agent', .9, 0], ['Cadre', 1.3, 36], ['Chef de service', 1.9, 48], ['Directeur', 2.8, 60], ['Secrétaire général', 4.0, 72]] },
  sante: { name: 'Infirmier / paramédical', icon: '💉', edu: 4, fields: ['sante', 'medecine'],
    ranks: [['Infirmier', 1.1, 0], ['Infirmier spécialisé', 1.4, 24], ['Cadre de santé', 2.0, 48]] },
  tech: { name: 'Informatique & tech', icon: '💻', edu: 4, fields: ['info', 'ingenierie', 'sciences'],
    ranks: [['Développeur junior', 1.2, 0], ['Développeur', 1.8, 18], ['Développeur senior', 2.6, 30], ['Lead / Architecte', 3.5, 36], ['CTO', 5.5, 48]] },
  enseignant: { name: 'Enseignement', icon: '🧑‍🏫', edu: 5,
    ranks: [['Enseignant contractuel', .9, 0], ['Enseignant titulaire', 1.2, 24], ['Directeur d’établissement', 1.8, 60], ['Inspecteur', 2.4, 60]] },
  journaliste: { name: 'Journalisme & médias', icon: '📰', edu: 5, fields: ['lettres', 'politique', 'droit'],
    ranks: [['Pigiste', .8, 0], ['Journaliste', 1.2, 18], ['Grand reporter', 1.8, 36], ['Rédacteur en chef', 3.0, 60]] },
  finance: { name: 'Banque & finance', icon: '🏦', edu: 5, fields: ['eco', 'sciences', 'ingenierie', 'info'],
    ranks: [['Analyste', 1.4, 0], ['Chargé d’affaires', 2.0, 24], ['Manager', 3.0, 36], ['Directeur', 4.5, 48], ['Directeur général', 8.0, 72]] },
  ingenieur: { name: 'Ingénieur', icon: '⚙️', edu: 6, fields: ['ingenierie', 'sciences', 'info'],
    ranks: [['Ingénieur junior', 1.5, 0], ['Ingénieur', 2.1, 24], ['Chef de projet', 3.0, 36], ['Directeur technique', 4.5, 60]] },
  droit: { name: 'Droit (juriste, avocat, magistrat)', icon: '⚖️', edu: 6, fields: ['droit', 'politique'],
    ranks: [['Juriste', 1.4, 0], ['Avocat', 2.2, 24], ['Avocat associé', 4.0, 60], ['Bâtonnier / juge', 5.0, 72]] },
  diplomate: { name: 'Diplomatie', icon: '🕊️', edu: 6, fields: ['politique', 'droit', 'eco', 'lettres'], citizen: true,
    ranks: [['Attaché', 1.5, 0], ['Secrétaire d’ambassade', 2.2, 36], ['Conseiller', 3.0, 48], ['Ambassadeur', 5.0, 72]] },
  medecin: { name: 'Médecin', icon: '🩺', edu: 7, fields: ['medecine'],
    ranks: [['Interne', 1.3, 0], ['Médecin généraliste', 3.0, 24], ['Médecin spécialiste', 4.5, 48], ['Chef de service', 6.0, 60]] },
  // ---- carrières spéciales (non disponibles dans la recherche d'emploi classique) ----
  armee: { name: 'Armée', icon: '🎖️', special: true, citizen: true,
    ranks: [['Soldat', .8, 0], ['Caporal', .9, 12], ['Sergent', 1.1, 24], ['Adjudant', 1.4, 36],
      ['Lieutenant', 1.7, 12], ['Capitaine', 2.1, 36], ['Commandant', 2.7, 48], ['Lieutenant-colonel', 3.2, 48], ['Colonel', 3.8, 48], ['Général', 5.5, 60]] },
  politique: { name: 'Mandat politique', icon: '🏛️', special: true, citizen: true,
    ranks: [['Conseiller municipal', 1.2, 0], ['Maire', 2.5, 0], ['Député', 4.0, 0], ['Ministre', 6.0, 0], ['__LEADER__', 10, 0]] },
  musique: { name: 'Musique (artiste professionnel)', icon: '🎤', special: true,
    ranks: [['Artiste signé (label indé)', 1.0, 0], ['Artiste confirmé', 2.5, 0], ['Star nationale', 8, 0], ['Star internationale', 30, 0]] },
  sport: { name: 'Sport professionnel', icon: '🏅', special: true,
    ranks: [['Sportif semi-pro', .9, 0], ['Sportif professionnel', 3, 0], ['International', 8, 0], ['Star mondiale', 40, 0]] }
};

LS.OFFICES = [
  { capital: 20, age: 18, fame: 0, cost: 2, label: 'municipales' },
  { capital: 40, age: 21, fame: 8, cost: 8, label: 'municipales (tête de liste)' },
  { capital: 55, age: 23, fame: 18, cost: 25, label: 'législatives' },
  { capital: 70, age: 25, fame: 30, cost: 0, label: 'nomination au gouvernement' },
  { capital: 85, age: 35, fame: 50, cost: 150, label: 'présidentielle / générales' }
];

LS.PARTIES = ['Union pour la République', 'Alliance démocratique', 'Mouvement populaire', 'Parti du progrès', 'Front écologiste', 'Rassemblement national-libéral', 'Parti social', 'Coalition citoyenne'];

LS.MUSIC_GENRES = ['Afrobeats', 'Hip-hop / Rap', 'Gospel', 'Coupé-décalé', 'Rumba / Ndombolo', 'Zouk', 'Pop', 'R&B', 'Rock', 'Jazz', 'Musique classique', 'Électro', 'K-pop', 'Reggaeton'];

LS.SPORTS = {
  football: { name: 'Football', pay: 1.6 }, basket: { name: 'Basketball', pay: 1.8 }, athle: { name: 'Athlétisme', pay: .8 },
  boxe: { name: 'Boxe', pay: 1.2 }, tennis: { name: 'Tennis', pay: 1.4 }, handball: { name: 'Handball', pay: .7 }, lutte: { name: 'Lutte', pay: .6 }
};

// Entreprises. capital = multiple du salaire moyen du pays ; rev = CA mensuel en fraction du capital ; margin = marge nette
LS.BUSINESSES = {
  boutique: { name: 'Boutique / commerce de détail', icon: '🏪', capital: 4, rev: .35, margin: .12, vol: .06 },
  maquis: { name: 'Restaurant / maquis / bar', icon: '🍲', capital: 6, rev: .35, margin: .14, vol: .10 },
  vtc: { name: 'Flotte de VTC / taxis', icon: '🚖', capital: 15, rev: .12, margin: .30, vol: .07 },
  agro: { name: 'Exploitation agricole / agro-transformation', icon: '🌽', capital: 8, rev: .20, margin: .20, vol: .12 },
  import: { name: 'Import-export', icon: '🚢', capital: 20, rev: .30, margin: .10, vol: .12 },
  btp: { name: 'Entreprise de BTP', icon: '🏗️', capital: 30, rev: .20, margin: .15, vol: .14 },
  ecole: { name: 'École privée', icon: '🏫', capital: 25, rev: .10, margin: .25, vol: .05 },
  conseil: { name: 'Cabinet de conseil', icon: '📊', capital: 2, rev: .80, margin: .30, vol: .10, edu: 5 },
  clinique: { name: 'Clinique privée', icon: '🏥', capital: 80, rev: .08, margin: .22, vol: .06, field: 'medecine' },
  label: { name: 'Label de musique / média', icon: '🎧', capital: 10, rev: .15, margin: .15, vol: .25 },
  immo: { name: 'Immobilier locatif', icon: '🏢', capital: 80, rev: .012, margin: .65, vol: .02 },
  startup: { name: 'Startup tech', icon: '🚀', capital: 3, rev: .05, margin: -.8, vol: .30, startup: true }
};

LS.HOUSING = {
  parents: { name: 'Chez les parents', k: .25, happy: -2 },
  coloc: { name: 'Colocation', k: .65, happy: 0 },
  studio: { name: 'Studio / petit appartement', k: 1.0, happy: 2 },
  appart: { name: 'Bel appartement', k: 1.7, happy: 5 },
  villa: { name: 'Villa / maison de luxe', k: 4.0, happy: 9 },
  proprio: { name: 'Propriétaire de sa maison', k: .5, happy: 7 }
};
