// Reste du monde (ordres de grandeur réalistes, fin 2025) — complète data-countries.js.
// Format : code|nom|devise|taux/USD|salaire|coût de la vie|langues|esp. vie|passeport|sévérité|démocratie|bloc|tropical|pop (M)|dirigeant|région|villes|culture
// Dirigeant : P = Président de la République, M = Premier ministre, K = pas de poste électif au sommet (monarchie / régime fermé)
window.LS = window.LS || {};

Object.assign(LS.LANGS, {
  bm: 'Bambara', mos: 'Mooré', rn: 'Kirundi', sg: 'Sango', am: 'Amharique', so: 'Somali', ti: 'Tigrinya', mg: 'Malgache',
  ny: 'Chichewa', sn: 'Shona', tn: 'Tswana', st: 'Sesotho', ss: 'Swati', sv: 'Suédois', no: 'Norvégien', da: 'Danois',
  fi: 'Finnois', is: 'Islandais', pl: 'Polonais', cs: 'Tchèque', sk: 'Slovaque', hu: 'Hongrois', sl: 'Slovène', hr: 'Croate',
  sr: 'Serbe', bs: 'Bosnien', mk: 'Macédonien', sq: 'Albanais', ro: 'Roumain', bg: 'Bulgare', el: 'Grec', mt: 'Maltais',
  et: 'Estonien', lv: 'Letton', lt: 'Lituanien', uk: 'Ukrainien', be: 'Biélorusse', ka: 'Géorgien', hy: 'Arménien', az: 'Azéri',
  qu: 'Quechua', gn: 'Guarani', ht: 'Créole haïtien', ur: 'Ourdou', bn: 'Bengali', si: 'Cinghalais', ne: 'Népalais',
  ps: 'Pachto', fa: 'Persan', he: 'Hébreu', kk: 'Kazakh', uz: 'Ouzbek', ky: 'Kirghize', tg: 'Tadjik', tk: 'Turkmène',
  mn: 'Mongol', id: 'Indonésien', ms: 'Malais', th: 'Thaï', vi: 'Vietnamien', tl: 'Filipino', my: 'Birman', km: 'Khmer',
  lo: 'Lao', dz: 'Dzongkha', dv: 'Divehi', bi: 'Bichelamar', sm: 'Samoan', to: 'Tongien', ca: 'Catalan', lb: 'Luxembourgeois', ko: 'Coréen'
});

