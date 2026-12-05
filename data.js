/* ===== DONNÉES ===== Règle : tout ce qui n'est pas confirmé = "?" / null -> « Information à vérifier ».
   postbac:"y" = recrute après le bac (cycle 5 ans) ; concours:"y" = recrute après prépa (CPGE) ; "?" = à vérifier.
   cti:"y" = diplôme d'ingénieur habilité CTI ; "?" = ne pas supposer. Année de référence : 2025-2026. */
const REF_YEAR = "2025-2026";
const DOMAINS = {info:"Informatique", elec:"Électronique", energie:"Énergie", aero:"Aéronautique", meca:"Mécanique", batiment:"Bâtiment", bio:"Biologie / Santé", auto:"Automobile", gen:"Généraliste"};
const S = (id,name,city,region,status,domains,postbac,concours,cti="y",note="") => ({id,name,city,region,status,domains,postbac,concours,cti,note,fees:null,alternance:"?",url:"",ps:"https://www.parcoursup.gouv.fr"});
const SCHOOLS = [
 S("insa","INSA (groupe)","Lyon, Toulouse, Rennes, Rouen, Strasbourg…","Plusieurs régions","public",["gen","info","meca","energie","batiment"],"y","?"),
 S("utc","UTC Compiègne","Compiègne","Hauts-de-France","public",["gen","info","meca","bio"],"y","?"),
 S("utt","UTT Troyes","Troyes","Grand Est","public",["gen","info","meca","energie"],"y","?"),
 S("utbm","UTBM Belfort-Montbéliard","Belfort, Montbéliard","Bourgogne-Franche-Comté","public",["gen","info","meca","auto","energie"],"y","?"),
 S("polytech","Réseau Polytech","Nantes, Lille, Grenoble, Nice…","Plusieurs régions","public",["gen","info","elec","bio","batiment"],"y","?"),
 S("arts-metiers","Arts et Métiers","Paris, Lille, Angers, Bordeaux, Aix…","Plusieurs régions","public",["meca","energie","gen"],"?","y"),
 S("esme","ESME","Ivry-sur-Seine (autres campus : à vérifier)","Île-de-France","prive",["info","elec","energie"],"y","?","y","Groupe IONIS. Fiche à compléter avec le site officiel."),
 S("ece","ECE Paris","Paris","Île-de-France","prive",["info","elec"],"y","?"),
 S("efrei","EFREI Paris","Villejuif","Île-de-France","prive",["info","elec"],"y","?"),
 S("esilv","ESILV","Paris-La Défense","Île-de-France","prive",["info","meca","energie"],"y","?"),
 S("esiee","ESIEE Paris","Noisy-le-Grand","Île-de-France","prive",["info","elec","energie"],"y","?"),
 S("isep","ISEP","Paris, Issy-les-Moulineaux","Île-de-France","prive",["info","elec"],"y","?"),
 S("cesi","CESI École d'ingénieurs","Plusieurs villes","Plusieurs régions","prive",["gen","info","batiment"],"?","?"),
 S("icam","ICAM","Plusieurs villes","Plusieurs régions","prive",["meca","gen"],"?","?"),
 S("ecam","ECAM","Lyon, Rennes…","Plusieurs régions","prive",["meca","gen"],"?","?"),
 S("eigsi","EIGSI","La Rochelle, Casablanca","Nouvelle-Aquitaine","prive",["gen","meca","energie"],"?","?"),
 S("hei","HEI","Lille","Hauts-de-France","prive",["gen","batiment","energie"],"?","?"),
 S("junia","JUNIA","Lille","Hauts-de-France","prive",["gen","info","batiment"],"?","?"),
 S("epita","EPITA","Le Kremlin-Bicêtre","Île-de-France","prive",["info"],"y","?"),
 S("epitech","EPITECH","Plusieurs villes","Plusieurs régions","prive",["info"],"?","?","?","Ne pas supposer un diplôme d'ingénieur CTI : vérifier le titre délivré (titre RNCP ou diplôme visé)."),
 S("ensea","ENSEA","Cergy","Île-de-France","public",["elec","info"],"?","y"),
 S("esiea","ESIEA","Paris, Laval","Île-de-France","prive",["info"],"?","?"),
 S("ensimag","Ensimag (Grenoble INP)","Grenoble","Auvergne-Rhône-Alpes","public",["info"],"?","y"),
 S("telecom-sud","Télécom SudParis","Palaiseau","Île-de-France","public",["info","elec"],"?","y"),
 S("telecom-paris","Télécom Paris","Palaiseau","Île-de-France","public",["info","elec"],"?","y"),
 S("cytech","CY Tech","Cergy, Pau","Île-de-France","prive",["info","gen"],"y","?"),
 S("isen","ISEN Yncréa","Lille, Brest, Toulon…","Plusieurs régions","prive",["info","elec"],"?","?"),
 S("ipsa","IPSA","Paris, Toulouse…","Plusieurs régions","prive",["aero","elec"],"y","?"),
 S("estaca","ESTACA","Paris-Saclay, Laval","Île-de-France","prive",["aero","auto"],"?","?"),
 S("isae","ISAE-SUPAERO","Toulouse","Occitanie","public",["aero"],"?","y"),
 S("ensma","ENSMA","Poitiers","Nouvelle-Aquitaine","public",["aero","meca"],"?","y"),
 S("eseo","ESEO","Angers","Pays de la Loire","prive",["info","elec"],"?","?"),
 S("esigelec","ESIGELEC","Rouen","Normandie","prive",["elec","info","auto"],"?","?"),
 S("grenoble-inp","Grenoble INP","Grenoble","Auvergne-Rhône-Alpes","public",["gen","energie","info"],"?","y"),
 S("centrale-nantes","Centrale Nantes","Nantes","Pays de la Loire","public",["gen","meca","energie"],"?","y"),
 S("centralesupelec","CentraleSupélec","Gif-sur-Yvette","Île-de-France","public",["gen","info","energie"],"?","y"),
 S("imt-nord","IMT Nord Europe","Lille, Douai","Hauts-de-France","public",["info","energie","gen"],"?","y")
];
const JOBS = [["info","Ingénieur logiciel / cybersécurité","Crée et protège des systèmes numériques."],["elec","Ingénieur systèmes embarqués","Relie électronique et logiciel dans des objets."],["energie","Ingénieur énergie","Produit, stocke et économise l'énergie."],["aero","Ingénieur aéronautique","Conçoit et teste avions, drones, satellites."],["meca","Ingénieur mécanique","Dimensionne pièces et machines."],["batiment","Ingénieur bâtiment","Étudie et pilote des constructions."]];
/* Glossaire (infobulles) */
const GLOS = {
 "prépa TSI":"Formation de 2 ans après un bac STI2D. Elle prépare aux concours des écoles d'ingénieurs.",
 "CPGE":"Classes préparatoires aux grandes écoles : 2 ans de préparation intensive aux concours.",
 "BUT":"Bachelor universitaire de technologie : 3 ans en IUT, très concret. Mène au métier ou à une école d'ingénieurs.",
 "BTS":"Brevet de technicien supérieur : 2 ans en lycée, très professionnalisant.",
 "concours":"Examen commun à plusieurs écoles. Ton classement décide de l'école obtenue.",
 "admission parallèle":"Entrer directement en 3e année d'une école, après un BUT, une licence ou une prépa, souvent sur dossier.",
 "prépa intégrée":"2 premières années dans l'école elle-même, sans concours à passer ensuite.",
 "CTI":"Commission des titres d'ingénieur : elle habilite les diplômes d'ingénieur reconnus en France.",
 "bachelor":"Diplôme en 3 ans, souvent dans une école privée. Son niveau et sa reconnaissance varient : à vérifier.",
 "licence":"Diplôme universitaire de 3 ans (fac), plus théorique."
};
/* Parcours types (étapes) */
const PATHS = {
 sti2d:[["Prépa TSI","2 ans","Concours","École d'ingénieurs"],["BUT","3 ans","Admission parallèle","École d'ingénieurs"],["École avec prépa intégrée","si elle accepte ton bac","Cycle ingénieur"],["BTS","2 ans","Poursuite ou admission parallèle","École d'ingénieurs"]],
 general:[["Prépa MPSI / PCSI / PTSI","2 ans","Concours","École d'ingénieurs"],["École post-bac","Prépa intégrée","Cycle ingénieur"],["BUT","3 ans","Admission parallèle","École d'ingénieurs"],["Licence scientifique","3 ans","Dossier ou concours","École d'ingénieurs"],["Bachelor scientifique","3 ans","Admission selon l'école","Cycle ingénieur"]]
};
const FORMS = [
 ["Prépa TSI","Technologique","2 ans","STI2D qui aime concevoir et calculer.","Maths, physique, sciences industrielles.","Concours vers des écoles d'ingénieurs."],
 ["Prépa MPSI","Scientifique","2 ans","Bac général fort en maths et physique.","Maths, physique, informatique.","Concours vers de nombreuses écoles."],
 ["Prépa PCSI","Scientifique","2 ans","Bac général à l'aise en physique-chimie.","Physique, chimie, maths.","Concours vers de nombreuses écoles."],
 ["Prépa PTSI","Scientifique","2 ans","Bac général attiré par la technologie.","Maths, physique, sciences de l'ingénieur.","Concours vers de nombreuses écoles."],
 ["BUT informatique","BUT","3 ans","Tu veux programmer.","Programmation, réseaux, bases de données.","Métier ou admission parallèle."],
 ["BUT GEII","BUT","3 ans","Électronique, électricité, automatismes.","Génie électrique et informatique industrielle.","Métier ou admission parallèle."],
 ["BUT GMP","BUT","3 ans","Fabrication et conception de pièces.","Génie mécanique et productique.","Métier ou admission parallèle."],
 ["BUT GTE","BUT","3 ans","Énergie et bâtiments économes.","Génie thermique et énergie.","Métier ou admission parallèle."],
 ["BUT Mesures physiques","BUT","3 ans","Mesure, instruments, physique appliquée.","Physique, chimie, instrumentation.","Métier ou admission parallèle."],
 ["BTS CIEL","BTS","2 ans","Cybersécurité, informatique, réseaux.","Informatique et électronique.","Emploi ou poursuite d'études."],
 ["BTS électrotechnique","BTS","2 ans","Installations et équipements électriques.","Électrotechnique, automatismes.","Emploi ou poursuite d'études."],
 ["Licence informatique","Licence","3 ans","Tu aimes la théorie et les algorithmes.","Informatique, maths.","Master ou admission parallèle."],
 ["Licence physique","Licence","3 ans","Tu aimes comprendre les lois du réel.","Physique, maths.","Master ou admission parallèle."],
 ["Licence mathématiques","Licence","3 ans","Tu aimes le raisonnement abstrait.","Maths, informatique.","Master ou admission parallèle."],
 ["Bachelor scientifique","Bachelor","3 ans","Cursus en école, plus appliqué.","Varie selon l'école.","Poursuite possible : à vérifier école par école."]
];
