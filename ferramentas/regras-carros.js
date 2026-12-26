// ================= REGRAS DE LIMPEZA DOS DADOS =================
// Usadas pelo limpar-carros.js. Para corrigir um nome ou um valor, muda só este ficheiro.
// Uma linha dos dados é [combustível, cc, kW, consumo, teste].

// Nome da marca que aparece no site, quando não é igual ao dos dados
const MARCAS = { "Citroen": "Citroën" };

// Marca → nome certo → nomes que passam a ser esse.
// Se dois nomes tiverem a mesma versão no mesmo ano, fica o valor do nome certo e depois o do primeiro da lista.
// "Marca > Modelo" muda o carro para outra marca.
const JUNTAR = {
  "Abarth": { "500": ["500 Abarth"], "Punto": ["Punto Abarth"] },
  "Alfa Romeo": { "159 Sportwagon": ["Sport Wagon"], "MiTo": ["Mito"] },
  "Alpina": { "B3 Touring": ["BMW Alpina B3 Touring"], "B5": ["BMW Alpina B5"], "D3": ["BMW Alpina D3 Biturbo"], "XD3": ["BMW Alpina XD3"] },
  "Audi": {
    "A3": ["A3 40", "A3 45"], "A4 Allroad": ["Audia4ALLROADQUATTRO"], "A5 Limousine": ["A5 LIM"],
    "A6": ["Audia6", "A6 50", "A6 55"], "A6 Allroad": ["A6ALLROADQUATTRO"], "A6 Avant e-tron": ["A6 AV E-tron"], "A6 Sportback e-tron": ["A6 SB E-tron"],
    "A7": ["A7 50", "A7 55"], "e-tron": ["E-tron"], "e-tron S": ["E-tron S"],
    "Q3": ["Q3 E-tron"], "Q4 e-tron": ["Q4 E-tron", "Q4 40 E-tron", "Q4 50 E-tron", "Q4 35 E-tron", "Q4 45 E-tron", "Q4 55 E-tron"],
    "Q4 Sportback e-tron": ["Q4 Sportback"], "Q5": ["Q5 50", "Q5 55"], "Q5 Sportback": ["Q5 SB"],
    "Q6 e-tron": ["Q6 E-tron", "Q6 SUV E-tron"], "Q6 Sportback e-tron": ["Q6 SB E-tron"], "Q7": ["Q7 55", "Q7 60", "Q7 E-tron"],
    "Q8": ["Q8 55", "Q8 60"], "Q8 e-tron": ["Q8 E-tron", "Q8 50 E-tron"], "Q8 Sportback e-tron": ["Q8 Sportback"], "R8": ["Audir8"],
    "RS 3 Limousine": ["RS3 Limousine"], "RS 3 Sportback": ["RS3 Sportback"], "RS 4 Avant": ["RS4 Avant"], "RS 5 Coupe": ["RS5 Coupe"],
    "RS 5 Sportback": ["RS5 Sportback"], "RS 6 Avant": ["RS6 Avant"], "RS 7 Sportback": ["RS7 Sportback"], "RS e-tron GT": ["RS E-tron"],
    "S4": ["Audis4"], "S5": ["Audis5"], "S6 Avant e-tron": ["S6 AV E-tron"], "SQ6 Sportback e-tron": ["SQ6 SB E-tron"], "SQ6 e-tron": ["SQ6 SUV E-tron"],
    "SQ8 e-tron": ["SQ8 E-tron"], "SQ8 Sportback e-tron": ["SQ8 Sportback E-tron"], "TT Coupe": ["TT Coup"],
  },
  "Bentley": { "Flying Spur": ["Flyingspurv8"] },
  "BMW": {
    "i3": ["I3"], "i3s": ["I3S"], "i4": ["I4"], "i5": ["I5"], "i7": ["I7"], "i8": ["I8"], "iX": ["IX"], "iX1": ["IX1"], "iX2": ["IX2"], "iX3": ["IX3", "IX3 G08 HA0"],
    "M135i": ["M135I", "M135"], "M140i": ["M140I"], "M235i": ["M235I", "M2 35"], "M240i": ["M240I"], "M340d": ["M340D"], "M340i": ["M340I"], "M440d": ["M440D"], "M440i": ["M440I"],
    "M550d": ["M 550D", "M550DXDRIVE"], "M550i": ["M550I"], "M760e": ["M760E"], "M760Li": ["M760LI"], "M850i": ["M850I"],
    "Série 1": ["Serie 1"], "Série 2": ["Serie 2"], "Série 3": ["Serie 3"], "Série 4": ["Serie 4"], "Série 5": ["Serie 5"], "Série 6": ["Serie 6"], "Série 7": ["Serie 7"], "Série 8": ["Serie 8"],
    "X1": ["X1SDRIVE18D", "X1SDRIVE18I", "X1SDRIVE20D", "X1SDRIVE20I", "X1XDRIVE18D", "X1XDRIVE20D", "X1XDRIVE20I", "X1XDRIVE25D"],
    "X3": ["X3 20", "X3 20D", "X3 40D", "X3XDRIVE20D", "X3XDRIVE30D"], "X5": ["X5XDRIVE30D", "X5XDRIVE40D"], "XM": ["XM 50E", "XM Label"],
    "Z4": ["Serie Z", "Zreihe"], "MINI > Cooper": ["Cooper"], "MINI > One": ["ONE"],
  },
  "BYD": { "Han": ["HAN"], "Atto 3": ["Atto"], "Sealion 7": ["Sealion"] },
  "Chevrolet": { "Spark": ["M300"], "Aveo": ["T300"] },
  "Chrysler": {
    "Jeep > Cherokee": ["Cherokee", "Jeep Cherokee"], "Jeep > Compass": ["Compass"], "Jeep > Patriot": ["Patriot"], "Jeep > Renegade": ["Renegade"],
    "Jeep > Wrangler": ["Wrangler", "Jeep Wrangler"], "Lancia > Ypsilon": ["Ypsilon", "Lancia Ypsilon"],
  },
  "Citroen": {
    "Peugeot > 208": ["208"], "Peugeot > 308": ["308"], "Berlingo": ["Nuevo Berlingo Talla"], "C1": ["C1 1.0I"],
    "C3": ["Nuevo C3", "Nuevo Citroen C3", "C3 12", "C3 1.4I", "C3 Origin", "C3 PT68 Flash", "C3 PT82 Flash", "C3 PT82 Seduc"],
    "C4": ["Nuevo -C4", "C4 1.6"], "C4 X": ["Nuevo C4X"], "C4 SpaceTourer": ["C4 Spacetourer"], "SpaceTourer": ["Spacetourer"], "Grand C4 Picasso": ["Grand"],
    "C5 Aircross": ["SUV Citro N C5 Aircross"], "C-Crosser": ["C-crosser"], "C-Elysée": ["C-elysee", "C-elysae", "C-elyssee", "C-elys", "C-elys+e"], "C-Zero": ["C-zero"],
    "DS > 3 Crossback": ["DS3 Crossback"], "DS > 7": ["DS 7 Crossback"], "ë-Berlingo": ["E-berlingo"], "ë-C3": ["E-C3"], "ë-C4": ["E-C4"],
  },
  "Cupra": { "Leon Sportstourer": ["Leon SP"] },
  "Dacia": { "Logan MCV": ["Nuova Logan MCV"], "Sandero": ["Nuova Sandero"] },
  "Daihatsu": { "Cuore": ["Cuorecharademira"] },
  "Dodge": { "Challenger R/T": ["Challenger R"] },
  "DR": { "3.0": ["DR3.0"], "4.0": ["40"], "EVO 3": ["EVO3"] },
  "DS": { "4": ["DS4", "4 E-tense", "N 4"], "7": ["7 Crossback", "DS7", "7 E-tense"] },
  "Ferrari": { "F12": ["F 12"], "GTC4Lusso": ["GTC4LUSSO"] },
  "Fiat": { "500": ["500 12", "500 Colour Therapy", "500 I", "500 S"], "Doblo": ["Doblas"], "e-Doblo": ["E-doblo"], "Abarth > 500": ["500 Abarth", "500 500 Abarth"] },
  "Ford": {
    "B-MAX": ["B-max", "B-max Trend"], "C-MAX": ["C-max"], "S-MAX": ["S-max"], "Grand C-MAX": ["Grandc-max"], "EcoSport": ["Ecosport"],
    "Focus": ["Focus St-line", "Focus Titanium", "Focus TR", "Focus Trend"], "Focus ST": ["Focus St-"], "Galaxy": ["Galaxy Titanium"],
    "Grand Tourneo Connect": ["GR Tourneo Connect TIT", "Gr.tourneo Conn"], "Ka": ["Ka Titanium", "Ka Trend"], "Kuga": ["Kuga St-line", "Kuga Titanium"],
    "Puma": ["Puma St- Line", "Puma Titanium"], "Transit": ["Transit-euroline", "Variobus"],
  },
  "Genesis": { "GV70": ["GV70 Genesis GV70"] },
  "Honda": { "Civic": ["Civic5DR"], "CR-V": ["Cr-v", "CRV2"], "CR-Z": ["Cr-z"], "e": ["E"], "e:Ny1": ["E NY1"], "HR-V": ["Hr-v"], "ZR-V": ["Zr-v"] },
  "Hyundai": {
    "Bayon": ["I20-BAYON"], "Elantra": ["Lantra"], "Genesis Coupe": ["Genesiscoupe"], "Grand Santa Fe": ["Grand Santa FE"], "Genesis > GV70": ["GV70 Genesis GV70"],
    "H-1": ["H-1 Starex", "H-1STAREXGRAND Starex"], "i10": ["I10"], "i20": ["I20", "I20 I20", "I20 20"], "i20 N": ["I20 N"], "i30": ["I 30", "I30 I30N", "I30I30CW"],
    "i30 CW": ["I 30CW"], "i30 N": ["I30N"], "i40": ["I40"], "Ioniq 5": ["Ioniq5"], "Ioniq 6": ["Ioniq6"], "ix20": ["IX20"], "ix35": ["IX35", "Tucsonix35", "Tucsonix35LM"],
    "ix55": ["IX 55", "Veracruzix55"], "Kauai (Kona)": ["Kauai", "Kona", "Konakauai"], "Santa Fe": ["Santafe", "Santa"],
  },
  "Infiniti": { "FX": ["FX30D"], "Q30": ["Q30S"], "Nissan > X-Trail": ["Nissan X-trail"] },
  "Jaecoo": { "7": ["Jaecoo7"] },
  "Jaguar": {
    "E-Pace": ["E-pace", "E-pace R-dynamic HSE", "E-pace R-dynamic S", "E-pace S"], "F-Pace": ["F-pace"], "F-Type": ["F-type"], "I-Pace": ["I-pace"],
    "XE": ["XE R-sport", "XE R-sport D"], "XF": ["XF 2", "XF 2.2L I4D Diesel", "XF 2.2L ID4 Diesel", "XF 3.0L V6 Diesel", "XF R-sport D"],
  },
  "Jeep": { "Grand Cherokee": ["Grand"], "Wrangler": ["Wrangler JK", "Wranglerunlimited"] },
  "Kia": {
    "Carens": ["Carensun"], "Ceed": ["Edceed", "ED"], "Ceed SW": ["Ceedsw"], "e-Niro": ["E-niro"], "Picanto": ["NEW Picanto", "Picantomorning", "Picantosa"], "ProCeed": ["Proceed"],
    "Rio": ["RIO", "NEW RIO"], "Stonic": ["RIO Stonic"], "Sportage": ["NEW Sportage", "SL", "Sportageslsls"], "XCeed": ["Xceed"],
  },
  "Lada": { "4X4": ["Lada4X4NIVA"], "Kalina": ["2192", "2194"] },
  "Land Rover": {
    "Discovery": ["Discovery4", "Discovery HSE"], "Discovery Sport": ["Disco-y Sport", "Discovery Sport HSE TD4"], "Freelander": ["Freelander2"],
    "Range Rover Evoque": ["Evoque", "Range Rover Evoque SE", "R Rover Evoque HSE DYN TD4 A", "R Rover Evoque Landmark TD4 A", "R Rover Evoque SE"],
    "Range Rover Sport": ["R Rover Sport HSE", "Rrover Sport A-bio DYN SDV6 A"],
    "Range Rover Velar": ["R Rover Velar R-dyn HSE D180 A", "R Rover Velar R-dyn S D180 A", "R Rover Velar R-dyn SE D180 A"],
  },
  "Maserati": { "GranCabrio": ["Grancabrio"], "GranTurismo": ["Granturismo Sport"], "Quattroporte": ["Quattroporte Diesel", "Quattroporte S Q4"] },
  "Mazda": { "6e": ["6E"], "CX-30": ["CX-30 SKYACTIV-G122"] },
  "Mercedes-Benz": { "Classe M": ["ML"], "eCitan": ["Ecitan Tourer"], "eVito": ["Evito Tourer"], "Marco Polo": ["Marco"], "SLS": ["Slsamg"] },
  "MG": { "EHS": ["RX6"], "MG5": ["MG5 SW EV"], "ZS": ["ZS Excite", "ZS Roewe ZS"] },
  "MINI": {
    "Aceman": ["Aceman E", "Aceman SE"],
    "Clubman": ["Clubman Cooper", "Clubman Cooper S", "Clubman Cooper SD", "Clubman ONE", "Clubman John Cooper Works", "Cooper Clubman", "ONE Clubman"],
    "Countryman": ["Countryman Cooper", "Countryman Cooper D", "Countryman Cooper S", "Countryman Cooper SD", "Countryman Cooper SE", "Countryman ONE", "Cooper Countryman",
      "Cooper Countryman S", "Cooper D Countryman", "Cooper S Countryman", "Cooper SD Countryman", "ONE Countryman", "JCW Countryman ALL4", "Cooper S E ALL4"],
    "Cooper SE": ["Cooper S E"], "Cooper Cabrio": ["Coopercabrio"], "Cooper S Cabrio": ["Cooperscabrio"], "John Cooper Works": ["Johncooperworks", "John", "JCW", "JCW E"],
    "One": ["ONE", "ONE D", "ONE First", "ONE F55 B38", "ONE F56 B38"], "One Cabrio": ["ONE Cabrio"], "BMW > X1": ["X1"],
  },
  "Mitsubishi": {
    "ASX": ["ASX 1", "ASX 2", "ASX 16 Mivec", "ASX 130T Mhev Kaiteki", "ASX 130T Mhev Motion", "ASX 160 MPI Motion", "ASX GA1WXNHXL6", "ASX GA1WXNSHL6", "ASX GA6WXJHXZL6"],
    "Eclipse Cross": ["Eclipse"], "i-MiEV": ["I-miev"], "Outlander": ["Outlaer"], "Space Star": ["Space"],
  },
  "Nissan": {
    "e-NV200": ["E-NV200"], "GT-R": ["Gt-r"], "Juke": ["Juke Acenta", "Juke N-connecta", "Juke N-connecta Dig-t", "Juke Tekna", "Juke Tekna Dig-t"], "Micra": ["Micra Acenta", "Micra Tekna"],
    "Qashqai": ["Qashqai Acenta", "Qashqai Acenta Premium", "Qashqai N-connecta", "Qashqai N-connecta Dig-t", "Qashqai N-tec", "Qashqai N-tec Dig-t", "Qashqai Tekna", "Qashqai Tekna Dig-t"],
    "Qashqai+2": ["QASHQAI+2"], "X-Trail": ["X-trail", "X-trail Tekna Dig-t"],
  },
  "Omoda": { "5": ["Omoda5"] },
  "Opel": {
    "Astra": ["Nuevo Astra"], "Astra Sports Tourer": ["Astrasportstourer"], "Combo": ["Nuevo Combo", "Combo-c"], "Combo Life": ["Combolife", "Combo Life L1"], "Corsa": ["Corsa GS"],
    "Crossland": ["Crosslandx"], "Grandland": ["Grandland GS", "Grandlandx"], "Insignia": ["Insignia Limousine", "Insigniagrandsport"],
    "Insignia Sports Tourer": ["Insignia Sports", "Insigniasportstourersw"], "Karl": ["Karlrocks"], "Mokka": ["Mokka GS", "Mokkax"], "Vivaro": ["Vivaro-b"], "Zafira Tourer": ["Zafiratourer", "Afira Tourer"],
  },
  "Peugeot": {
    "207": ["207 OE3"], "207 SW": ["207SW"], "208": ["N208", "208 12", "208 Like"], "308 SW": ["308 S.w"], "308 CC": ["308CC"], "508": ["N 508"], "508 SW": ["508SW"],
    "2008": ["N 2008"], "3008": ["N 3008"], "5008": ["N5008"], "e-208": ["E-208"], "e-2008": ["E-2008"], "e-3008": ["E-3008"], "e-Rifter": ["E-rifter"], "iOn": ["ION"],
    "Partner": ["Part", "Partnerod.ranch"], "Opel > Zafira Life": ["Zafira Life"],
  },
  "Porsche": {
    "911 Carrera": ["911CARRERA4S", "911CARRERAGTS", "911CARRERAS"], "Boxster": ["Boxsters"], "Cayenne": ["Cayenne S", "Cayennediesel", "Cayenneturbo"], "Macan": ["Macan S"],
    "Panamera": ["Panamera S", "Panamera4S", "Panameradiesel"],
  },
  "Renault": {
    "Clio": ["NEW Clio", "Nuova Clio"], "Espace": ["Nuovo Espace"], "Grand Scénic": ["Grand"], "Kangoo": ["NEW Kangoo"], "Laguna": ["NEW Laguna"], "Mégane": ["Megane", "Megane III", "Nuova Megane Berlina"],
    "Mégane Sport Tourer": ["Nuova Megane Sporter"], "Scénic": ["Scenic", "Scenic III", "Meganescenic", "X-mod"], "Thalia": ["Symbol"], "Trafic": ["Traffic"], "Twingo": ["NEW Twingo"], "Dacia > Duster": ["Duster"],
  },
  "SEAT": {
    "Alhambra": ["Alhambra SE"], "Altea XL": ["Alteaxl"], "Ateca": ["Ateca SE", "Ateca Xcellence"], "Exeo ST": ["Exeost"], "Ibiza": ["Ibia", "Ibiza FR", "Ibiza SE"], "Ibiza ST": ["Ibizast"],
    "Leon": ["Leon FR", "Leon FR Technology"], "Leon Sportstourer": ["Leon SP"], "Mii": ["MII"],
    "Cupra > Born": ["Born"], "Cupra > Formentor": ["Formentor"], "Cupra > Leon": ["Cupra Leon"],
  },
  "Skoda": { "Rapid": ["Rapide"] },
  "Smart": {
    "#1": ["1"], "#3": ["3"], "#5": ["5"], "Fortwo": ["Electric"], "Fortwo Cabrio": ["Fortwocabriobrabus", "Fortwocabriocdi", "Fortwocabriomhd"],
    "Fortwo Coupe": ["Fortwocoupebrabus", "Fortwocoupecdi", "Fortwocoupemhd"],
  },
  "SsangYong": { "Korando": ["KG Mobility Korando"], "Rexton": ["KG Mobility Rexton"], "Tivoli": ["KG Mobility Tivoli"], "Torres": ["KG Mobility Torres"] },
  "Subaru": { "BRZ": ["Z"] },
  "Suzuki": {
    "Grand Vitara": ["Grandvitara", "Grand"], "S-Cross": ["S-cross", "SX4 S-cross", "SX4SUZUKI SX4S-CROSS"], "Splash": ["EX - Splash"], "Swift": ["NZ - Swift"], "Swift Sport": ["Swiftsport"],
    "SX4": ["SX4 Suzuki SX4", "SX4 1.6", "SX4 1", "SX4 2", "SX4SUUKI SX4"],
  },
  "Toyota": {
    "bZ4X": ["BZ4X"], "C-HR": ["C-hr"], "GT86": ["86"], "iQ": ["IQ"], "Land Cruiser": ["Landcruiser", "Land", "Toyotalandcruiser150", "Toyotalandcruiserv8"], "Prius+": ["Priusplus"],
    "Verso-S": ["Verso-s"], "Yaris": ["Yarishybrid"], "Daihatsu > Charade": ["Daihatsucharade"], "Lexus > CT200H": ["CT200H", "Lexus CT200H"], "Lexus > IS300H": ["IS300H"],
    "Lexus > NX300H": ["Lexus NX300H"], "Lexus > RX450H": ["Lexus RX450H"],
  },
  "Volkswagen": { "Eos": ["EOS"], "Fox": ["FOX"], "ID.4": ["ID4 Pure"], "ID. Buzz": ["Id. Buzz"], "T-Cross": ["T-cross"], "T-Roc": ["T-roc"], "up!": ["Up", "Upue"] },
  "Volvo": {
    "S60": ["S60 T8 Twin Engine"], "S90": ["S90 T8 Twin Engine"], "V60": ["V60 Plug IN", "V60 T6 Twin Engine", "V60 T8 Twin Engine", "V60 Twin Engine"], "V90": ["V90 T8 Twin Engine"],
    "XC40": ["XC40 Inscription", "XC40 Inscription T3", "XC40 Momentum", "XC40 R-design", "XC40 R-design T3"], "XC60": ["XC60 Momentum", "XC60 R-design", "XC60 T8"],
  },
};