LS.WORLD_RAW = `
ML|Mali|XOF|600|110|110|fr,bm|60|25|30|15|AES|1|23|P|AF|Bamako,Sikasso,Mopti,Ségou|Griots et musique mandingue, grande mosquée de Djenné ; pays dirigé par une junte militaire.
BF|Burkina Faso|XOF|600|110|110|fr,mos|62|25|30|10|AES|1|23|P|AF|Ouagadougou,Bobo-Dioulasso,Koudougou|« Pays des hommes intègres », FESPACO, capitaine au pouvoir et ferveur souverainiste.
NE|Niger|XOF|600|90|100|fr,ha|62|22|30|10|AES|1|27|P|AF|Niamey,Zinder,Maradi,Agadez|Sahel, uranium, hospitalité haoussa et peule, population la plus jeune du monde.
GN|Guinée|GNF|8600|120|130|fr,ff|60|25|30|15|CEDEAO|1|14|P|AF|Conakry,Kankan,Labé,Nzérékoré|« Château d’eau de l’Afrique de l’Ouest », bauxite, transition militaire.
GW|Guinée-Bissau|XOF|600|90|110|pt|60|25|25|25|CEDEAO|1|2.2|P|AF|Bissau,Bafatá,Gabú|Lusophone, noix de cajou, archipel des Bijagos.
LR|Liberia|LRD|190|110|150|en|64|25|30|50|CEDEAO|1|5.4|P|AF|Monrovia,Gbarnga,Buchanan|Fondé par d’anciens esclaves américains, le dollar US circule partout.
SL|Sierra Leone|SLE|22.5|90|120|en|60|25|30|50|CEDEAO|1|8.6|P|AF|Freetown,Bo,Kenema|Le krio partout, diamants, plages superbes.
GM|Gambie|GMD|71|110|130|en,wo|64|30|30|55|CEDEAO|1|2.8|P|AF|Banjul,Serekunda,Brikama|Plus petit pays d’Afrique continentale, enclavé dans le Sénégal.
CV|Cap-Vert|CVE|101|380|400|pt|75|38|35|80|CEDEAO|0|0.6|M|AF|Praia,Mindelo|La morna de Cesária Évora, grande diaspora, démocratie exemplaire.
MR|Mauritanie|MRU|40|250|250|ar,fr|65|28|35|30||0|5|P|AF|Nouakchott,Nouadhibou|Désert, thé en trois verres, société maure et peule.
GA|Gabon|XAF|600|500|450|fr|67|30|40|20|CEMAC|1|2.5|P|AF|Libreville,Port-Gentil,Franceville|Forêt équatoriale, pétrole, vie chère à Libreville.
CG|Congo|XAF|600|250|300|fr,ln|64|25|35|15|CEMAC|1|6.1|P|AF|Brazzaville,Pointe-Noire,Dolisie|Rumba, sapeurs de Bacongo, pétrole.
TD|Tchad|XAF|600|120|150|fr,ar|53|22|35|10|CEMAC|1|19|P|AF|N’Djamena,Moundou,Abéché|Sahel, bilinguisme français-arabe, armée très influente.
CF|Centrafrique|XAF|600|60|120|fr,sg|54|20|30|15|CEMAC|1|5.7|P|AF|Bangui,Bimbo,Berbérati|Le sango langue nationale, crise sécuritaire prolongée.
GQ|Guinée équatoriale|XAF|600|500|500|es,fr,pt|61|28|40|5|CEMAC|1|1.7|P|AF|Malabo,Bata|Seul pays hispanophone d’Afrique, pétrole, régime très fermé.
ST|Sao Tomé-et-Principe|STN|21.5|150|250|pt|70|30|30|70||1|0.23|M|AF|São Tomé,Santo António|Cacao, philosophie du « leve-leve » (doucement).
AO|Angola|AOA|920|250|400|pt|62|30|45|30||1|37|P|AF|Luanda,Huambo,Lobito,Benguela|Kizomba et kuduro, pétrole, Luanda parmi les villes les plus chères d’Afrique.
BI|Burundi|BIF|2900|50|80|rn,fr|62|20|30|15|EAC|1|13|P|AF|Gitega,Bujumbura,Ngozi|Tambours royaux, pays très rural, café.
SS|Soudan du Sud|SSP|4500|60|150|en,ar|57|18|40|5|EAC|1|11|P|AF|Djouba,Wau,Malakal|Plus jeune pays du monde (2011), conflits récurrents.
TZ|Tanzanie|TZS|2500|200|220|sw,en|67|35|35|40|EAC|1|67|P|AF|Dar es Salaam,Dodoma,Arusha,Zanzibar|Kilimandjaro, Zanzibar, le swahili ciment de l’unité nationale.
UG|Ouganda|UGX|3700|150|180|en,sw|64|30|35|25|EAC|1|49|P|AF|Kampala,Entebbe,Gulu,Jinja|« Perle de l’Afrique », population très jeune, boda-boda partout.
SO|Somalie|SOS|570|80|150|so,ar|56|10|40|10|EAC|1|18|P|AF|Mogadiscio,Hargeisa,Kismayo|Diaspora qui fait vivre le pays, mobile money omniprésent, insécurité.
ET|Éthiopie|ETB|140|120|150|am,en|66|25|40|20||1|128|M|AF|Addis-Abeba,Dire Dawa,Gondar,Bahir Dar|Calendrier de 13 mois, cérémonie du café, siège de l’Union africaine.
DJ|Djibouti|DJF|178|400|450|fr,ar,so|63|28|35|20||0|1.1|P|AF|Djibouti,Ali Sabieh|Port stratégique, bases militaires étrangères, chaleur extrême.
ER|Érythrée|ERN|15|80|150|ti,ar,en|67|15|60|2||0|3.7|K|AF|Asmara,Massaoua|Service national illimité, l’un des régimes les plus fermés du monde.
SD|Soudan|SDG|600|80|150|ar,en|66|18|50|5||1|50|K|AF|Port-Soudan,Khartoum,Omdourman|Guerre civile depuis 2023, pyramides de Méroé.
LY|Libye|LYD|5.4|400|350|ar|72|15|55|10||0|7|P|AF|Tripoli,Benghazi,Misrata|Pétrole, pays divisé depuis 2011, plaque tournante migratoire.
MG|Madagascar|MGA|4500|90|120|mg,fr|65|30|30|45||1|31|P|AF|Antananarivo,Toamasina,Mahajanga,Fianarantsoa|Biodiversité unique, culture austronésienne, vanille.
MU|Maurice|MUR|46|700|650|en,fr|74|75|40|80||1|1.3|M|AF|Port-Louis,Curepipe,Quatre Bornes|Créole et multiculturel, centre financier, plages.
SC|Seychelles|SCR|14|1300|1100|en,fr|73|80|35|75||1|0.1|P|AF|Victoria|Tourisme de luxe, créole seychellois.
KM|Comores|KMF|450|150|200|ar,fr|64|25|30|30||1|0.9|P|AF|Moroni,Mutsamudu|Archipel, le « grand mariage » traditionnel coûte une fortune.
MW|Malawi|MWK|1750|70|100|en,ny|65|30|30|55||1|21|P|AF|Lilongwe,Blantyre,Mzuzu|« Cœur chaleureux de l’Afrique », lac Malawi, très agricole.
ZM|Zambie|ZMW|27|250|300|en|62|35|35|50||1|21|P|AF|Lusaka,Ndola,Kitwe,Livingstone|Cuivre, chutes Victoria, pays paisible.
ZW|Zimbabwe|ZWG|27|200|300|en,sn|62|25|40|20||0|17|P|AF|Harare,Bulawayo,Mutare|Population très éduquée, dollar US courant après l’hyperinflation.
MZ|Mozambique|MZN|64|130|180|pt|61|30|35|30||1|34|P|AF|Maputo,Beira,Nampula|Lusophone, côte magnifique, gaz naturel, insurrection au nord.
NA|Namibie|NAD|18|700|550|en,af|64|45|40|75||0|3|P|AF|Windhoek,Walvis Bay,Swakopmund|Désert du Namib, très peu peuplé, stable.
BW|Botswana|BWP|13.5|600|450|en,tn|66|50|40|75||0|2.7|P|AF|Gaborone,Francistown,Maun|Diamants, démocratie stable, safaris dans le delta de l’Okavango.
LS|Lesotho|LSL|18|180|200|en,st|57|35|30|60||0|2.3|M|AF|Maseru,Teyateyaneng|Royaume enclavé dans les montagnes, couvertures basotho.
SZ|Eswatini|SZL|18|300|300|en,ss|58|35|30|10||0|1.2|K|AF|Mbabane,Manzini|Dernière monarchie absolue d’Afrique, danse des roseaux.
AT|Autriche|EUR|0.92|3300|1900|de|82|98|70|88|UE|0|9.2|Chancelier fédéral|EU|Vienne,Graz,Salzbourg,Innsbruck|Cafés viennois, musique classique, ski, sens de l’ordre.
IE|Irlande|EUR|0.92|3900|2400|en|82|97|65|92|UE|0|5.3|Taoiseach (Premier ministre)|EU|Dublin,Cork,Galway,Limerick|Pubs et musique, sièges européens des géants de la tech, crise du logement.
LU|Luxembourg|EUR|0.92|5500|2800|lb,fr,de|83|98|65|90|UE|0|0.67|M|EU|Luxembourg,Esch-sur-Alzette|Trilingue, salaires très élevés, 200 000 frontaliers chaque jour.
MC|Monaco|EUR|0.92|5000|5000|fr|86|96|75|60|UE|0|0.04|Ministre d’État|EU|Monaco|Pas d’impôt sur le revenu, Grand Prix, logement hors de prix.
AD|Andorre|EUR|0.92|2600|2000|ca,fr,es|84|94|60|85||0|0.08|Chef du gouvernement|EU|Andorre-la-Vieille,Escaldes|Principauté des Pyrénées, ski et commerce détaxé.
SM|Saint-Marin|EUR|0.92|2800|2000|it|85|94|60|85||0|0.03|Capitaines-régents|EU|Saint-Marin,Serravalle|Plus vieille république du monde, enclavée en Italie.
LI|Liechtenstein|CHF|0.88|7000|3800|de|84|95|80|80|UE|0|0.04|Chef du gouvernement|EU|Vaduz,Schaan|Principauté alpine, banques, plein emploi.
SE|Suède|SEK|10.5|3700|2000|sv,en|83|98|65|95|UE|0|10.5|M|EU|Stockholm,Göteborg,Malmö,Uppsala|La fika, égalité, État-providence, presque plus d’argent liquide.
NO|Norvège|NOK|10.8|5000|2600|no,en|83|98|70|96|UE|0|5.5|M|EU|Oslo,Bergen,Trondheim,Stavanger|Fjords, fonds souverain pétrolier géant, vie très chère.
DK|Danemark|DKK|6.9|4800|2500|da,en|81|98|75|94|UE|0|5.9|M|EU|Copenhague,Aarhus,Odense|Hygge, vélo, politique migratoire parmi les plus strictes d’Europe.
FI|Finlande|EUR|0.92|3300|1900|fi,sv|82|98|65|94|UE|0|5.6|M|EU|Helsinki,Tampere,Turku,Oulu|Saunas, école réputée, « pays le plus heureux du monde », hivers sombres.
IS|Islande|ISK|138|5000|2800|is,en|83|96|65|94|UE|0|0.39|M|EU|Reykjavik,Akureyri|Volcans, aurores boréales, petite société où tout le monde se connaît.
PL|Pologne|PLN|3.9|1600|1100|pl|78|97|55|75|UE|0|37|M|EU|Varsovie,Cracovie,Wrocław,Gdańsk|Économie en forte croissance, catholicisme, pierogi.
CZ|Tchéquie|CZK|23|1700|1200|cs|79|97|60|80|UE|0|10.9|M|EU|Prague,Brno,Ostrava|Bière, architecture, chômage parmi les plus bas d’Europe.
SK|Slovaquie|EUR|0.92|1400|1000|sk|77|96|55|70|UE|0|5.4|M|EU|Bratislava,Košice|Usines automobiles, montagnes des Tatras.
HU|Hongrie|HUF|360|1200|950|hu|77|96|60|50|UE|0|9.6|M|EU|Budapest,Debrecen,Szeged|Bains thermaux, langue unique, gouvernement nationaliste.
SI|Slovénie|EUR|0.92|1700|1200|sl|81|96|55|82|UE|0|2.1|M|EU|Ljubljana,Maribor|Verte et calme, entre Alpes et Adriatique.
HR|Croatie|EUR|0.92|1300|1100|hr|78|96|55|75|UE|0|3.9|M|EU|Zagreb,Split,Dubrovnik,Rijeka|Côte touristique, on prend son café pendant des heures.
RO|Roumanie|RON|4.6|1100|850|ro|76|95|55|65|UE|0|19|M|EU|Bucarest,Cluj-Napoca,Timișoara,Iași|Langue latine, forte émigration, secteur IT en plein essor.
BG|Bulgarie|EUR|0.92|900|700|bg|75|95|55|65|UE|0|6.4|M|EU|Sofia,Plovdiv,Varna|On hoche la tête pour dire non, yaourt, Mer Noire ; passage à l’euro en 2026.
GR|Grèce|EUR|0.92|1300|1100|el|81|97|60|78|UE|0|10.4|M|EU|Athènes,Thessalonique,Héraklion,Patras|Îles, philoxenia (hospitalité), sortie d’une longue crise.
CY|Chypre|EUR|0.92|1900|1400|el,tr|81|95|55|78|UE|0|1.3|P|EU|Nicosie,Limassol,Larnaca|Île divisée, services financiers, soleil toute l’année.
MT|Malte|EUR|0.92|1800|1500|mt,en|83|96|55|78|UE|0|0.55|M|EU|La Valette,Sliema,Birkirkara|Anglophone, jeux en ligne, très densément peuplée.
EE|Estonie|EUR|0.92|2000|1300|et,ru|79|97|55|88|UE|0|1.4|M|EU|Tallinn,Tartu|Pays le plus numérique du monde : e-résidence pour créer sa société en ligne.
LV|Lettonie|EUR|0.92|1500|1100|lv,ru|76|96|55|80|UE|0|1.9|M|EU|Riga,Daugavpils|Forêts, Art nouveau, minorité russophone importante.
LT|Lituanie|EUR|0.92|1700|1100|lt|77|96|55|83|UE|0|2.9|P|EU|Vilnius,Kaunas,Klaipėda|Hub fintech européen, le basket est une religion.
UA|Ukraine|UAH|41|500|450|uk,ru|72|75|50|55||0|37|P|EU|Kyiv,Lviv,Odessa,Kharkiv|Pays en guerre depuis 2022, résilience, IT très développé.
BY|Biélorussie|BYN|3.3|650|500|ru,be|74|40|55|5||0|9|P|EU|Minsk,Gomel,Brest|Régime autoritaire, très proche de Moscou.
MD|Moldavie|MDL|17.5|550|500|ro,ru|71|80|45|65||0|2.5|P|EU|Chișinău,Bălți|Vins, forte émigration, candidate à l’UE.
RS|Serbie|RSD|108|900|700|sr|75|85|50|50||0|6.6|P|EU|Belgrade,Novi Sad,Niš|Vie nocturne, rakija, hospitalité balkanique.
BA|Bosnie-Herzégovine|BAM|1.8|800|650|bs,sr,hr|77|80|45|50||0|3.2|Présidence collégiale|EU|Sarajevo,Banja Luka,Mostar|Mosaïque de cultures, café à la turque, mémoire de la guerre.
ME|Monténégro|EUR|0.92|900|750|sr|77|85|45|60||0|0.62|M|EU|Podgorica,Budva,Kotor|Côte adriatique, utilise l’euro sans être dans l’UE.
MK|Macédoine du Nord|MKD|57|700|550|mk,sq|75|82|45|60||0|1.8|M|EU|Skopje,Ohrid,Bitola|Lac d’Ohrid, candidate à l’UE.
AL|Albanie|ALL|92|650|550|sq|78|80|45|60||0|2.8|M|EU|Tirana,Durrës,Vlorë,Shkodër|La « besa » (parole d’honneur), bunkers, boom touristique.
XK|Kosovo|EUR|0.92|600|500|sq,sr|72|50|45|65||0|1.6|M|EU|Pristina,Prizren|Plus jeune population d’Europe, euro, forte diaspora en Suisse et en Allemagne.
GE|Géorgie|GEL|2.7|650|550|ka,ru|73|85|30|55||0|3.7|M|EU|Tbilissi,Batoumi,Koutaïssi|Les « supra » (banquets), vin en amphores, séjour d’un an sans visa pour beaucoup.
AM|Arménie|AMD|390|600|500|hy,ru|75|60|35|55||0|3|M|AS|Erevan,Gyumri|Première nation chrétienne, diaspora mondiale, IT dynamique.
AZ|Azerbaïdjan|AZN|1.7|450|400|az,ru|73|50|45|10||0|10|P|AS|Bakou,Gandja|« Terre de feu », pétrole et gaz, régime autoritaire.
AR|Argentine|ARS|1400|800|700|es|77|88|35|75|MERCOSUR|0|46|P|AM|Buenos Aires,Córdoba,Rosario,Mendoza|Asado, maté, tango, inflation chronique.
CL|Chili|CLP|950|1000|800|es|80|90|45|85||0|19.6|P|AM|Santiago,Valparaíso,Concepción|Le plus stable d’Amérique du Sud, Andes, vin, séismes.
CO|Colombie|COP|4000|450|450|es|77|75|40|65||1|52|P|AM|Bogota,Medellín,Cali,Carthagène|Salsa, café, hospitalité, écosystème startup à Medellín.
PE|Pérou|PEN|3.6|500|450|es,qu|77|80|40|60||1|34|P|AM|Lima,Arequipa,Cusco,Trujillo|Machu Picchu, gastronomie de renommée mondiale.
VE|Venezuela|VES|200|100|250|es|72|40|45|10||1|28|P|AM|Caracas,Maracaibo,Valencia|Crise économique profonde, 8 millions d’émigrés.
EC|Équateur|USD|1|500|500|es,qu|78|60|35|60||1|18|P|AM|Quito,Guayaquil,Cuenca|Dollar américain, Galápagos, insécurité croissante.
BO|Bolivie|BOB|6.9|400|400|es,qu|68|60|35|50|MERCOSUR|1|12.4|P|AM|La Paz,Santa Cruz,Cochabamba,Sucre|Altitude extrême, cultures autochtones fortes.
PY|Paraguay|PYG|7900|450|450|es,gn|74|75|30|55|MERCOSUR|1|6.9|P|AM|Asunción,Ciudad del Este,Encarnación|Bilingue espagnol-guarani, tereré glacé.
UY|Uruguay|UYU|40|1200|1000|es|78|88|35|92|MERCOSUR|0|3.4|P|AM|Montevideo,Punta del Este,Salto|Le plus démocratique d’Amérique latine, maté, tranquillité.
GY|Guyana|GYD|209|600|600|en|70|60|35|65||1|0.8|P|AM|Georgetown,Linden|Boom pétrolier spectaculaire, anglophone.
SR|Suriname|SRD|36|300|400|nl|72|55|35|65||1|0.6|P|AM|Paramaribo,Lelydorp|Néerlandophone, très multiculturel.
CU|Cuba|CUP|400|25|80|es|78|35|50|5||1|11|K|AM|La Havane,Santiago de Cuba,Camagüey|Système socialiste, pénuries, salsa et vieilles voitures américaines.
DO|République dominicaine|DOP|61|450|500|es|74|60|35|65||1|11.4|P|AM|Saint-Domingue,Santiago,Punta Cana|Merengue, bachata, baseball, tourisme.
HT|Haïti|HTG|131|100|200|fr,ht|64|25|40|10||1|11.7|P|AM|Port-au-Prince,Cap-Haïtien,Les Cayes|Première république noire (1804), créole, crise sécuritaire grave.
JM|Jamaïque|JMD|158|500|600|en|71|65|40|75||1|2.8|M|AM|Kingston,Montego Bay|Reggae, Bob Marley, sprinteurs légendaires.
TT|Trinité-et-Tobago|TTD|6.8|1100|900|en|73|75|40|75||1|1.5|M|AM|Port of Spain,San Fernando|Carnaval, steelpan, pétrole et gaz.
BB|Barbade|BBD|2|1300|1300|en|77|85|40|90||1|0.28|M|AM|Bridgetown|Rihanna, cricket, plages, nomades numériques bienvenus.
BS|Bahamas|BSD|1|2000|2000|en|72|85|45|85||1|0.4|M|AM|Nassau,Freeport|Tourisme et finance, pas d’impôt sur le revenu.
KN|Saint-Kitts-et-Nevis|XCD|2.7|1200|1200|en|72|85|40|85||1|0.05|M|AM|Basseterre,Charlestown|Pionnier de la citoyenneté par investissement (1984).
DM|Dominique|XCD|2.7|600|700|en|73|80|35|85||1|0.07|M|AM|Roseau|« Île nature » volcanique, citoyenneté par investissement.
AG|Antigua-et-Barbuda|XCD|2.7|1200|1200|en|77|80|40|85||1|0.1|M|AM|Saint John’s|365 plages, citoyenneté par investissement.
GD|Grenade|XCD|2.7|800|900|en|75|80|35|85||1|0.13|M|AM|Saint-Georges|« Île aux épices », citoyenneté par investissement.
LC|Sainte-Lucie|XCD|2.7|800|900|en|72|80|35|85||1|0.18|M|AM|Castries|Pitons volcaniques, créole français, citoyenneté par investissement.
VC|Saint-Vincent-et-les-Grenadines|XCD|2.7|600|700|en|72|80|35|85||1|0.1|M|AM|Kingstown|Îles des Grenadines, voile.
BZ|Belize|BZD|2|600|700|en,es|74|70|35|75||1|0.41|M|AM|Belize City,Belmopan|Anglophone d’Amérique centrale, barrière de corail.
GT|Guatemala|GTQ|7.7|450|450|es|72|70|35|45||1|18|P|AM|Guatemala,Quetzaltenango,Antigua|Culture maya, volcans.
HN|Honduras|HNL|26|350|400|es|72|70|35|40||1|10.6|P|AM|Tegucigalpa,San Pedro Sula|Forte émigration vers les États-Unis.
SV|Salvador|USD|1|400|450|es|71|70|35|30||1|6.3|P|AM|San Salvador,Santa Ana|Dollar et bitcoin, sécurité rétablie de façon autoritaire.
NI|Nicaragua|NIO|36.7|300|350|es|74|60|35|10||1|7|P|AM|Managua,León,Granada|Lacs et volcans, régime autoritaire.
CR|Costa Rica|CRC|505|900|900|es|80|85|40|90||1|5.2|P|AM|San José,Limón,Liberia|« Pura vida », pas d’armée, écotourisme.
PA|Panama|USD|1|900|900|es|77|80|40|75||1|4.5|P|AM|Panama,Colón,David|Canal, centre financier, dollar, visa « Pensionado ».
PK|Pakistan|PKR|281|200|200|ur,en|67|15|45|30||0|240|M|AS|Karachi,Lahore,Islamabad,Peshawar|Cricket, hospitalité, armée très influente.
BD|Bangladesh|BDT|122|200|200|bn|73|20|45|30||1|173|M|AS|Dacca,Chittagong,Sylhet|Usine textile du monde, densité extrême, microcrédit.
LK|Sri Lanka|LKR|300|250|300|si,en|77|30|40|60||1|22|P|AS|Colombo,Kandy,Galle|Thé, cricket, plages, sortie de la crise de 2022.
NP|Népal|NPR|136|150|200|ne|71|25|35|55||0|30|M|AS|Katmandou,Pokhara,Lalitpur|Himalaya, économie portée par les travailleurs émigrés.
BT|Bhoutan|BTN|85|300|300|dz,en|72|40|60|60||0|0.8|M|AS|Thimphou,Paro|Bonheur national brut, tourisme très limité et cher.
MV|Maldives|MVR|15.4|900|900|dv|81|60|35|45||1|0.52|P|AS|Malé,Addu|Atolls, tourisme de luxe, menacé par la montée des eaux.
AF|Afghanistan|AFN|70|80|150|ps,fa|63|5|60|2||0|42|K|AS|Kaboul,Kandahar,Hérat,Mazar-i-Sharif|Régime taliban, droits des femmes très restreints.
IR|Iran|IRR|1000000|200|250|fa|77|20|50|10||0|90|P|AS|Téhéran,Ispahan,Chiraz,Mashhad|Civilisation persane, sanctions, jeunesse très connectée.
IQ|Irak|IQD|1310|600|500|ar|71|15|55|25||0|45|M|AS|Bagdad,Bassora,Erbil,Mossoul|Pétrole, reconstruction, Kurdistan autonome.
SY|Syrie|SYP|13000|60|150|ar|72|5|55|10||0|23|P|AS|Damas,Alep,Homs,Lattaquié|Reconstruction après la guerre ; le régime Assad est tombé fin 2024.
JO|Jordanie|JOD|0.71|600|700|ar,en|78|35|45|30||0|11.5|M|AS|Amman,Aqaba,Irbid|Pétra, stabilité dans une région troublée, nombreux réfugiés.
LB|Liban|LBP|89500|400|700|ar,fr|76|25|45|40||0|5.4|M|AS|Beyrouth,Tripoli,Byblos|Trilingue, vie nocturne, effondrement financier depuis 2019.
IL|Israël|ILS|3.6|3500|2400|he,ar|83|85|70|65||0|10|M|AS|Tel Aviv,Jérusalem,Haïfa|« Start-up nation », service militaire obligatoire, conflit régional.
PS|Palestine|ILS|3.6|300|500|ar|74|10|70|20||0|5.4|P|AS|Ramallah,Naplouse,Gaza|Territoires sous occupation, guerre à Gaza, diaspora instruite.
QA|Qatar|QAR|3.64|4000|2500|ar,en|80|80|45|10|CCG|0|3|K|AS|Doha,Al Wakrah|Gaz, 85 % d’expatriés, pas d’impôt sur le revenu.
KW|Koweït|KWD|0.31|3500|2000|ar,en|80|65|50|20|CCG|0|4.3|K|AS|Koweït,Al Ahmadi|Pétrole, le dinar le plus fort du monde.
BH|Bahreïn|BHD|0.376|2200|1600|ar,en|80|60|45|10|CCG|0|1.5|K|AS|Manama,Muharraq|Finance islamique, plus ouvert que ses voisins.
OM|Oman|OMR|0.385|2200|1500|ar,en|79|65|45|10|CCG|0|5|K|AS|Mascate,Salalah,Sohar|Calme, montagnes et désert, « omanisation » des emplois.
YE|Yémen|YER|1600|50|120|ar|64|5|60|5||0|34|K|AS|Sanaa,Aden,Taïz|Guerre et crise humanitaire, berceau du café moka.
KZ|Kazakhstan|KZT|520|800|550|kk,ru|74|55|40|15||0|20|P|AS|Almaty,Astana,Chymkent|Steppes immenses, pétrole, architecture futuriste d’Astana.
UZ|Ouzbékistan|UZS|12500|350|300|uz,ru|72|45|40|10||0|37|P|AS|Tachkent,Samarcande,Boukhara|Route de la soie, plov, ouverture récente.
KG|Kirghizistan|KGS|87|300|300|ky,ru|72|45|35|25||0|7|P|AS|Bichkek,Och|Montagnes, nomadisme, yourtes.
TJ|Tadjikistan|TJS|10.5|200|250|tg,ru|71|35|40|5||0|10|P|AS|Douchanbé,Khodjent|Monts Pamir, économie dépendante des émigrés en Russie.
TM|Turkménistan|TMT|3.5|400|400|tk,ru|69|30|75|2||0|6.5|P|AS|Achgabat,Turkmenabat|L’un des pays les plus fermés au monde.
MN|Mongolie|MNT|3450|500|450|mn|72|50|35|65||0|3.5|M|AS|Oulan-Bator,Erdenet|Nomades, steppes immenses, hivers extrêmes.
ID|Indonésie|IDR|16500|350|350|id,en|71|50|40|60||1|280|P|AS|Jakarta,Surabaya,Bandung,Denpasar|17 000 îles, plus grand pays musulman, économie numérique en plein boom.
MY|Malaisie|MYR|4.3|1000|700|ms,en,zh|76|90|40|70||1|34|M|AS|Kuala Lumpur,Penang,Johor Bahru|Multiculturel (malais, chinois, indiens), anglais courant.
SG|Singapour|SGD|1.3|4800|2800|en,zh,ms|84|99|60|50||1|6|M|AS|Singapour|Ultra-propre et sûr, hub financier asiatique, règles très strictes.
TH|Thaïlande|THB|33|500|550|th|79|65|35|45||1|71|M|AS|Bangkok,Chiang Mai,Phuket,Pattaya|« Pays du sourire », respect absolu de la monarchie, tourisme.
VN|Viêt Nam|VND|26000|350|350|vi|75|40|40|5||1|100|Secrétaire général du Parti|AS|Hô Chi Minh-Ville,Hanoï,Da Nang,Haïphong|Croissance rapide, culture du café, scooters partout.
PH|Philippines|PHP|58|350|400|tl,en|72|55|35|60||1|117|P|AS|Manille,Cebu,Davao|Anglophone, catholique, millions de travailleurs à l’étranger.
MM|Myanmar|MMK|4500|80|150|my|67|20|45|5||1|54|K|AS|Yangon,Mandalay,Naypyidaw|Pagodes dorées, guerre civile depuis le coup d’État de 2021.
KH|Cambodge|KHR|4000|250|300|km|70|30|30|15||1|17|M|AS|Phnom Penh,Siem Reap,Sihanoukville|Angkor, le dollar sert au quotidien.
LA|Laos|LAK|21800|150|250|lo|68|30|35|5||1|7.7|P|AS|Vientiane,Luang Prabang|Calme, bouddhisme, parti unique.
TW|Taïwan|TWD|31|1800|1200|zh,en|81|90|50|90||1|23.4|P|AS|Taipei,Kaohsiung,Taichung|Semi-conducteurs (TSMC), marchés de nuit, démocratie vivante.
HK|Hong Kong|HKD|7.8|3200|2600|zh,en|85|90|55|30||1|7.5|Chef de l’exécutif|AS|Hong Kong,Kowloon|Place financière, gratte-ciel, libertés politiques réduites.
BN|Brunei|BND|1.3|2500|1200|ms,en|75|90|55|5||1|0.45|K|AS|Bandar Seri Begawan|Sultanat pétrolier, charia, pas d’impôt sur le revenu.
TL|Timor oriental|USD|1|200|300|pt|69|50|35|75||1|1.4|M|AS|Dili,Baucau|Jeune nation lusophone, nouveau membre de l’ASEAN.
KP|Corée du Nord|KPW|9000|30|100|ko|73|5|100|1||0|26|K|AS|Pyongyang,Hamhung|Le pays le plus fermé du monde.
NZ|Nouvelle-Zélande|NZD|1.7|3500|2300|en|82|98|70|95||0|5.2|M|OC|Auckland,Wellington,Christchurch,Queenstown|Culture maorie, nature spectaculaire, rugby (All Blacks).
FJ|Fidji|FJD|2.25|500|550|en|68|60|35|60||1|0.93|M|OC|Suva,Nadi|Rugby à 7, « Bula ! », îles paradisiaques.
PG|Papouasie-Nouvelle-Guinée|PGK|4|300|500|en|66|40|40|50||1|10|M|OC|Port Moresby,Lae|Plus de 800 langues, insécurité, ressources minières.
VU|Vanuatu|VUV|120|400|600|bi,en,fr|71|60|30|75||1|0.33|M|OC|Port-Vila,Luganville|Citoyenneté par investissement, bichelamar, « pays le plus heureux » selon certains classements.
WS|Samoa|WST|2.7|450|550|sm,en|73|80|35|80||1|0.22|M|OC|Apia|Fa’a Samoa (mode de vie samoan), rugby.
TO|Tonga|TOP|2.35|400|550|to,en|71|75|35|70||1|0.1|M|OC|Nuku’alofa|Dernier royaume polynésien.
SB|Îles Salomon|SBD|8.4|250|400|en|70|65|35|65||1|0.75|M|OC|Honiara|Archipel, souvenirs de la Seconde Guerre mondiale.
KI|Kiribati|AUD|1.52|250|400|en|67|65|35|75||1|0.13|P|OC|Tarawa|Atolls menacés par la montée des eaux.
MH|Îles Marshall|USD|1|500|600|en|66|70|35|80||1|0.04|P|OC|Majuro|Libre accès aux États-Unis pour ses citoyens.
FM|Micronésie|USD|1|500|600|en|69|70|35|80||1|0.11|P|OC|Palikir,Weno|Libre accès aux États-Unis pour ses citoyens.
PW|Palaos|USD|1|900|900|en|70|75|35|85||1|0.02|P|OC|Ngerulmud,Koror|Plongée de rêve, dollar américain.
NR|Nauru|AUD|1.52|900|900|en|64|60|40|75||1|0.01|P|OC|Yaren|Plus petite république du monde, ancien eldorado du phosphate.
TV|Tuvalu|AUD|1.52|400|600|en|65|65|35|80||1|0.01|M|OC|Funafuti|Pourrait disparaître sous les eaux ; accord de migration avec l’Australie.
`;

