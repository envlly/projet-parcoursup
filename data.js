/* ===== DONNÉES DES ÉCOLES =====
   Règle : toute valeur non confirmée = null ou "verify" -> affichée « Information à vérifier ».
   Niveaux d'accès par bac : "yes" (accessible), "cond" (sous conditions), "no" (non), "verify".
   Année de référence : 2025-2026. À compléter école par école depuis les sites officiels. */
const REF_YEAR = "2025-2026";
const SCHOOLS = [
 {id:"insa", name:"INSA (groupe)", city:"Lyon, Toulouse, Rennes, Rouen, Strasbourg…", region:"Plusieurs régions", status:"public", duration:"5 ans (cycle intégré post-bac)", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","elec","meca","energie","batiment"], alternance:"verify", intl:"Mobilité internationale intégrée au cursus (à vérifier selon site)", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"no"},
  tips:{recommended:"Mathématiques + physique-chimie, NSI ou sciences de l'ingénieur selon projet.", admission:"Candidature via Parcoursup ; modalités propres à chaque INSA (dossier, éventuels entretiens).", sti2d:"Un parcours dédié existe selon les sites : consulter la fiche Parcoursup du site visé."},
  url:"https://www.groupe-insa.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"utc", name:"UTC – Université de technologie de Compiègne", city:"Compiègne", region:"Hauts-de-France", status:"public", duration:"5 ans (post-bac)", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","meca","energie","bio"], alternance:"verify", intl:"Fort accent sur la mobilité (à vérifier)", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"no"},
  tips:{recommended:"Mathématiques et physique-chimie fortement conseillées.", admission:"Parcoursup, dossier et éventuelle étape complémentaire : voir fiche officielle.", sti2d:"À vérifier sur la fiche Parcoursup de l'école."},
  url:"https://www.utc.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"utt", name:"UTT – Université de technologie de Troyes", city:"Troyes", region:"Grand Est", status:"public", duration:"5 ans (post-bac)", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","meca","energie"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"no"},
  tips:{recommended:"Mathématiques, physique-chimie, NSI ou SI.", admission:"Parcoursup ; modalités détaillées sur le site de l'école.", sti2d:"À vérifier."},
  url:"https://www.utt.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"utbm", name:"UTBM – Université de technologie de Belfort-Montbéliard", city:"Belfort, Sevenans, Montbéliard", region:"Bourgogne-Franche-Comté", status:"public", duration:"5 ans (post-bac)", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","meca","energie","aero"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"no"},
  tips:{recommended:"Mathématiques, physique-chimie, SI ou NSI.", admission:"Parcoursup ; voir conditions officielles.", sti2d:"À vérifier."},
  url:"https://www.utbm.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"polytech", name:"Réseau Polytech", city:"Plus de 10 villes (Nantes, Lille, Grenoble, Montpellier, Nice…)", region:"Plusieurs régions", status:"public", duration:"5 ans (cycle préparatoire intégré + cycle ingénieur)", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","elec","meca","energie","bio","batiment"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"no"},
  tips:{recommended:"Mathématiques + physique-chimie ou autre spécialité scientifique.", admission:"Parcoursup, avec une fiche par école du réseau.", sti2d:"Variable selon l'école : à vérifier."},
  url:"https://www.polytech-reseau.org", ps:"https://www.parcoursup.gouv.fr"},
 {id:"epita", name:"EPITA", city:"Le Kremlin-Bicêtre (+ autres campus)", region:"Île-de-France", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["info"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques et NSI très pertinentes pour l'informatique.", admission:"Concours/dossier : voir site de l'école.", sti2d:"À vérifier."},
  url:"https://www.epita.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"esiee", name:"ESIEE Paris", city:"Noisy-le-Grand", region:"Île-de-France", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","elec","energie","bio"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques, NSI, physique-chimie.", admission:"Voir site de l'école et Parcoursup.", sti2d:"À vérifier."},
  url:"https://www.esiee.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"isep", name:"ISEP", city:"Paris / Issy-les-Moulineaux", region:"Île-de-France", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","elec"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques, NSI ou physique-chimie.", admission:"Voir site de l'école.", sti2d:"À vérifier."},
  url:"https://www.isep.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"ece", name:"ECE Paris", city:"Paris", region:"Île-de-France", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","elec"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques, NSI ou physique-chimie.", admission:"Voir site de l'école.", sti2d:"À vérifier."},
  url:"https://www.ece.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"esilv", name:"ESILV", city:"Paris-La Défense", region:"Île-de-France", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","meca","energie"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques, NSI, physique-chimie.", admission:"Voir site de l'école.", sti2d:"À vérifier."},
  url:"https://www.esilv.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"efrei", name:"EFREI Paris", city:"Villejuif", region:"Île-de-France", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["info","elec"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques, NSI, physique-chimie.", admission:"Voir site de l'école.", sti2d:"À vérifier."},
  url:"https://www.efrei.fr", ps:"https://www.parcoursup.gouv.fr"},
 {id:"ipsa", name:"IPSA", city:"Paris, Toulouse (autres campus)", region:"Plusieurs régions", status:"prive", duration:"5 ans", diploma:"Diplôme d'ingénieur (CTI)", domains:["aero","elec","meca"], alternance:"verify", intl:"À vérifier", fees:null,
  access:{general:"cond", sti2d:"verify", stl:"verify", stmg:"verify"},
  tips:{recommended:"Mathématiques + physique-chimie.", admission:"Voir site de l'école.", sti2d:"À vérifier."},
  url:"https://www.ipsa.fr", ps:"https://www.parcoursup.gouv.fr"}
];
const DOMAINS = {info:"Informatique", elec:"Électronique", energie:"Énergie", aero:"Aéronautique", meca:"Mécanique", batiment:"Bâtiment / Génie civil", bio:"Biologie / Santé"};
const JOBS = [
 {d:"info", t:"Ingénieur logiciel / data / cybersécurité", p:"Conçoit, développe et sécurise des systèmes numériques."},
 {d:"elec", t:"Ingénieur systèmes embarqués", p:"Intègre électronique et logiciel dans des objets connectés, véhicules, appareils."},
 {d:"energie", t:"Ingénieur énergie", p:"Travaille sur la production, le stockage et l'efficacité énergétique."},
 {d:"aero", t:"Ingénieur aéronautique / spatial", p:"Participe à la conception et aux essais d'avions, drones ou satellites."},
 {d:"meca", t:"Ingénieur mécanique / conception", p:"Dimensionne et optimise des pièces et des systèmes industriels."},
 {d:"batiment", t:"Ingénieur bâtiment / travaux publics", p:"Étudie et pilote la construction d'ouvrages."}
];