// Nomes que não dizem qual é o carro (ou servem para vários): são retirados
const RETIRAR = {
  "Audi": ["RS"],
  "BMW": ["Activehybrid", "Serie I", "Serie X", "Serija", "Xdrive20D", "Xreihe"],
  "Chrysler": ["Fiat", "Grand"],
  "Citroen": ["Nuevo", "SUV"],
  "DS": ["Nuevo"],
  "Fiat": ["Abarth", "F1AT"],
  "Ford": ["Grand", "Tourneo"],
  "Honda": ["JA"],
  "Jaguar": ["Discovery"],
  "Kia": ["Jbrio"],
  "Land Rover": ["Range"],
  "Mercedes-Benz": ["220", "AMG", "Mercedes-amg", "Electric Drive"],
  "MINI": ["JCW ALL4", "Cooper D ALL4", "Cooper S ALL4", "Cooper SD ALL4"],
  "Peugeot": ["3008-5008", "Nuevo", "RC"],
  "Renault": ["OE"],
  "SEAT": ["Cupra"],
  "Smart": ["EQ"],
  "Tesla": ["Model"],
  "Toyota": ["NA"],
};

// Linhas que estão no modelo errado. Correm depois de JUNTAR, com os nomes certos.
// "para" vazio retira a linha.
const eletrico = v => v[0] === "electric";
const combustao = v => v[0] !== "electric";
const SEPARAR = [
  { marca: "Audi", modelo: "Q8", se: eletrico, para: "Q8 e-tron" },
  { marca: "Audi", modelo: "A6 Avant", se: eletrico, para: "A6 Avant e-tron" },
  { marca: "Citroen", modelo: "DS3", se: eletrico, para: "DS > 3 Crossback" },
  { marca: "Fiat", modelo: "e-Doblo", se: combustao, para: "Doblo" },
  { marca: "Ford", modelo: "Mustang", se: eletrico, para: "Mustang Mach-E" },
  { marca: "Ford", modelo: "Focus ST", se: v => v[2] < 135, para: "Focus" },
  { marca: "Ford", modelo: "Fiesta ST", se: v => v[2] < 130, para: "Fiesta" },
  { marca: "Hyundai", modelo: "ix35", se: (v, ano) => ano > 2015, para: "Tucson" },
  // O Ioniq elétrico original tem 88 ou 100 kW; os outros são Ioniq 5 ou 6 sem o número
  { marca: "Hyundai", modelo: "Ioniq", se: v => eletrico(v) && ![25, 88, 100].includes(v[2]), para: "" },
  { marca: "Mercedes-Benz", modelo: "EQV", se: combustao, para: "Classe V" },
  { marca: "MG", modelo: "ZS", se: eletrico, para: "ZS EV" },
  { marca: "MINI", modelo: "Cooper SE", se: combustao, para: "Countryman" },
  { marca: "Opel", modelo: "Corsa-e", se: combustao, para: "Corsa" },
  // Antes de 2016 há Grand Espace e depois de 2022 Grand Kangoo com o mesmo nome
  { marca: "Renault", modelo: "Grand Scénic", se: (v, ano) => ano < 2016 || ano > 2022, para: "" },
];