// Pays qui n'acceptent pas (ou très peu) la double nationalité : acquérir une autre nationalité fait perdre la leur,
// et se faire naturaliser chez eux oblige à renoncer aux autres.
LS.NO_DUAL = ['CN', 'JP', 'IN', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'ID', 'MY', 'SG', 'NL', 'AT', 'NP', 'KZ', 'UZ', 'AZ',
  'ET', 'UA', 'MM', 'BN', 'KP', 'CM', 'CD', 'TZ', 'BW', 'GQ', 'BT', 'LA', 'TM'];

// Citoyenneté par investissement (montant en USD, ordre de grandeur 2025)
LS.CBI = {
  KN: { amount: 250000, label: 'Fonds de croissance durable' }, DM: { amount: 200000, label: 'Fonds de développement économique' },
  AG: { amount: 230000, label: 'Fonds national de développement' }, GD: { amount: 235000, label: 'Fonds national de transformation' },
  LC: { amount: 240000, label: 'Fonds économique national' }, VU: { amount: 130000, label: 'Programme de soutien au développement' },
  TR: { amount: 400000, label: 'Achat immobilier conservé 3 ans' }, EG: { amount: 250000, label: 'Dépôt bancaire' },
  JO: { amount: 750000, label: 'Investissement en bourse ou en entreprise' }, KH: { amount: 245000, label: 'Investissement ou don à l’État' }
};

