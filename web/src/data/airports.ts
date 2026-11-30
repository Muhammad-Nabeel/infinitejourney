/**
 * Airports for the flight search box: the world's main airports, with every Pakistani airport first.
 * One line per airport: IATA code | city | airport name | country | other names people search for (optional, comma separated).
 * To add an airport, add a line. Order matters only as a tie-break: earlier lines are suggested first.
 */
const raw = `
LHE|Lahore|Allama Iqbal International Airport|Pakistan
KHI|Karachi|Jinnah International Airport|Pakistan
ISB|Islamabad|Islamabad International Airport|Pakistan|Rawalpindi
MUX|Multan|Multan International Airport|Pakistan
PEW|Peshawar|Bacha Khan International Airport|Pakistan
SKT|Sialkot|Sialkot International Airport|Pakistan
LYP|Faisalabad|Faisalabad International Airport|Pakistan|Lyallpur
UET|Quetta|Quetta International Airport|Pakistan
KDU|Skardu|Skardu International Airport|Pakistan
GIL|Gilgit|Gilgit Airport|Pakistan|Hunza
RYK|Rahim Yar Khan|Shaikh Zayed International Airport|Pakistan
DEA|Dera Ghazi Khan|Dera Ghazi Khan International Airport|Pakistan|DG Khan
BHV|Bahawalpur|Bahawalpur Airport|Pakistan
GWD|Gwadar|New Gwadar International Airport|Pakistan
TUK|Turbat|Turbat International Airport|Pakistan
SKZ|Sukkur|Sukkur Airport|Pakistan
CJL|Chitral|Chitral Airport|Pakistan
DSK|Dera Ismail Khan|Dera Ismail Khan Airport|Pakistan|DI Khan
WNS|Nawabshah|Shaheed Benazirabad Airport|Pakistan|Benazirabad
MJD|Mohenjo-daro|Moenjodaro Airport|Pakistan|Larkana
PJG|Panjgur|Panjgur Airport|Pakistan
ZOB|Zhob|Zhob Airport|Pakistan
JED|Jeddah|King Abdulaziz International Airport|Saudi Arabia|Makkah,Mecca,Umrah,Hajj
MED|Madinah|Prince Mohammad bin Abdulaziz International Airport|Saudi Arabia|Medina,Madina,Umrah
RUH|Riyadh|King Khalid International Airport|Saudi Arabia
DMM|Dammam|King Fahd International Airport|Saudi Arabia|Khobar,Dhahran
TIF|Taif|Taif International Airport|Saudi Arabia
AHB|Abha|Abha International Airport|Saudi Arabia
TUU|Tabuk|Prince Sultan bin Abdulaziz Airport|Saudi Arabia
ELQ|Qassim|Prince Naif bin Abdulaziz International Airport|Saudi Arabia|Buraidah,Buraydah
GIZ|Jazan|King Abdullah bin Abdulaziz Airport|Saudi Arabia|Jizan,Gizan
YNB|Yanbu|Prince Abdul Mohsin bin Abdulaziz Airport|Saudi Arabia
HOF|Al-Ahsa|Al-Ahsa International Airport|Saudi Arabia|Hofuf
HAS|Hail|Hail International Airport|Saudi Arabia
ULH|AlUla|Prince Abdul Majeed bin Abdulaziz International Airport|Saudi Arabia|Al Ula
DXB|Dubai|Dubai International Airport|United Arab Emirates|UAE
DWC|Dubai|Al Maktoum International Airport|United Arab Emirates|UAE,Dubai World Central
SHJ|Sharjah|Sharjah International Airport|United Arab Emirates|UAE
AUH|Abu Dhabi|Zayed International Airport|United Arab Emirates|UAE
RKT|Ras Al Khaimah|Ras Al Khaimah International Airport|United Arab Emirates|UAE,RAK
FJR|Fujairah|Fujairah International Airport|United Arab Emirates|UAE
AAN|Al Ain|Al Ain International Airport|United Arab Emirates|UAE
DOH|Doha|Hamad International Airport|Qatar
BAH|Manama|Bahrain International Airport|Bahrain
KWI|Kuwait City|Kuwait International Airport|Kuwait
MCT|Muscat|Muscat International Airport|Oman
SLL|Salalah|Salalah International Airport|Oman
SOH|Sohar|Sohar International Airport|Oman
BGW|Baghdad|Baghdad International Airport|Iraq
NJF|Najaf|Al Najaf International Airport|Iraq|Karbala,Ziyarat
BSR|Basra|Basra International Airport|Iraq
EBL|Erbil|Erbil International Airport|Iraq
ISU|Sulaymaniyah|Sulaymaniyah International Airport|Iraq
IKA|Tehran|Imam Khomeini International Airport|Iran
THR|Tehran|Mehrabad International Airport|Iran
MHD|Mashhad|Shahid Hasheminejad International Airport|Iran|Ziyarat
SYZ|Shiraz|Shiraz International Airport|Iran
IFN|Isfahan|Isfahan International Airport|Iran
ZAH|Zahedan|Zahedan Airport|Iran
AMM|Amman|Queen Alia International Airport|Jordan
BEY|Beirut|Rafic Hariri International Airport|Lebanon
DAM|Damascus|Damascus International Airport|Syria
CAI|Cairo|Cairo International Airport|Egypt
HBE|Alexandria|Borg El Arab International Airport|Egypt
HRG|Hurghada|Hurghada International Airport|Egypt
SSH|Sharm El Sheikh|Sharm El Sheikh International Airport|Egypt
LXR|Luxor|Luxor International Airport|Egypt
ADE|Aden|Aden International Airport|Yemen
KBL|Kabul|Kabul International Airport|Afghanistan
KDH|Kandahar|Kandahar International Airport|Afghanistan
MZR|Mazar-i-Sharif|Mazar-i-Sharif International Airport|Afghanistan
HEA|Herat|Herat International Airport|Afghanistan
IST|Istanbul|Istanbul Airport|Turkey|Turkiye
SAW|Istanbul|Sabiha Gokcen International Airport|Turkey|Turkiye
ESB|Ankara|Esenboga International Airport|Turkey|Turkiye
AYT|Antalya|Antalya Airport|Turkey|Turkiye
ADB|Izmir|Adnan Menderes Airport|Turkey|Turkiye
DLM|Dalaman|Dalaman Airport|Turkey|Turkiye,Marmaris,Fethiye
BJV|Bodrum|Milas-Bodrum Airport|Turkey|Turkiye
TZX|Trabzon|Trabzon Airport|Turkey|Turkiye
NAV|Nevsehir|Kapadokya Airport|Turkey|Turkiye,Cappadocia
ASR|Kayseri|Erkilet Airport|Turkey|Turkiye,Cappadocia
GYD|Baku|Heydar Aliyev International Airport|Azerbaijan
TBS|Tbilisi|Shota Rustaveli Tbilisi International Airport|Georgia
EVN|Yerevan|Zvartnots International Airport|Armenia
TAS|Tashkent|Islam Karimov Tashkent International Airport|Uzbekistan
SKD|Samarkand|Samarkand International Airport|Uzbekistan
BHK|Bukhara|Bukhara International Airport|Uzbekistan
UGC|Urgench|Urgench International Airport|Uzbekistan|Khiva
ALA|Almaty|Almaty International Airport|Kazakhstan
NQZ|Astana|Nursultan Nazarbayev International Airport|Kazakhstan
FRU|Bishkek|Manas International Airport|Kyrgyzstan
DYU|Dushanbe|Dushanbe International Airport|Tajikistan
ASB|Ashgabat|Ashgabat International Airport|Turkmenistan
DEL|Delhi|Indira Gandhi International Airport|India|New Delhi
BOM|Mumbai|Chhatrapati Shivaji Maharaj International Airport|India|Bombay
BLR|Bengaluru|Kempegowda International Airport|India|Bangalore
MAA|Chennai|Chennai International Airport|India|Madras
HYD|Hyderabad|Rajiv Gandhi International Airport|India
CCU|Kolkata|Netaji Subhas Chandra Bose International Airport|India|Calcutta
AMD|Ahmedabad|Sardar Vallabhbhai Patel International Airport|India
COK|Kochi|Cochin International Airport|India|Cochin,Kerala
GOX|Goa|Manohar International Airport|India|Mopa
GOI|Goa|Dabolim Airport|India
ATQ|Amritsar|Sri Guru Ram Dass Jee International Airport|India
JAI|Jaipur|Jaipur International Airport|India
LKO|Lucknow|Chaudhary Charan Singh International Airport|India
TRV|Thiruvananthapuram|Trivandrum International Airport|India|Trivandrum
SXR|Srinagar|Sheikh ul-Alam International Airport|India|Kashmir
DAC|Dhaka|Hazrat Shahjalal International Airport|Bangladesh
CGP|Chittagong|Shah Amanat International Airport|Bangladesh|Chattogram
ZYL|Sylhet|Osmani International Airport|Bangladesh
CMB|Colombo|Bandaranaike International Airport|Sri Lanka
KTM|Kathmandu|Tribhuvan International Airport|Nepal
MLE|Male|Velana International Airport|Maldives
PBH|Paro|Paro International Airport|Bhutan
PEK|Beijing|Beijing Capital International Airport|China
PKX|Beijing|Beijing Daxing International Airport|China
PVG|Shanghai|Shanghai Pudong International Airport|China
SHA|Shanghai|Shanghai Hongqiao International Airport|China
CAN|Guangzhou|Guangzhou Baiyun International Airport|China|Canton
SZX|Shenzhen|Shenzhen Bao'an International Airport|China
TFU|Chengdu|Chengdu Tianfu International Airport|China
CTU|Chengdu|Chengdu Shuangliu International Airport|China
URC|Urumqi|Urumqi Diwopu International Airport|China|Xinjiang
KHG|Kashgar|Kashgar Laining International Airport|China|Kashi
XIY|Xi'an|Xi'an Xianyang International Airport|China|Xian
KMG|Kunming|Kunming Changshui International Airport|China
HKG|Hong Kong|Hong Kong International Airport|Hong Kong
MFM|Macau|Macau International Airport|Macau
TPE|Taipei|Taoyuan International Airport|Taiwan
NRT|Tokyo|Narita International Airport|Japan
HND|Tokyo|Haneda Airport|Japan
KIX|Osaka|Kansai International Airport|Japan
ICN|Seoul|Incheon International Airport|South Korea|Korea
BKK|Bangkok|Suvarnabhumi Airport|Thailand
DMK|Bangkok|Don Mueang International Airport|Thailand
HKT|Phuket|Phuket International Airport|Thailand
CNX|Chiang Mai|Chiang Mai International Airport|Thailand
USM|Koh Samui|Samui International Airport|Thailand
KUL|Kuala Lumpur|Kuala Lumpur International Airport|Malaysia|KLIA
PEN|Penang|Penang International Airport|Malaysia
LGK|Langkawi|Langkawi International Airport|Malaysia
BKI|Kota Kinabalu|Kota Kinabalu International Airport|Malaysia
SIN|Singapore|Singapore Changi Airport|Singapore
CGK|Jakarta|Soekarno-Hatta International Airport|Indonesia
DPS|Bali|Ngurah Rai International Airport|Indonesia|Denpasar
MNL|Manila|Ninoy Aquino International Airport|Philippines
CEB|Cebu|Mactan-Cebu International Airport|Philippines
SGN|Ho Chi Minh City|Tan Son Nhat International Airport|Vietnam|Saigon
HAN|Hanoi|Noi Bai International Airport|Vietnam
KTI|Phnom Penh|Techo International Airport|Cambodia
RGN|Yangon|Yangon International Airport|Myanmar|Rangoon
SYD|Sydney|Sydney Kingsford Smith Airport|Australia
MEL|Melbourne|Melbourne Airport|Australia|Tullamarine
BNE|Brisbane|Brisbane Airport|Australia
PER|Perth|Perth Airport|Australia
ADL|Adelaide|Adelaide Airport|Australia
CBR|Canberra|Canberra Airport|Australia
OOL|Gold Coast|Gold Coast Airport|Australia
AKL|Auckland|Auckland Airport|New Zealand
CHC|Christchurch|Christchurch Airport|New Zealand
WLG|Wellington|Wellington Airport|New Zealand
LHR|London|Heathrow Airport|United Kingdom|UK,England
LGW|London|Gatwick Airport|United Kingdom|UK,England
STN|London|Stansted Airport|United Kingdom|UK,England
LTN|London|Luton Airport|United Kingdom|UK,England
LCY|London|London City Airport|United Kingdom|UK,England
MAN|Manchester|Manchester Airport|United Kingdom|UK,England
BHX|Birmingham|Birmingham Airport|United Kingdom|UK,England
LBA|Leeds|Leeds Bradford Airport|United Kingdom|UK,England,Bradford
GLA|Glasgow|Glasgow Airport|United Kingdom|UK,Scotland
EDI|Edinburgh|Edinburgh Airport|United Kingdom|UK,Scotland
NCL|Newcastle|Newcastle International Airport|United Kingdom|UK,England
BRS|Bristol|Bristol Airport|United Kingdom|UK,England
EMA|Nottingham|East Midlands Airport|United Kingdom|UK,England,Derby,Leicester
LPL|Liverpool|Liverpool John Lennon Airport|United Kingdom|UK,England
CWL|Cardiff|Cardiff Airport|United Kingdom|UK,Wales
BFS|Belfast|Belfast International Airport|United Kingdom|UK,Northern Ireland
ABZ|Aberdeen|Aberdeen International Airport|United Kingdom|UK,Scotland
DUB|Dublin|Dublin Airport|Ireland
CDG|Paris|Charles de Gaulle Airport|France
ORY|Paris|Orly Airport|France
NCE|Nice|Nice Cote d'Azur Airport|France
LYS|Lyon|Lyon-Saint Exupery Airport|France
MRS|Marseille|Marseille Provence Airport|France
FRA|Frankfurt|Frankfurt Airport|Germany
MUC|Munich|Munich Airport|Germany|Munchen
BER|Berlin|Berlin Brandenburg Airport|Germany
DUS|Dusseldorf|Dusseldorf Airport|Germany
HAM|Hamburg|Hamburg Airport|Germany
CGN|Cologne|Cologne Bonn Airport|Germany|Koln,Bonn
STR|Stuttgart|Stuttgart Airport|Germany
AMS|Amsterdam|Amsterdam Airport Schiphol|Netherlands|Holland
BRU|Brussels|Brussels Airport|Belgium
LUX|Luxembourg|Luxembourg Airport|Luxembourg
ZRH|Zurich|Zurich Airport|Switzerland
GVA|Geneva|Geneva Airport|Switzerland
VIE|Vienna|Vienna International Airport|Austria
FCO|Rome|Leonardo da Vinci-Fiumicino Airport|Italy
MXP|Milan|Milan Malpensa Airport|Italy
LIN|Milan|Milan Linate Airport|Italy
BGY|Milan|Milan Bergamo Airport|Italy|Bergamo
VCE|Venice|Venice Marco Polo Airport|Italy
NAP|Naples|Naples International Airport|Italy
BLQ|Bologna|Bologna Guglielmo Marconi Airport|Italy
MAD|Madrid|Adolfo Suarez Madrid-Barajas Airport|Spain
BCN|Barcelona|Josep Tarradellas Barcelona-El Prat Airport|Spain
AGP|Malaga|Malaga-Costa del Sol Airport|Spain
PMI|Palma de Mallorca|Palma de Mallorca Airport|Spain|Majorca
LIS|Lisbon|Humberto Delgado Airport|Portugal
OPO|Porto|Francisco Sa Carneiro Airport|Portugal
ATH|Athens|Athens International Airport|Greece
LCA|Larnaca|Larnaca International Airport|Cyprus
MLA|Malta|Malta International Airport|Malta|Valletta
CPH|Copenhagen|Copenhagen Airport|Denmark
ARN|Stockholm|Stockholm Arlanda Airport|Sweden
OSL|Oslo|Oslo Gardermoen Airport|Norway
HEL|Helsinki|Helsinki Airport|Finland
KEF|Reykjavik|Keflavik International Airport|Iceland
WAW|Warsaw|Warsaw Chopin Airport|Poland
KRK|Krakow|Krakow John Paul II International Airport|Poland
PRG|Prague|Vaclav Havel Airport Prague|Czech Republic|Czechia
BUD|Budapest|Budapest Ferenc Liszt International Airport|Hungary
OTP|Bucharest|Henri Coanda International Airport|Romania
SOF|Sofia|Sofia Airport|Bulgaria
BEG|Belgrade|Belgrade Nikola Tesla Airport|Serbia
ZAG|Zagreb|Franjo Tudman Airport|Croatia
SJJ|Sarajevo|Sarajevo International Airport|Bosnia and Herzegovina|Bosnia
TIA|Tirana|Tirana International Airport|Albania
RIX|Riga|Riga International Airport|Latvia
VNO|Vilnius|Vilnius Airport|Lithuania
TLL|Tallinn|Tallinn Airport|Estonia
KBP|Kyiv|Boryspil International Airport|Ukraine|Kiev
MSQ|Minsk|Minsk National Airport|Belarus
SVO|Moscow|Sheremetyevo International Airport|Russia
DME|Moscow|Domodedovo International Airport|Russia
VKO|Moscow|Vnukovo International Airport|Russia
LED|Saint Petersburg|Pulkovo Airport|Russia|St Petersburg
KZN|Kazan|Kazan International Airport|Russia
JFK|New York|John F. Kennedy International Airport|United States|USA,America,NYC
EWR|Newark|Newark Liberty International Airport|United States|USA,America,New York,NYC
LGA|New York|LaGuardia Airport|United States|USA,America,NYC
IAD|Washington|Washington Dulles International Airport|United States|USA,America,DC
DCA|Washington|Ronald Reagan Washington National Airport|United States|USA,America,DC
BOS|Boston|Logan International Airport|United States|USA,America
ORD|Chicago|O'Hare International Airport|United States|USA,America
IAH|Houston|George Bush Intercontinental Airport|United States|USA,America
DFW|Dallas|Dallas Fort Worth International Airport|United States|USA,America,Fort Worth
ATL|Atlanta|Hartsfield-Jackson Atlanta International Airport|United States|USA,America
MIA|Miami|Miami International Airport|United States|USA,America
MCO|Orlando|Orlando International Airport|United States|USA,America
LAX|Los Angeles|Los Angeles International Airport|United States|USA,America,LA
SFO|San Francisco|San Francisco International Airport|United States|USA,America
SEA|Seattle|Seattle-Tacoma International Airport|United States|USA,America
DEN|Denver|Denver International Airport|United States|USA,America
PHX|Phoenix|Phoenix Sky Harbor International Airport|United States|USA,America
LAS|Las Vegas|Harry Reid International Airport|United States|USA,America
PHL|Philadelphia|Philadelphia International Airport|United States|USA,America
DTW|Detroit|Detroit Metropolitan Airport|United States|USA,America
MSP|Minneapolis|Minneapolis-Saint Paul International Airport|United States|USA,America
CLT|Charlotte|Charlotte Douglas International Airport|United States|USA,America
SAN|San Diego|San Diego International Airport|United States|USA,America
HNL|Honolulu|Daniel K. Inouye International Airport|United States|USA,America,Hawaii
YYZ|Toronto|Toronto Pearson International Airport|Canada
YUL|Montreal|Montreal-Trudeau International Airport|Canada
YVR|Vancouver|Vancouver International Airport|Canada
YYC|Calgary|Calgary International Airport|Canada
YEG|Edmonton|Edmonton International Airport|Canada
YOW|Ottawa|Ottawa Macdonald-Cartier International Airport|Canada
YWG|Winnipeg|Winnipeg James Armstrong Richardson International Airport|Canada
YHZ|Halifax|Halifax Stanfield International Airport|Canada
MEX|Mexico City|Mexico City International Airport|Mexico
CUN|Cancun|Cancun International Airport|Mexico
PTY|Panama City|Tocumen International Airport|Panama
BOG|Bogota|El Dorado International Airport|Colombia
LIM|Lima|Jorge Chavez International Airport|Peru
UIO|Quito|Mariscal Sucre International Airport|Ecuador
GRU|Sao Paulo|Guarulhos International Airport|Brazil
GIG|Rio de Janeiro|Galeao International Airport|Brazil
EZE|Buenos Aires|Ministro Pistarini International Airport|Argentina|Ezeiza
SCL|Santiago|Arturo Merino Benitez International Airport|Chile
ADD|Addis Ababa|Addis Ababa Bole International Airport|Ethiopia
NBO|Nairobi|Jomo Kenyatta International Airport|Kenya
MBA|Mombasa|Moi International Airport|Kenya
DAR|Dar es Salaam|Julius Nyerere International Airport|Tanzania
ZNZ|Zanzibar|Abeid Amani Karume International Airport|Tanzania
EBB|Entebbe|Entebbe International Airport|Uganda|Kampala
KGL|Kigali|Kigali International Airport|Rwanda
JNB|Johannesburg|O. R. Tambo International Airport|South Africa
CPT|Cape Town|Cape Town International Airport|South Africa
DUR|Durban|King Shaka International Airport|South Africa
LOS|Lagos|Murtala Muhammed International Airport|Nigeria
ABV|Abuja|Nnamdi Azikiwe International Airport|Nigeria
ACC|Accra|Kotoka International Airport|Ghana
DSS|Dakar|Blaise Diagne International Airport|Senegal
CMN|Casablanca|Mohammed V International Airport|Morocco
RAK|Marrakesh|Marrakesh Menara Airport|Morocco|Marrakech
TUN|Tunis|Tunis-Carthage International Airport|Tunisia
ALG|Algiers|Houari Boumediene Airport|Algeria
PZU|Port Sudan|Port Sudan New International Airport|Sudan
JIB|Djibouti|Djibouti-Ambouli International Airport|Djibouti
MGQ|Mogadishu|Aden Adde International Airport|Somalia
MRU|Mauritius|Sir Seewoosagur Ramgoolam International Airport|Mauritius|Port Louis
SEZ|Mahe|Seychelles International Airport|Seychelles|Seychelles
LUN|Lusaka|Kenneth Kaunda International Airport|Zambia
HRE|Harare|Robert Gabriel Mugabe International Airport|Zimbabwe
`;