// Elétricos: potências baixas que existem mesmo (as outras com menos de 60% da potência de uma versão
// igual são a potência contínua do mesmo carro, registada em vez da máxima)
const POTENCIAS_CERTAS = {
  "Audi Q4 e-tron": [125], "BYD Sealion 7": [230], "Ford Explorer": [125], "Kia EV6": [125], "Mercedes-Benz EQC": [300],
  "Polestar 2": [170, 200], "Porsche Taycan": [300, 320, 380], "Skoda Elroq": [125], "Skoda Enyaq": [125, 132],
  "Tesla Model 3": [175, 190, 208, 211, 219, 235, 239], "Tesla Model S": [218, 239, 252, 314, 357], "Tesla Model X": [218, 239, 252, 314, 357], "Tesla Model Y": [190, 220, 235, 255],
  "Volkswagen ID.4": [125, 128], "Volkswagen ID.5": [125, 128], "Volkswagen ID. Buzz": [125],
  "Volvo C40": [170], "Volvo XC40": [170], "Volvo EC40": [175], "Volvo EX40": [175], "Volvo EX90": [200], "XPeng G6": [190, 210], "XPeng G9": [230],
};

// Híbridos sem ficha (hev), que nos dados aparecem como gasolina ou como plug-in.
// Marca → modelo → motores "cc/kW", ou true para todos. Um plug-in gasta menos de 3,4 L no teste e fica como está.
// Na dúvida (motor também vendido sem ser híbrido), não entra aqui e fica "Gasolina".
const HIBRIDOS = {
  "Dacia": { "Bigster": ["1800/80"], "Duster": ["1600/69"], "Jogger": ["1600/69"] },
  "Ford": { "Galaxy": ["2500/110"], "Kuga": ["2500/111", "2500/112"], "Mondeo": ["2000/103"], "S-MAX": ["2500/110"] },
  "Honda": {
    "Civic": ["1300/70", "2000/105"], "CR-V": ["2000/107"], "CR-Z": true, "HR-V": ["1500/79", "1500/96"], "Insight": true,
    "Jazz": ["1300/65", "1500/72", "1500/79", "1500/80", "1500/90"], "ZR-V": true,
  },
  "Hyundai": { "Ioniq": ["1600/77"], "Kauai (Kona)": ["1600/68", "1600/69", "1600/75", "1600/77"] },
  "Kia": { "Niro": ["1600/68", "1600/69", "1600/75", "1600/77"] },
  "Mazda": { "Mazda2": ["1500/68"] },
  "MG": { "HS": ["1500/105"], "MG3": ["1500/75"], "ZS": ["1500/75"] },
  "Mitsubishi": { "ASX": ["1600/69", "1800/80"], "Colt": ["1600/69"] },
  "Nissan": { "Juke": ["1600/69"], "Qashqai": ["1500/116"], "X-Trail": ["1500/116"] },
  "Porsche": { "Cayenne": ["3000/245"], "Panamera": ["3000/245"] },
  "Renault": {
    "Arkana": ["1600/69"], "Austral": ["1200/96"], "Captur": ["1600/69", "1800/80"], "Clio": ["1600/67", "1600/69"], "Espace": ["1200/96"],
    "Rafale": ["1200/96"], "Symbioz": ["1600/69", "1800/80"],
  },
  "Suzuki": { "S-Cross": ["1500/75"], "SX4": ["1500/75"], "Swace": true, "Vitara": ["1500/75"] },
  "Toyota": {
    "Auris": ["1800/73", "1800/110"], "Aygo": ["1500/68"], "C-HR": ["1800/72", "1800/108", "2000/112"], "Camry": ["2500/131", "2500/137"],
    "Corolla": ["1800/72", "2000/98", "2000/112"], "Highlander": ["2500/140"], "Prius": true, "Prius+": true, "RAV4": ["2500/114", "2500/131", "2500/171"],
    "Yaris": ["1500/54", "1500/55", "1500/68"],
  },
};
// Motores que antes de certo ano não eram híbridos
const HIBRIDO_DESDE = { "Nissan Juke": 2022, "Renault Captur": 2020, "Renault Clio": 2020, "Suzuki Vitara": 2022, "Suzuki SX4": 2022, "Honda HR-V": 2022 };