// Visas investisseurs / « golden visas » : résidence (permanente ou longue durée) contre investissement
LS.GOLDEN = {
  PT: { amount: 550000, label: 'Golden Visa (fonds d’investissement)', pr: false, years: 5 },
  GR: { amount: 280000, label: 'Golden Visa (immobilier)', pr: false, years: 5 },
  AE: { amount: 545000, label: 'Golden Visa 10 ans (immobilier 2 M AED)', pr: false, years: 10 },
  US: { amount: 800000, label: 'Visa EB-5 (Green Card par investissement)', pr: true, years: 0 },
  IT: { amount: 270000, label: 'Visa investisseur (startup ou entreprise)', pr: false, years: 2 },
  PA: { amount: 300000, label: 'Visa investisseur qualifié', pr: true, years: 0 },
  MU: { amount: 375000, label: 'Permis de résidence (achat immobilier)', pr: false, years: 20 },
  CR: { amount: 150000, label: 'Résidence d’investisseur', pr: false, years: 2 },
  SG: { amount: 7400000, label: 'Global Investor Programme', pr: true, years: 0 }
};

(function () {
  const LEAD = { P: 'Président de la République', M: 'Premier ministre', K: 'Ministre' };
  LS.WORLD_RAW.trim().split('\n').forEach(line => {
    const f = line.split('|');
    if (f.length < 18 || LS.COUNTRIES[f[0]]) return;
    const [code, name, cur, rate, salary, col, langs, life, passport, strict, demo, bloc, trop, pop, lead, region, cities, culture] = f;
    const L = langs.split(',');
    const sal = +salary;
    const teach = [L[0]];
    if (L.includes('en') && !teach.includes('en')) teach.push('en');
    else if ((region === 'EU' && sal > 1500) || (region === 'AS' && +passport > 60)) teach.push('en');
    if (L.includes('fr') && !teach.includes('fr')) teach.push('fr');
    LS.COUNTRIES[code] = {
      name, cur, rate: +rate, salary: sal, col: +col, tax: bloc === 'CCG' || ['MC', 'BN', 'BS', 'AE'].includes(code) ? 0 : sal > 2500 ? .3 : sal > 800 ? .22 : .15,
      langs: L, teach, lifeExp: +life, passport: +passport, strict: +strict, demo: +demo, bloc: bloc || null, tropical: trop === '1',
      tuition: [Math.round(sal < 1000 ? sal * 1.5 : sal * .8), Math.round(sal * 3 + 1000)],
      nat: { AF: 10, EU: 8, AM: 5, AS: 10, OC: 5 }[region] || 8, leader: LEAD[lead] || lead, unemp: 7, pop: +pop,
      region, cities: cities.split(','), culture
    };
  });
  // Ajustements connus
  Object.assign(LS.COUNTRIES.NO || {}, { nat: 8 });
  Object.assign(LS.COUNTRIES.QA || {}, { nat: 99 }); Object.assign(LS.COUNTRIES.KW || {}, { nat: 99 });
  Object.assign(LS.COUNTRIES.BH || {}, { nat: 99 }); Object.assign(LS.COUNTRIES.OM || {}, { nat: 99 });
  Object.assign(LS.COUNTRIES.KP || {}, { nat: 99 }); Object.assign(LS.COUNTRIES.SG || {}, { nat: 10 });
  Object.assign(LS.COUNTRIES.NZ || {}, { nat: 5 }); Object.assign(LS.COUNTRIES.AR || {}, { nat: 2 });
  Object.assign(LS.COUNTRIES.IE || {}, { nat: 5 }); Object.assign(LS.COUNTRIES.SE || {}, { nat: 5 });
  // Mali, Burkina Faso et Niger ont quitté la CEDEAO en 2025 (Alliance des États du Sahel)
  LS.AFRICA = Object.keys(LS.COUNTRIES).filter(cc => LS.COUNTRIES[cc].region === 'AF' || ['BJ', 'TG', 'CI', 'SN', 'NG', 'GH', 'CM', 'CD', 'RW', 'KE', 'ZA', 'MA', 'DZ', 'TN', 'EG'].includes(cc));
})();