export type Airport = { code: string; city: string; name: string; country: string; aliases: string[] };

export const airports: Airport[] = raw
  .trim()
  .split("\n")
  .map((line) => {
    const [code, city, name, country, aliases = ""] = line.split("|");
    return { code, city, name, country, aliases: aliases ? aliases.split(",") : [] };
  });

/** What goes in the box once an airport is picked: "Lahore (LHE)". */
export const airportLabel = (a: Airport) => `${a.city} (${a.code})`;

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const words = (s: string) => norm(s).split(" ");

const index = airports.map((a, order) => ({
  a,
  order,
  code: a.code.toLowerCase(),
  city: norm(a.city),
  cityWords: words(a.city),
  nameWords: words(a.name),
  aliases: a.aliases.map(norm),
  country: norm(a.country),
}));

/**
 * Finds airports for what the customer typed: an airport code ("lhe"), a city ("lahore", "lah"),
 * an airport name ("allama iqbal"), another name for the city ("bombay", "makkah") or a country ("turkey").
 * Best matches first.
 */
export function searchAirports(query: string, limit = 8): Airport[] {
  const q = norm(query);
  if (!q) return [];
  const scored: { a: Airport; score: number; order: number }[] = [];
  for (const e of index) {
    let score = Infinity;
    if (e.code === q) score = 0;
    else if (e.city === q) score = 1;
    else if (e.city.startsWith(q)) score = 2;
    else if (q.length >= 2 && e.code.startsWith(q)) score = 3;
    else if (e.aliases.some((x) => x.startsWith(q))) score = 4;
    else if (e.cityWords.some((w) => w.startsWith(q))) score = 5;
    else if (q.length >= 3 && (norm(e.a.name).includes(q) || e.nameWords.some((w) => w.startsWith(q)))) score = 6;
    else if (q.length >= 3 && e.country.startsWith(q)) score = 7;
    if (score < Infinity) scored.push({ a: e.a, score, order: e.order });
  }
  return scored.sort((x, y) => x.score - y.score || x.order - y.order).slice(0, limit).map((s) => s.a);
}