function eHibrido({ marca, modelo, ano, v }) {
  const [combustivel, cc, kw, consumo] = v;
  if ((combustivel !== "gasoline" && combustivel !== "hybrid") || consumo < 3.3) return false;
  if (combustivel === "hybrid" && consumo < 3.4) return false;
  if (marca === "Porsche" && consumo < 6) return false; // os E-Hybrid são plug-in
  if (marca === "Lexus") return modelo === "LBX" || /\dhL?$/.test(modelo);
  if (Number(ano) < (HIBRIDO_DESDE[marca + " " + modelo] || 0)) return false;
  const motores = (HIBRIDOS[marca] || {})[modelo];
  return motores === true || (motores || []).includes(cc + "/" + kw);
}

// Linhas a retirar porque o valor está errado. A lista foi vista caso a caso:
// o consumo não bate com os outros anos da mesma versão, ou o tipo de motor não existe nesse modelo.
// Cada texto é "Marca Modelo ano combustível cc kW"; com * vale para todos os anos.
// Se houver duas linhas iguais, junta-se o consumo da errada no fim.
const ERRADAS = [
  "Alfa Romeo Giulia 2018 gasoline 2000 147", "Audi A5 Avant 2023 diesel 2000 150", "Audi e-tron 2025 electric 0 370", "Audi A7 2016 gasoline 3000 250",
  "BMW XM * gasoline 4400 360", "BMW XM * gasoline 4400 430", "BMW X7 2016 diesel 3000 195",
  "Bentley Bentayga 2021 gasoline 3000 250", "Citroen Jumper 2019 diesel 2000 120", "Ferrari SF90 Stradale * gasoline 4000 574", "Ford Bronco Badlands 2024 gasoline 2700 246",
  "Ford Explorer * gasoline 3000 267", "Ford Explorer 2019 hybrid 3000 267", "Ford Explorer 2021 hybrid 3000 267", "Ford Kuga 2020 gasoline 2500 112",
  "Hyundai Kauai (Kona) 2023 electric 0 150 10.7", "Jeep Grand Cherokee 2023 gasoline 2000 200", "Leapmotor T03 2023 electric 0 80", "Lexus GS 300h 2014 hybrid 2500 154",
  "Lexus IS 300h 2016 gasoline 2500 48", "Lexus NX 450h * gasoline 2500 136", "Lexus RX 450h * gasoline 2500 136", "Mercedes-Benz Sprinter 2019 diesel 3000 140",
  "MG HS 2024 gasoline 1500 125", "Nissan GT-R 2018 gasoline 3800 404", "Opel Crossland 2017 gasoline 1200 81 9", "Porsche Panamera 2021 gasoline 2900 324",
  "Renault Kangoo 2018 gasoline 1200 84", "Suzuki S-Cross 2023 gasoline 1500 24", "Toyota C-HR 2016 gasoline 1800 37",
  "Volvo S90 2023 gasoline 2000 228", "Volvo S90 2024 gasoline 2000 228", "Volvo XC90 2016 gasoline 2000 235",
  // Não são plug-in
  "Citroen C1 2015 hybrid 1000 51", "Citroen DS3 Cabrio 2015 hybrid 1200 60", "Citroen Jumper 2015 hybrid 2200 81", "Suzuki Ignis 2017 hybrid 1200 66",
  "Citroen DS5 * hybrid 2000 120", "DS 5 * hybrid 2000 120", "DS 3 2015 hybrid 1600 73",
];
// Um plug-in com 5 L ou mais no teste é quase sempre um híbrido ligeiro mal registado: a linha é retirada,
// menos nestas marcas e motores, em que o valor é mesmo esse.
const PLUGIN_GASTADOR = ({ marca, v }) => marca === "Ferrari" || (marca === "Mercedes-Benz" && (v[2] === 350 || v[2] === 450)) ||
  (marca === "Porsche" && v[1] === 4000);

// "CT200H" → "CT 200h"
const nomeLexus = nome => nome.replace(/^([A-Z]{2})(\d{3})([A-Z]*)$/, (_, serie, numero, fim) =>
  serie + " " + numero + (fim === "HL" ? "hL" : fim.toLowerCase()));

module.exports = { MARCAS, JUNTAR, RETIRAR, SEPARAR, POTENCIAS_CERTAS, ERRADAS, PLUGIN_GASTADOR, eHibrido, nomeLexus };
