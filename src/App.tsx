import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Home, Compass, Users, User, Heart, Clock, Flame, Star, Leaf, Search,
  ShoppingCart, Check, X, Sparkles, TrendingUp, Plus, ArrowRight, ArrowLeft,
  ChevronRight, ChevronLeft, Settings, Lock, Euro, ThumbsUp, ThumbsDown,
  Shuffle, Bookmark, Share2, Minus, ChefHat, MapPin, Calendar, Info
} from "lucide-react";

/* =========================================================================
   THEME — design tokens (colors, spacing, radius, shadow, typography)
   Kept flat & serializable so it can be lifted into a React Native theme.ts
   ========================================================================= */
const theme = {
  color: {
    bg: "#FBF6EE",
    bgAlt: "#F4EEE2",
    surface: "#FFFFFF",
    surfaceAlt: "#F1EAE0",
    border: "#E7DECF",
    borderSoft: "#EFE8DB",
    primary: "#C1785A",       // desaturated terracotta
    primaryDark: "#A15F45",
    primarySoft: "#EFDCD1",
    secondary: "#8C9A7C",     // desaturated sage
    secondaryDark: "#6C7A5E",
    secondarySoft: "#E3E8DA",
    ink: "#2A2420",           // warm near-black
    inkSoft: "#655C51",
    inkFaint: "#9C9082",
    gold: "#B9932E",
    white: "#FFFFFF",
  },
  radius: { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 },
  space: (n) => n * 4,
  shadow: {
    card: "0 1px 2px rgba(42,36,32,0.04), 0 8px 24px rgba(42,36,32,0.06)",
    pop: "0 12px 32px rgba(42,36,32,0.14)",
  },
  font: {
    display: "'Fraunces', Georgia, 'Times New Roman', serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
};

const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    @keyframes fadeUp { from { opacity:0; transform: translateY(8px);} to {opacity:1; transform:translateY(0);} }
    @keyframes popIn { from { opacity:0; transform: scale(0.96);} to {opacity:1; transform:scale(1);} }
    .fade-up { animation: fadeUp .35s ease both; }
    .pop-in { animation: popIn .25s ease both; }
    button { font-family: inherit; }
  `}</style>
);

/* =========================================================================
   MOCK DATA
   ========================================================================= */
const DISHES = [
  { id: "orecchiette-rape", name: "Orecchiette con cime di rapa", cuisine: "Pugliese", region: "Puglia", time: 25, difficulty: "Facile", cost: 2.8, kcal: 620, score: 8.7, seasonal: true, season: "Autunno", tags: ["Vegetariano", "Di stagione", "Comfort food"], popularity: 91, trend: 23, friends: 4,
    ingredients: ["320g orecchiette", "400g cime di rapa", "3 filetti di acciuga", "2 spicchi d'aglio", "peperoncino q.b.", "olio EVO", "pecorino grattugiato"],
    steps: ["Pulisci le cime di rapa e sbollentale in acqua salata insieme alla pasta.", "In una padella soffriggi aglio, acciughe e peperoncino nell'olio EVO.", "Scola pasta e cime di rapa, saltale in padella con il soffritto.", "Impiatta con una spolverata di pecorino."],
    substitutions: ["Broccoli al posto delle cime di rapa", "Pangrattato tostato per una versione senza acciughe"],
    nutrients: { proteine: "18g", carboidrati: "78g", grassi: "22g", fibre: "9g" },
    why: "Le cime di rapa sono di stagione nella tua zona e questa settimana hai mangiato poche verdure." },

  { id: "pollo-curry", name: "Pollo al curry con riso", cuisine: "Fusion", region: "—", time: 35, difficulty: "Facile", cost: 3.4, kcal: 590, score: 8.2, seasonal: false, season: null, tags: ["Comfort food", "Piace alla famiglia"], popularity: 84, trend: 12, friends: 2,
    ingredients: ["500g petto di pollo", "1 cipolla", "400ml latte di cocco", "2 cucchiai di curry in polvere", "riso basmati", "olio di semi"],
    steps: ["Rosola il pollo a cubetti con la cipolla tritata.", "Aggiungi il curry in polvere e tosta per un minuto.", "Versa il latte di cocco e lascia sobbollire 15 minuti.", "Servi con riso basmati al vapore."],
    substitutions: ["Ceci al posto del pollo per una versione vegetariana", "Latte di soia se non hai il latte di cocco"],
    nutrients: { proteine: "34g", carboidrati: "52g", grassi: "24g", fibre: "3g" },
    why: "Piace a 3 membri della tua famiglia ed è pronto in poco più di mezz'ora." },

  { id: "pasta-ceci", name: "Pasta e ceci", cuisine: "Italiana", region: "Centro Italia", time: 30, difficulty: "Facile", cost: 1.6, kcal: 480, score: 8.4, seasonal: false, season: null, tags: ["Economico", "Equilibrato", "Vegetariano"], popularity: 88, trend: 8, friends: 1,
    ingredients: ["280g pasta corta", "480g ceci lessati", "1 spicchio d'aglio", "rosmarino", "concentrato di pomodoro", "olio EVO"],
    steps: ["Soffriggi aglio e rosmarino nell'olio.", "Aggiungi i ceci e un po' di concentrato di pomodoro, copri con acqua.", "Cuoci la pasta direttamente nel brodo di ceci.", "Manteca con olio a crudo e servi."],
    substitutions: ["Farro al posto della pasta", "Cannellini al posto dei ceci"],
    nutrients: { proteine: "17g", carboidrati: "72g", grassi: "12g", fibre: "11g" },
    why: "Economica, equilibrata e pronta in 30 minuti." },

  { id: "carbonara", name: "Carbonara", cuisine: "Romana", region: "Lazio", time: 20, difficulty: "Media", cost: 3.1, kcal: 650, score: 7.5, seasonal: false, season: null, tags: ["Comfort food", "Molto scelto"], popularity: 97, trend: 31, friends: 6,
    ingredients: ["320g rigatoni o spaghetti", "150g guanciale", "4 tuorli", "50g pecorino romano", "pepe nero"],
    steps: ["Rosola il guanciale a fuoco basso finché è croccante.", "Sbatti i tuorli con pecorino e pepe.", "Scola la pasta al dente e mantecala con il guanciale.", "Fuori dal fuoco, aggiungi la crema di uova e pecorino."],
    substitutions: ["Pancetta al posto del guanciale"],
    nutrients: { proteine: "26g", carboidrati: "68g", grassi: "30g", fibre: "3g" },
    why: "Il piatto più scelto dai tuoi amici questa settimana." },

  { id: "pollo-forno", name: "Pollo al forno con patate", cuisine: "Italiana", region: "—", time: 55, difficulty: "Facile", cost: 3.0, kcal: 610, score: 7.9, seasonal: false, season: null, tags: ["Comfort food", "Per la famiglia"], popularity: 79, trend: 5, friends: 3,
    ingredients: ["8 cosce di pollo", "800g patate", "rosmarino", "aglio", "olio EVO", "sale e pepe"],
    steps: ["Taglia le patate a spicchi e condisci con olio e rosmarino.", "Disponi pollo e patate in teglia.", "Inforna a 200°C per 45 minuti.", "Gira a metà cottura per dorare uniformemente."],
    substitutions: ["Zucca al posto delle patate in autunno"],
    nutrients: { proteine: "38g", carboidrati: "40g", grassi: "26g", fibre: "5g" },
    why: "Un classico che piace a tutta la famiglia e richiede poca attenzione in cucina." },

  { id: "risotto-funghi", name: "Risotto ai funghi", cuisine: "Italiana", region: "Nord Italia", time: 40, difficulty: "Media", cost: 3.6, kcal: 540, score: 8.1, seasonal: true, season: "Autunno", tags: ["Di stagione", "Vegetariano"], popularity: 82, trend: 17, friends: 2,
    ingredients: ["320g riso carnaroli", "400g funghi misti", "brodo vegetale", "1 scalogno", "burro", "parmigiano"],
    steps: ["Trifola i funghi con scalogno e olio.", "Tosta il riso e sfuma con vino bianco.", "Aggiungi brodo caldo un mestolo alla volta.", "Manteca con burro e parmigiano fuori dal fuoco."],
    substitutions: ["Funghi champignon se non trovi funghi misti"],
    nutrients: { proteine: "14g", carboidrati: "78g", grassi: "16g", fibre: "4g" },
    why: "I funghi sono al culmine della stagione: un piatto caldo e avvolgente." },

  { id: "parmigiana", name: "Parmigiana di melanzane", cuisine: "Meridionale", region: "Campania", time: 60, difficulty: "Media", cost: 2.9, kcal: 480, score: 7.8, seasonal: true, season: "Estate", tags: ["Vegetariano", "Comfort food"], popularity: 76, trend: 9, friends: 1,
    ingredients: ["3 melanzane", "passata di pomodoro", "mozzarella", "parmigiano", "basilico", "olio EVO"],
    steps: ["Griglia o frittura le melanzane a fette.", "Prepara un sugo semplice con la passata e basilico.", "Alterna strati di melanzane, sugo e mozzarella.", "Inforna a 190°C per 30 minuti."],
    substitutions: ["Zucchine al posto delle melanzane"],
    nutrients: { proteine: "16g", carboidrati: "28g", grassi: "24g", fibre: "8g" },
    why: "Un grande classico estivo, perfetto da preparare in anticipo." },

  { id: "cacio-pepe", name: "Cacio e pepe", cuisine: "Romana", region: "Lazio", time: 15, difficulty: "Media", cost: 1.9, kcal: 590, score: 7.3, seasonal: false, season: null, tags: ["15 min", "Comfort food"], popularity: 80, trend: 6, friends: 2,
    ingredients: ["320g tonnarelli", "150g pecorino romano", "pepe nero in grani"],
    steps: ["Tosta il pepe in padella.", "Cuoci la pasta e conserva l'acqua di cottura.", "Crea una crema con pecorino e acqua di cottura.", "Manteca la pasta nella crema fuori dal fuoco."],
    substitutions: ["Parmigiano se il pecorino è troppo intenso"],
    nutrients: { proteine: "22g", carboidrati: "74g", grassi: "22g", fibre: "3g" },
    why: "Pronto in 15 minuti con pochissimi ingredienti che hai già in casa." },

  { id: "minestrone", name: "Minestrone di verdure", cuisine: "Italiana", region: "—", time: 45, difficulty: "Facile", cost: 1.8, kcal: 220, score: 9.0, seasonal: true, season: "Autunno", tags: ["Leggero", "Vegetariano", "Economico"], popularity: 61, trend: 14, friends: 0,
    ingredients: ["carote", "sedano", "zucchine", "patate", "fagioli borlotti", "passata di pomodoro", "pastina"],
    steps: ["Soffriggi carota, sedano e cipolla.", "Aggiungi le altre verdure a cubetti e copri d'acqua.", "Cuoci 30 minuti, poi aggiungi la pastina.", "Servi con un filo d'olio a crudo."],
    substitutions: ["Verdure di stagione a piacere"],
    nutrients: { proteine: "9g", carboidrati: "34g", grassi: "5g", fibre: "10g" },
    why: "Leggero e ricco di verdure: perfetto dopo un weekend più pesante." },

  { id: "ragu-bolognese", name: "Ragù alla bolognese con tagliatelle", cuisine: "Emiliana", region: "Emilia-Romagna", time: 90, difficulty: "Media", cost: 3.3, kcal: 680, score: 7.6, seasonal: false, season: null, tags: ["Comfort food", "Per la famiglia"], popularity: 89, trend: 11, friends: 3,
    ingredients: ["400g macinato misto", "carota", "sedano", "cipolla", "passata di pomodoro", "vino rosso", "tagliatelle fresche"],
    steps: ["Prepara un soffritto di carota, sedano e cipolla.", "Rosola il macinato e sfuma con vino rosso.", "Aggiungi la passata e cuoci a fuoco basso per almeno un'ora.", "Condisci le tagliatelle fresche con il ragù."],
    substitutions: ["Lenticchie al posto della carne per una versione vegetale"],
    nutrients: { proteine: "30g", carboidrati: "64g", grassi: "28g", fibre: "6g" },
    why: "Un piatto della domenica che si presta a essere preparato in anticipo." },

  { id: "insalata-farro", name: "Insalata di farro estiva", cuisine: "Italiana", region: "—", time: 20, difficulty: "Facile", cost: 2.2, kcal: 380, score: 8.6, seasonal: true, season: "Estate", tags: ["Leggero", "Vegetariano", "15 min"], popularity: 58, trend: 19, friends: 1,
    ingredients: ["250g farro perlato", "pomodorini", "cetriolo", "feta", "olive taggiasche", "olio EVO", "basilico"],
    steps: ["Lessa il farro e lascialo raffreddare.", "Taglia pomodorini e cetriolo a cubetti.", "Unisci tutti gli ingredienti in una ciotola.", "Condisci con olio, sale e basilico fresco."],
    substitutions: ["Orzo perlato al posto del farro"],
    nutrients: { proteine: "13g", carboidrati: "52g", grassi: "14g", fibre: "8g" },
    why: "Fresca e leggera, ideale per una sera calda." },

  { id: "pesce-forno", name: "Pesce al forno con patate", cuisine: "Italiana", region: "Costa", time: 40, difficulty: "Facile", cost: 4.5, kcal: 420, score: 8.8, seasonal: false, season: null, tags: ["Leggero", "Equilibrato"], popularity: 55, trend: 4, friends: 0,
    ingredients: ["4 filetti di orata", "patate", "pomodorini", "olive", "olio EVO", "limone"],
    steps: ["Disponi le patate a fette in teglia e inforna 15 minuti.", "Aggiungi il pesce, i pomodorini e le olive.", "Irrora con olio e succo di limone.", "Inforna altri 20 minuti a 190°C."],
    substitutions: ["Branzino o merluzzo al posto dell'orata"],
    nutrients: { proteine: "36g", carboidrati: "30g", grassi: "14g", fibre: "4g" },
    why: "Ricco di proteine magre, bilancia bene una settimana con troppa carne rossa." },

  { id: "zuppa-lenticchie", name: "Zuppa di lenticchie", cuisine: "Italiana", region: "—", time: 35, difficulty: "Facile", cost: 1.5, kcal: 340, score: 8.9, seasonal: true, season: "Autunno", tags: ["Economico", "Leggero", "Vegetariano"], popularity: 49, trend: 21, friends: 0,
    ingredients: ["300g lenticchie", "carota", "sedano", "cipolla", "passata di pomodoro", "alloro"],
    steps: ["Soffriggi il trito di carota, sedano e cipolla.", "Aggiungi le lenticchie e copri d'acqua.", "Cuoci 25 minuti con una foglia di alloro.", "Frulla parzialmente per una consistenza più cremosa."],
    substitutions: ["Ceci o fagioli al posto delle lenticchie"],
    nutrients: { proteine: "20g", carboidrati: "44g", grassi: "6g", fibre: "14g" },
    why: "Economica e sazia, perfetta per una serata più tranquilla." },

  { id: "cacciatora", name: "Pollo alla cacciatora", cuisine: "Toscana", region: "Toscana", time: 50, difficulty: "Media", cost: 3.2, kcal: 520, score: 7.7, seasonal: false, season: null, tags: ["Comfort food"], popularity: 63, trend: 3, friends: 1,
    ingredients: ["8 pezzi di pollo", "olive nere", "pomodori pelati", "vino bianco", "rosmarino", "aglio"],
    steps: ["Rosola il pollo a pezzi in olio EVO.", "Sfuma con vino bianco.", "Aggiungi pelati, olive e rosmarino.", "Cuoci coperto per 35 minuti a fuoco basso."],
    substitutions: ["Conigli o tacchino al posto del pollo"],
    nutrients: { proteine: "35g", carboidrati: "12g", grassi: "24g", fibre: "3g" },
    why: "Un secondo saporito con un tempo di attesa che lascia libere le mani." },

  { id: "gnocchi-pomodoro", name: "Gnocchi al pomodoro e basilico", cuisine: "Italiana", region: "—", time: 20, difficulty: "Facile", cost: 2.1, kcal: 460, score: 7.9, seasonal: false, season: null, tags: ["15 min", "Comfort food", "Vegetariano"], popularity: 71, trend: 7, friends: 2,
    ingredients: ["500g gnocchi di patate", "passata di pomodoro", "basilico", "aglio", "parmigiano"],
    steps: ["Prepara un sugo veloce con passata, aglio e basilico.", "Cuoci gli gnocchi in acqua bollente finché salgono a galla.", "Scola e manteca nel sugo.", "Servi con una spolverata di parmigiano."],
    substitutions: ["Gnocchi di zucca in autunno"],
    nutrients: { proteine: "12g", carboidrati: "70g", grassi: "10g", fibre: "5g" },
    why: "Un piatto rapido e confortante per una sera qualsiasi." },

  { id: "frittata-verdure", name: "Frittata di verdure", cuisine: "Italiana", region: "—", time: 20, difficulty: "Facile", cost: 1.7, kcal: 320, score: 8.0, seasonal: false, season: null, tags: ["15 min", "Economico", "Vegetariano"], popularity: 52, trend: 10, friends: 0,
    ingredients: ["6 uova", "zucchine", "cipolla", "parmigiano", "olio EVO"],
    steps: ["Salta le verdure a fuoco vivo in padella.", "Sbatti le uova con parmigiano e sale.", "Versa le uova sulle verdure e cuoci a fuoco basso.", "Gira o passa sotto il grill per completare la cottura."],
    substitutions: ["Qualsiasi verdura avanzata in frigo"],
    nutrients: { proteine: "20g", carboidrati: "8g", grassi: "22g", fibre: "3g" },
    why: "Usa quello che hai già in frigo: un piatto perfetto per svuotare il cassetto delle verdure." },

  { id: "couscous-verdure", name: "Couscous di verdure", cuisine: "Nordafricana", region: "—", time: 25, difficulty: "Facile", cost: 2.0, kcal: 410, score: 8.3, seasonal: false, season: null, tags: ["Leggero", "Vegetariano", "15 min"], popularity: 47, trend: 15, friends: 1,
    ingredients: ["250g couscous", "zucchine", "carote", "ceci", "cumino", "menta"],
    steps: ["Salta le verdure a cubetti con cumino.", "Prepara il couscous con acqua bollente e olio.", "Unisci couscous, verdure e ceci.", "Profuma con menta fresca prima di servire."],
    substitutions: ["Bulgur al posto del couscous"],
    nutrients: { proteine: "13g", carboidrati: "62g", grassi: "9g", fibre: "9g" },
    why: "Leggero, colorato e pronto in meno di mezz'ora." },

  { id: "poke-salmone", name: "Poke bowl di salmone", cuisine: "Hawaiana", region: "—", time: 20, difficulty: "Facile", cost: 5.2, kcal: 480, score: 8.4, seasonal: false, season: null, tags: ["Leggero", "15 min"], popularity: 66, trend: 27, friends: 3,
    ingredients: ["200g salmone fresco", "riso per sushi", "edamame", "avocado", "salsa di soia", "sesamo"],
    steps: ["Cuoci il riso e condiscilo con aceto di riso.", "Taglia il salmone a cubetti e marina in salsa di soia.", "Componi la bowl con riso, salmone, edamame e avocado.", "Guarnisci con semi di sesamo."],
    substitutions: ["Tofu al posto del salmone per una versione vegetale"],
    nutrients: { proteine: "28g", carboidrati: "48g", grassi: "18g", fibre: "6g" },
    why: "Fresco, proteico e in forte crescita tra i tuoi amici questa settimana." },

  { id: "tacos-pollo", name: "Tacos di pollo", cuisine: "Messicana", region: "—", time: 30, difficulty: "Facile", cost: 3.0, kcal: 540, score: 7.8, seasonal: false, season: null, tags: ["Comfort food"], popularity: 60, trend: 13, friends: 2,
    ingredients: ["tortillas di mais", "petto di pollo", "lime", "coriandolo", "cipolla rossa", "avocado"],
    steps: ["Marina il pollo con lime e spezie.", "Cuoci il pollo in padella e taglialo a striscioline.", "Scalda le tortillas.", "Componi i tacos con pollo, avocado e coriandolo."],
    substitutions: ["Fagioli neri al posto del pollo"],
    nutrients: { proteine: "26g", carboidrati: "42g", grassi: "18g", fibre: "6g" },
    why: "Un piatto divertente da comporre insieme in famiglia." },

  { id: "ramen-veg", name: "Ramen vegetariano", cuisine: "Giapponese", region: "—", time: 35, difficulty: "Media", cost: 3.5, kcal: 460, score: 8.0, seasonal: false, season: null, tags: ["Comfort food", "Vegetariano"], popularity: 57, trend: 18, friends: 1,
    ingredients: ["noodles ramen", "brodo vegetale", "miso", "funghi shiitake", "uovo", "spinaci", "cipollotto"],
    steps: ["Prepara un brodo saporito con miso e shiitake.", "Cuoci i noodles separatamente.", "Scalda spinaci e uovo marinato.", "Componi la ciotola con noodles, brodo e guarnizioni."],
    substitutions: ["Brodo di pollo per una versione più ricca"],
    nutrients: { proteine: "18g", carboidrati: "58g", grassi: "14g", fibre: "5g" },
    why: "Caldo e avvolgente, perfetto per una serata di pioggia." },

  { id: "pad-thai", name: "Pad thai", cuisine: "Thailandese", region: "—", time: 25, difficulty: "Media", cost: 3.3, kcal: 560, score: 7.6, seasonal: false, season: null, tags: ["15 min", "Comfort food"], popularity: 54, trend: 9, friends: 1,
    ingredients: ["noodles di riso", "gamberi o tofu", "uova", "germogli di soia", "arachidi", "salsa di tamarindo"],
    steps: ["Ammolla i noodles di riso in acqua calda.", "Salta gamberi o tofu con uova in wok caldo.", "Aggiungi noodles e salsa di tamarindo.", "Guarnisci con arachidi tritate e germogli di soia."],
    substitutions: ["Pollo al posto dei gamberi"],
    nutrients: { proteine: "24g", carboidrati: "62g", grassi: "16g", fibre: "4g" },
    why: "Sapori decisi e pronto in meno di mezz'ora." },

  { id: "hummus-verdure", name: "Hummus e verdure croccanti", cuisine: "Mediorientale", region: "—", time: 15, difficulty: "Facile", cost: 1.4, kcal: 310, score: 8.2, seasonal: false, season: null, tags: ["15 min", "Economico", "Leggero", "Vegetariano"], popularity: 41, trend: 6, friends: 0,
    ingredients: ["ceci lessati", "tahina", "limone", "aglio", "carote", "sedano", "pane pita"],
    steps: ["Frulla ceci, tahina, limone e aglio fino a crema liscia.", "Taglia le verdure a bastoncini.", "Scalda leggermente il pane pita.", "Servi l'hummus con verdure e pane."],
    substitutions: ["Fagioli cannellini al posto dei ceci"],
    nutrients: { proteine: "11g", carboidrati: "34g", grassi: "12g", fibre: "9g" },
    why: "Una cena leggera e veloce quando non hai voglia di cucinare troppo." },

  { id: "salmone-asparagi", name: "Salmone al forno con asparagi", cuisine: "Italiana", region: "—", time: 25, difficulty: "Facile", cost: 4.8, kcal: 440, score: 8.9, seasonal: true, season: "Primavera", tags: ["Leggero", "15 min", "Equilibrato"], popularity: 62, trend: 20, friends: 2,
    ingredients: ["4 tranci di salmone", "asparagi", "limone", "olio EVO", "aglio in camicia"],
    steps: ["Disponi salmone e asparagi in teglia.", "Condisci con olio, limone e aglio.", "Inforna a 200°C per 15-18 minuti.", "Servi caldo con una spruzzata di limone fresco."],
    substitutions: ["Broccoli al posto degli asparagi fuori stagione"],
    nutrients: { proteine: "34g", carboidrati: "10g", grassi: "22g", fibre: "4g" },
    why: "Proteico e leggero, bilancia una settimana ricca di carboidrati." },

  { id: "lasagne", name: "Lasagne alla bolognese", cuisine: "Emiliana", region: "Emilia-Romagna", time: 100, difficulty: "Difficile", cost: 3.8, kcal: 720, score: 7.2, seasonal: false, season: null, tags: ["Comfort food", "Per la famiglia"], popularity: 85, trend: 2, friends: 4,
    ingredients: ["sfoglie di pasta fresca", "ragù bolognese", "besciamella", "parmigiano"],
    steps: ["Prepara ragù e besciamella.", "Alterna sfoglie, ragù, besciamella e parmigiano.", "Ripeti per 4-5 strati.", "Inforna a 190°C per 35-40 minuti."],
    substitutions: ["Verdure grigliate al posto del ragù per una versione vegetariana"],
    nutrients: { proteine: "32g", carboidrati: "58g", grassi: "36g", fibre: "5g" },
    why: "Un piatto della festa, perfetto quando la famiglia è al completo." },

  { id: "polpette-sugo", name: "Polpette al sugo", cuisine: "Italiana", region: "—", time: 45, difficulty: "Media", cost: 2.7, kcal: 560, score: 7.5, seasonal: false, season: null, tags: ["Comfort food", "Per la famiglia"], popularity: 68, trend: 8, friends: 2,
    ingredients: ["400g macinato di manzo", "pane raffermo", "uovo", "parmigiano", "passata di pomodoro", "basilico"],
    steps: ["Impasta carne, pane ammollato, uovo e parmigiano.", "Forma le polpette e rosolale in padella.", "Aggiungi la passata e cuoci coperto 25 minuti.", "Servi con pane o purè."],
    substitutions: ["Polpette di lenticchie per una versione vegetariana"],
    nutrients: { proteine: "28g", carboidrati: "22g", grassi: "30g", fibre: "3g" },
    why: "Piace ai bambini ed è facile da personalizzare con contorni diversi." },

  { id: "panzanella", name: "Panzanella", cuisine: "Toscana", region: "Toscana", time: 15, difficulty: "Facile", cost: 1.9, kcal: 340, score: 8.1, seasonal: true, season: "Estate", tags: ["Leggero", "15 min", "Economico", "Vegetariano"], popularity: 44, trend: 16, friends: 1,
    ingredients: ["pane raffermo", "pomodori maturi", "cetriolo", "cipolla rossa", "basilico", "aceto di vino"],
    steps: ["Ammolla il pane raffermo in acqua e strizzalo.", "Taglia pomodori, cetriolo e cipolla.", "Unisci tutto con il pane sbriciolato.", "Condisci con olio, aceto e basilico."],
    substitutions: ["Pane integrale per una versione più rustica"],
    nutrients: { proteine: "7g", carboidrati: "48g", grassi: "10g", fibre: "6g" },
    why: "Un piatto estivo che recupera il pane avanzato e non richiede cottura." },

  { id: "orzo-estivo", name: "Orzo con verdure estive", cuisine: "Italiana", region: "—", time: 20, difficulty: "Facile", cost: 2.0, kcal: 400, score: 8.3, seasonal: true, season: "Estate", tags: ["Leggero", "15 min", "Vegetariano"], popularity: 39, trend: 22, friends: 0,
    ingredients: ["250g orzo perlato", "zucchine", "melanzane", "pomodorini", "feta", "menta"],
    steps: ["Lessa l'orzo e raffredda sotto acqua fredda.", "Grigli zucchine e melanzane a cubetti.", "Unisci orzo, verdure grigliate e pomodorini.", "Completa con feta sbriciolata e menta."],
    substitutions: ["Farro al posto dell'orzo"],
    nutrients: { proteine: "12g", carboidrati: "58g", grassi: "12g", fibre: "7g" },
    why: "Fresco e colorato, ideale da preparare in anticipo per il pranzo del giorno dopo." },

  { id: "burrata-pomodorini", name: "Burrata con pomodorini", cuisine: "Pugliese", region: "Puglia", time: 10, difficulty: "Facile", cost: 3.5, kcal: 380, score: 7.9, seasonal: true, season: "Estate", tags: ["15 min", "Vegetariano", "Comfort food"], popularity: 56, trend: 25, friends: 2,
    ingredients: ["1 burrata", "pomodorini datterini", "basilico", "olio EVO", "pane casereccio"],
    steps: ["Taglia i pomodorini a metà e condiscili con olio e sale.", "Adagia la burrata al centro del piatto.", "Guarnisci con pomodorini e basilico fresco.", "Servi con pane croccante."],
    substitutions: ["Mozzarella di bufala al posto della burrata"],
    nutrients: { proteine: "16g", carboidrati: "18g", grassi: "26g", fibre: "2g" },
    why: "Pochissima preparazione per una cena estiva elegante." },

  { id: "curry-ceci", name: "Curry di ceci", cuisine: "Indiana", region: "—", time: 30, difficulty: "Facile", cost: 1.9, kcal: 430, score: 8.5, seasonal: false, season: null, tags: ["Economico", "Vegetariano", "Comfort food"], popularity: 50, trend: 24, friends: 1,
    ingredients: ["ceci lessati", "cipolla", "pomodori pelati", "latte di cocco", "curry", "zenzero"],
    steps: ["Soffriggi cipolla e zenzero.", "Aggiungi curry, pelati e ceci.", "Versa il latte di cocco e cuoci 15 minuti.", "Servi con riso basmati."],
    substitutions: ["Lenticchie al posto dei ceci (dal)"],
    nutrients: { proteine: "16g", carboidrati: "48g", grassi: "16g", fibre: "12g" },
    why: "Economico, speziato e completamente vegetale." },

  { id: "pollo-piastra", name: "Pollo alla piastra con insalata", cuisine: "Italiana", region: "—", time: 20, difficulty: "Facile", cost: 3.1, kcal: 380, score: 8.6, seasonal: false, season: null, tags: ["15 min", "Leggero", "Equilibrato"], popularity: 65, trend: 5, friends: 1,
    ingredients: ["petto di pollo", "insalata mista", "pomodorini", "limone", "olio EVO"],
    steps: ["Marina il pollo con limone e olio.", "Cuoci alla piastra 5-6 minuti per lato.", "Prepara l'insalata con pomodorini.", "Affetta il pollo e servi sull'insalata."],
    substitutions: ["Tofu alla piastra per una versione vegetariana"],
    nutrients: { proteine: "38g", carboidrati: "8g", grassi: "12g", fibre: "3g" },
    why: "Leggero e veloce, utile per bilanciare una settimana più impegnativa." },

  { id: "risotto-zucca", name: "Risotto alla zucca", cuisine: "Italiana", region: "Nord Italia", time: 40, difficulty: "Media", cost: 2.6, kcal: 500, score: 8.4, seasonal: true, season: "Autunno", tags: ["Di stagione", "Vegetariano", "Comfort food"], popularity: 60, trend: 26, friends: 2,
    ingredients: ["riso carnaroli", "zucca", "scalogno", "brodo vegetale", "parmigiano", "salvia"],
    steps: ["Cuoci la zucca a cubetti finché morbida.", "Tosta il riso e sfuma con vino bianco.", "Aggiungi zucca e brodo poco alla volta.", "Manteca con parmigiano e salvia croccante."],
    substitutions: ["Castagne aggiunte per un tocco più autunnale"],
    nutrients: { proteine: "12g", carboidrati: "76g", grassi: "12g", fibre: "5g" },
    why: "La zucca è al top della stagione: un piatto caldo e avvolgente per l'autunno." },

  { id: "baccala", name: "Baccalà alla livornese", cuisine: "Toscana", region: "Toscana", time: 40, difficulty: "Media", cost: 4.2, kcal: 380, score: 8.0, seasonal: false, season: null, tags: ["Leggero", "Equilibrato"], popularity: 33, trend: 4, friends: 0,
    ingredients: ["baccalà ammollato", "pomodori pelati", "aglio", "prezzemolo", "olio EVO"],
    steps: ["Soffriggi aglio in olio EVO.", "Aggiungi i pelati e cuoci 10 minuti.", "Adagia il baccalà nel sugo.", "Cuoci coperto 20 minuti, guarnisci con prezzemolo."],
    substitutions: ["Merluzzo fresco al posto del baccalà"],
    nutrients: { proteine: "32g", carboidrati: "10g", grassi: "14g", fibre: "3g" },
    why: "Un secondo di pesce saporito e ricco di proteine magre." },
];

const PLAYLISTS = [
  { id: "settimana-italiana", title: "Settimana italiana", count: 7, dishes: ["carbonara","orecchiette-rape","risotto-funghi","parmigiana","minestrone","gnocchi-pomodoro","panzanella"], creator: "Editoriale" },
  { id: "20-minuti", title: "20 minuti e via", count: 6, dishes: ["cacio-pepe","frittata-verdure","hummus-verdure","poke-salmone","pollo-piastra","burrata-pomodorini"], creator: "Editoriale" },
  { id: "spendere-poco", title: "Mangiare bene spendendo poco", count: 6, dishes: ["pasta-ceci","zuppa-lenticchie","minestrone","hummus-verdure","curry-ceci","panzanella"], creator: "Editoriale" },
  { id: "cena-famiglia", title: "Cena in famiglia", count: 5, dishes: ["lasagne","polpette-sugo","pollo-forno","tacos-pollo","pollo-curry"], creator: "Editoriale" },
  { id: "autunno-puglia", title: "Autunno in Puglia", count: 4, dishes: ["orecchiette-rape","risotto-zucca","zuppa-lenticchie","burrata-pomodorini"], creator: "Chef Marco Bianchi" },
  { id: "comfort-week", title: "Comfort Week", count: 5, dishes: ["carbonara","lasagne","ragu-bolognese","gnocchi-pomodoro","ramen-veg"], creator: "Editoriale" },
  { id: "high-protein", title: "High Protein", count: 5, dishes: ["salmone-asparagi","pollo-piastra","poke-salmone","pesce-forno","tacos-pollo"], creator: "Editoriale" },
  { id: "vegetariana", title: "Vegetariana", count: 6, dishes: ["pasta-ceci","minestrone","curry-ceci","couscous-verdure","risotto-zucca","hummus-verdure"], creator: "Editoriale" },
];

const CREATORS = [
  { id: "marco-bianchi", name: "Chef Marco Bianchi", role: "Chef", bio: "Cucina di stagione tra Puglia e Toscana.", playlists: ["autunno-puglia"] },
];

const FRIENDS_TODAY = [
  { name: "Marco", dish: "carbonara", when: "Stasera" },
  { name: "Giulia", dish: "pollo-curry", when: "Stasera" },
  { name: "Francesco", dish: "gnocchi-pomodoro", when: "Domani" },
  { name: "Elena", dish: "poke-salmone", when: "Stasera" },
  { name: "Davide", dish: "orecchiette-rape", when: "Domani" },
  { name: "Chiara", dish: "risotto-zucca", when: "Stasera" },
];

const FAMILY = {
  name: "Casa Rossi",
  members: ["Luca", "Martina", "Andrea", "Sofia"],
  recentDecisions: [
    { dish: "Lasagne", when: "Domenica", time: "1 min 40s" },
    { dish: "Pollo al curry", when: "Venerdì", time: "3 min 05s" },
    { dish: "Pasta e ceci", when: "Mercoledì", time: "0 min 55s" },
  ],
  avgTime: "2 minuti e 18 secondi",
};

const MOCK_VOTES = {
  carbonara: { Martina: "like", Andrea: "love", Sofia: "whatever" },
  "orecchiette-rape": { Martina: "love", Andrea: "dislike", Sofia: "like" },
  "pollo-curry": { Martina: "like", Andrea: "like", Sofia: "love" },
  "tacos-pollo": { Martina: "dislike", Andrea: "love", Sofia: "whatever" },
};

const REACTION_META = {
  love: { emoji: "❤️", label: "Lo voglio", weight: 3 },
  like: { emoji: "👍", label: "Va bene", weight: 2 },
  dislike: { emoji: "👎", label: "Non mi va", weight: 0 },
  whatever: { emoji: "🎲", label: "Decidete voi", weight: 1 },
};

const QUICK_FILTERS = ["15 min", "Economico", "Leggero", "Comfort food", "Vegetariano", "Di stagione", "Usa quello che ho in casa"];
const DISCOVER_CATEGORIES = ["Per te", "Di stagione", "Economici", "Pronti in 20 minuti", "Più cucinati", "Comfort food", "Piatti regionali", "Vegetariani", "Cucina internazionale"];
const SEARCH_SUGGESTIONS = ["Ho pollo, zucchine e riso", "Voglio qualcosa di leggero", "Cena per quattro sotto 15€", "Qualcosa di caldo perché piove"];

const byId = (id) => DISHES.find((d) => d.id === id);
const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);

/* =========================================================================
   PRIMITIVES
   ========================================================================= */
const Chip = ({ active, children, onClick, tone = "primary" }) => (
  <button
    onClick={onClick}
    className="whitespace-nowrap px-4 py-2 text-sm font-medium transition-all"
    style={{
      borderRadius: theme.radius.pill,
      border: `1px solid ${active ? "transparent" : theme.color.border}`,
      background: active ? (tone === "primary" ? theme.color.primary : theme.color.secondary) : theme.color.surface,
      color: active ? "#fff" : theme.color.ink,
      fontFamily: theme.font.body,
    }}
  >
    {children}
  </button>
);

const Badge = ({ children, tone = "neutral", icon }) => {
  const tones = {
    neutral: { bg: theme.color.surfaceAlt, fg: theme.color.inkSoft },
    seasonal: { bg: theme.color.secondarySoft, fg: theme.color.secondaryDark },
    trend: { bg: theme.color.primarySoft, fg: theme.color.primaryDark },
    gold: { bg: "#F5EBCB", fg: theme.color.gold },
  };
  const t = tones[tone];
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1"
      style={{ background: t.bg, color: t.fg, borderRadius: theme.radius.pill, fontFamily: theme.font.body }}
    >
      {icon}{children}
    </span>
  );
};

const SeasonalityBadge = ({ dish }) =>
  dish.seasonal ? <Badge tone="seasonal" icon={<Leaf size={12} />}>Di stagione</Badge> : null;

const NutritionalBadge = ({ label, value }) => (
  <div className="flex flex-col items-center justify-center py-3 px-2" style={{ background: theme.color.surfaceAlt, borderRadius: theme.radius.md }}>
    <span className="text-sm font-bold" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>{value}</span>
    <span className="text-[11px]" style={{ color: theme.color.inkFaint }}>{label}</span>
  </div>
);

const IconMeta = ({ icon, children }) => (
  <span className="inline-flex items-center gap-1 text-xs" style={{ color: theme.color.inkSoft }}>
    {icon}{children}
  </span>
);

const SectionTitle = ({ children, action }) => (
  <div className="flex items-end justify-between mb-3">
    <h2 style={{ fontFamily: theme.font.display, color: theme.color.ink }} className="text-xl font-semibold">{children}</h2>
    {action}
  </div>
);

/* =========================================================================
   DishCard / RecommendationCard / TrendCard / FriendChoiceCard / PlaylistCard
   ========================================================================= */
const DishThumb = ({ dish, height = 128 }) => {
  const hue = (dish.name.length * 37) % 360;
  return (
    <div
      style={{
        height,
        borderRadius: theme.radius.md,
        background: `linear-gradient(135deg, hsl(${hue},38%,72%), hsl(${(hue + 30) % 360},32%,58%))`,
      }}
      className="w-full flex items-end p-3"
    >
      <ChefHat size={18} color="rgba(255,255,255,0.85)" />
    </div>
  );
};

const RecommendationCard = ({ dish, onOpen, onChoose }) => (
  <div
    className="fade-up flex-shrink-0"
    style={{ width: 272, background: theme.color.surface, borderRadius: theme.radius.lg, boxShadow: theme.shadow.card, border: `1px solid ${theme.color.borderSoft}` }}
  >
    <button onClick={() => onOpen(dish)} className="block w-full text-left p-3">
      <DishThumb dish={dish} height={140} />
      <div className="mt-3">
        <h3 style={{ fontFamily: theme.font.display, color: theme.color.ink }} className="text-base font-semibold leading-snug">{dish.name}</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          <IconMeta icon={<Clock size={12} />}>{dish.time} min</IconMeta>
          <IconMeta icon={<Euro size={12} />}>{dish.cost.toFixed(2)} a persona</IconMeta>
          <IconMeta icon={<Flame size={12} />}>{dish.kcal} kcal</IconMeta>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          <SeasonalityBadge dish={dish} />
          <Badge tone="gold" icon={<Star size={12} />}>{dish.score.toFixed(1)}/10</Badge>
        </div>
        <p className="mt-2 text-[13px] leading-snug" style={{ color: theme.color.inkSoft }}>{dish.why}</p>
      </div>
    </button>
    <div className="flex gap-2 px-3 pb-3">
      <button
        onClick={() => onChoose(dish)}
        className="flex-1 text-sm font-semibold py-2.5"
        style={{ background: theme.color.primary, color: "#fff", borderRadius: theme.radius.pill }}
      >
        Scelgo questo
      </button>
      <button
        onClick={() => onOpen(dish)}
        className="px-3 text-sm font-medium py-2.5"
        style={{ background: theme.color.surfaceAlt, color: theme.color.ink, borderRadius: theme.radius.pill }}
      >
        Dettagli
      </button>
    </div>
  </div>
);

const DishCard = ({ dish, onOpen, compact }) => (
  <button onClick={() => onOpen(dish)} className="text-left w-full fade-up" style={{ background: theme.color.surface, borderRadius: theme.radius.md, boxShadow: theme.shadow.card, border: `1px solid ${theme.color.borderSoft}`, overflow: "hidden" }}>
    <DishThumb dish={dish} height={compact ? 96 : 120} />
    <div className="p-3">
      <h4 style={{ fontFamily: theme.font.display, color: theme.color.ink }} className="text-sm font-semibold leading-snug line-clamp-2">{dish.name}</h4>
      <div className="flex flex-wrap gap-2 mt-1.5">
        <IconMeta icon={<Clock size={11} />}>{dish.time}′</IconMeta>
        <IconMeta icon={<Euro size={11} />}>{dish.cost.toFixed(1)}</IconMeta>
      </div>
      <div className="mt-1.5"><Badge tone="gold" icon={<Star size={11} />}>{dish.score.toFixed(1)}</Badge></div>
    </div>
  </button>
);

const TrendCard = ({ rank, dish, trend, badge }) => (
  <div className="flex-shrink-0 flex items-center gap-3 p-3" style={{ width: 240, background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.borderSoft}` }}>
    <span style={{ fontFamily: theme.font.display, color: theme.color.inkFaint }} className="text-xl font-semibold w-6">{rank}</span>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium truncate" style={{ color: theme.color.ink }}>{dish.name}</p>
      <div className="flex items-center gap-1.5 mt-1">
        <span className="text-[11px] font-semibold flex items-center gap-0.5" style={{ color: theme.color.secondaryDark }}><TrendingUp size={11} />↑ {trend}%</span>
      </div>
      {badge && <div className="mt-1"><Badge tone={badge === "Di stagione" ? "seasonal" : "trend"}>{badge}</Badge></div>}
    </div>
  </div>
);

const FriendChoiceCard = ({ friend, onOpen }) => {
  const dish = byId(friend.dish);
  return (
    <div className="fade-up flex gap-3 items-center p-3" style={{ background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.borderSoft}` }}>
      <div
        className="flex items-center justify-center flex-shrink-0 text-sm font-semibold"
        style={{ width: 44, height: 44, borderRadius: "50%", background: theme.color.secondarySoft, color: theme.color.secondaryDark, fontFamily: theme.font.display }}
      >
        {friend.name[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: theme.color.ink }}>{friend.name}</p>
        <p className="text-sm truncate" style={{ color: theme.color.inkSoft }}>{dish.name}</p>
        <span className="text-[11px]" style={{ color: theme.color.inkFaint }}>{friend.when}</span>
      </div>
      <button onClick={() => onOpen(dish)} className="text-xs font-semibold px-3 py-2 flex-shrink-0" style={{ background: theme.color.surfaceAlt, borderRadius: theme.radius.pill, color: theme.color.ink }}>
        Cucinala anche tu
      </button>
    </div>
  );
};

const PlaylistCard = ({ playlist, onOpen }) => (
  <button onClick={() => onOpen(playlist)} className="flex-shrink-0 text-left fade-up" style={{ width: 200 }}>
    <div style={{ height: 110, borderRadius: theme.radius.md, background: `linear-gradient(135deg, ${theme.color.secondary}, ${theme.color.primary})` }} className="flex items-end p-3">
      <span className="text-white text-xs font-semibold">{playlist.count} piatti</span>
    </div>
    <p className="mt-2 text-sm font-semibold" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>{playlist.title}</p>
    <p className="text-xs" style={{ color: theme.color.inkFaint }}>{playlist.creator}</p>
  </button>
);

const FoodScoreCard = ({ score, history }) => {
  const max = 10;
  return (
    <div className="p-5" style={{ background: theme.color.surface, borderRadius: theme.radius.lg, border: `1px solid ${theme.color.borderSoft}` }}>
      <p className="text-sm" style={{ color: theme.color.inkSoft }}>Food Score</p>
      <div className="flex items-baseline gap-1 mt-1">
        <span style={{ fontFamily: theme.font.display, color: theme.color.ink }} className="text-4xl font-semibold">{score.toFixed(1)}</span>
        <span className="text-lg" style={{ color: theme.color.inkFaint }}>/ 10</span>
      </div>
      <div className="flex items-end gap-1.5 mt-4" style={{ height: 60 }}>
        {history.map((v, i) => (
          <div key={i} className="flex-1 rounded-t-md" style={{ height: `${(v / max) * 100}%`, background: i === history.length - 1 ? theme.color.primary : theme.color.secondarySoft }} />
        ))}
      </div>
      <div className="flex justify-between mt-1">
        {["S1","S2","S3","S4","S5","S6"].map((w) => <span key={w} className="text-[10px]" style={{ color: theme.color.inkFaint }}>{w}</span>)}
      </div>
    </div>
  );
};

/* =========================================================================
   BottomNavigation
   ========================================================================= */
const TABS = [
  { key: "today", label: "Oggi", icon: Home },
  { key: "discover", label: "Scopri", icon: Compass },
  { key: "family", label: "Famiglia", icon: Users },
  { key: "friends", label: "Amici", icon: Heart },
  { key: "profile", label: "Profilo", icon: User },
];

const BottomNavigation = ({ active, onChange }) => (
  <div
    className="fixed bottom-0 left-0 right-0 flex items-stretch"
    style={{ background: theme.color.surface, borderTop: `1px solid ${theme.color.border}`, paddingBottom: "env(safe-area-inset-bottom, 8px)", maxWidth: 480, margin: "0 auto" }}
  >
    {TABS.map((tab) => {
      const Icon = tab.icon;
      const isActive = active === tab.key;
      return (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className="flex-1 flex flex-col items-center gap-1 py-2.5"
          style={{ minHeight: 56 }}
        >
          <Icon size={22} color={isActive ? theme.color.primary : theme.color.inkFaint} strokeWidth={isActive ? 2.4 : 2} />
          <span className="text-[11px] font-medium" style={{ color: isActive ? theme.color.primary : theme.color.inkFaint }}>{tab.label}</span>
        </button>
      );
    })}
  </div>
);

const TopBar = ({ title, onBack, right }) => (
  <div className="flex items-center gap-3 px-4 pt-5 pb-3 sticky top-0 z-10" style={{ background: theme.color.bg }}>
    {onBack && (
      <button onClick={onBack} className="p-2 -ml-2" style={{ borderRadius: theme.radius.pill, background: theme.color.surface }}>
        <ArrowLeft size={18} color={theme.color.ink} />
      </button>
    )}
    <h1 className="flex-1 text-lg font-semibold" style={{ fontFamily: theme.font.display, color: theme.color.ink }}>{title}</h1>
    {right}
  </div>
);

/* =========================================================================
   SCREEN: Onboarding
   ========================================================================= */
const OnboardingScreen = ({ onDone }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const steps = [
    { key: "forWhom", q: "Per chi scegli cosa mangiare?", opts: ["Solo per me", "Coppia", "Famiglia", "Coinquilini"] },
    { key: "likes", q: "Cosa ti piace?", freeText: true, placeholder: "Es. verdure di stagione, cucina pugliese, piccante…" },
    { key: "dislikes", q: "Cosa non mangi?", freeText: true, placeholder: "Es. crostacei, funghi…" },
    { key: "time", q: "Quanto tempo vuoi dedicare normalmente alla cucina?", opts: ["Meno di 15 min", "15–30 min", "30–60 min", "Non ho fretta"] },
    { key: "budget", q: "Quanto vuoi spendere a pasto?", opts: ["Sotto 2€", "2–4€", "4–7€", "Non è un vincolo"] },
    { key: "goal", q: "Qual è il tuo obiettivo principale?", opts: ["Decidere più velocemente", "Mangiare più equilibrato", "Spendere meno", "Cucinare più spesso", "Provare cose nuove"] },
    { key: "family", q: "Vuoi collegare la tua famiglia?", opts: ["Sì, collega Casa Rossi", "Salta per ora"] },
  ];
  const s = steps[step];
  const isLast = step === steps.length - 1;
  const next = () => (isLast ? onDone() : setStep(step + 1));

  return (
    <div className="min-h-screen flex flex-col px-6 py-10" style={{ background: theme.color.bg }}>
      <div className="flex gap-1.5 mb-10">
        {steps.map((_, i) => (
          <div key={i} className="flex-1 h-1 rounded-full" style={{ background: i <= step ? theme.color.primary : theme.color.border }} />
        ))}
      </div>
      <div className="flex-1 fade-up" key={step}>
        <p className="text-sm font-medium mb-2" style={{ color: theme.color.secondaryDark }}>Passo {step + 1} di {steps.length}</p>
        <h2 className="text-2xl font-semibold leading-snug mb-6" style={{ fontFamily: theme.font.display, color: theme.color.ink }}>{s.q}</h2>
        {s.freeText ? (
          <textarea
            placeholder={s.placeholder}
            value={answers[s.key] || ""}
            onChange={(e) => setAnswers({ ...answers, [s.key]: e.target.value })}
            className="w-full p-4 text-sm outline-none"
            rows={3}
            style={{ background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.border}`, color: theme.color.ink }}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {s.opts.map((opt) => (
              <button
                key={opt}
                onClick={() => setAnswers({ ...answers, [s.key]: opt })}
                className="text-left px-4 py-3.5 text-sm font-medium transition-all"
                style={{
                  borderRadius: theme.radius.md,
                  border: `1.5px solid ${answers[s.key] === opt ? theme.color.primary : theme.color.border}`,
                  background: answers[s.key] === opt ? theme.color.primarySoft : theme.color.surface,
                  color: theme.color.ink,
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={next}
        className="w-full py-4 text-sm font-semibold mt-8 flex items-center justify-center gap-2"
        style={{ background: theme.color.primary, color: "#fff", borderRadius: theme.radius.pill }}
      >
        {isLast ? "La tua esperienza è pronta" : "Continua"} <ArrowRight size={16} />
      </button>
      {!isLast && <button onClick={() => setStep(steps.length - 1)} className="text-xs text-center mt-3" style={{ color: theme.color.inkFaint }}>Salta onboarding</button>}
    </div>
  );
};

/* =========================================================================
   SCREEN: Today (Oggi)
   ========================================================================= */
const TodayScreen = ({ onOpenDish, onChooseDish, savedIds }) => {
  const [recs, setRecs] = useState(() => [byId("orecchiette-rape"), byId("pollo-curry"), byId("pasta-ceci")]);
  const [activeFilters, setActiveFilters] = useState([]);
  const [trendTab, setTrendTab] = useState("In Italia");
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Buongiorno" : hour < 18 ? "Buon pomeriggio" : "Buonasera";

  const regenerate = () => {
    const pool = DISHES.filter((d) => !recs.some((r) => r.id === d.id));
    setRecs(pick(pool, 3));
  };

  const toggleFilter = (f) => setActiveFilters((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const trendingSets = {
    "In Italia": ["carbonara", "pollo-forno", "orecchiette-rape", "pasta-ceci", "risotto-funghi"],
    "Nella tua zona": ["orecchiette-rape", "burrata-pomodorini", "risotto-zucca", "pasta-ceci", "panzanella"],
    "Tra i tuoi amici": ["poke-salmone", "carbonara", "risotto-zucca", "curry-ceci", "gnocchi-pomodoro"],
    "Questa settimana": ["curry-ceci", "risotto-zucca", "orzo-estivo", "zuppa-lenticchie", "burrata-pomodorini"],
    "Di stagione": ["risotto-zucca", "orecchiette-rape", "zuppa-lenticchie", "minestrone", "risotto-funghi"],
  };

  return (
    <div className="pb-28">
      <div className="px-4 pt-6 pb-2">
        <p className="text-sm" style={{ color: theme.color.inkSoft }}>{greeting}, Luca</p>
        <h1 className="text-[26px] font-semibold mt-1 leading-tight" style={{ fontFamily: theme.font.display, color: theme.color.ink }}>Cosa mangi oggi?</h1>
      </div>

      <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 py-4">
        {recs.map((dish) => (
          <RecommendationCard key={dish.id} dish={dish} onOpen={onOpenDish} onChoose={onChooseDish} />
        ))}
      </div>

      <div className="px-4 -mt-1 mb-2">
        <button onClick={regenerate} className="flex items-center gap-1.5 text-sm font-medium" style={{ color: theme.color.secondaryDark }}>
          <Shuffle size={15} /> Mostrami altro
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
        {QUICK_FILTERS.map((f) => (
          <Chip key={f} active={activeFilters.includes(f)} onClick={() => toggleFilter(f)} tone="secondary">{f}</Chip>
        ))}
      </div>

      <div className="mt-6 px-4">
        <SectionTitle>Cosa stanno cucinando oggi</SectionTitle>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
          {Object.keys(trendingSets).map((t) => (
            <Chip key={t} active={trendTab === t} onClick={() => setTrendTab(t)}>{t}</Chip>
          ))}
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {trendingSets[trendTab].map((id, i) => {
            const dish = byId(id);
            return (
              <button key={id} onClick={() => onOpenDish(dish)} className="text-left">
                <TrendCard rank={i + 1} dish={dish} trend={dish.trend} badge={dish.seasonal ? "Di stagione" : (dish.friends >= 3 ? "Molto scelto dai tuoi amici" : null)} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   SCREEN: Discover (Scopri)
   ========================================================================= */
const DiscoverScreen = ({ onOpenDish, onOpenPlaylist }) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Per te");

  const filtered = useMemo(() => {
    let list = DISHES;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(q) || d.tags.some((t) => t.toLowerCase().includes(q)) || d.ingredients.some((i) => i.toLowerCase().includes(q)));
      if (list.length === 0) list = pick(DISHES, 6);
      return list;
    }
    switch (category) {
      case "Di stagione": return list.filter((d) => d.seasonal);
      case "Economici": return [...list].sort((a, b) => a.cost - b.cost).slice(0, 10);
      case "Pronti in 20 minuti": return list.filter((d) => d.time <= 20);
      case "Più cucinati": return [...list].sort((a, b) => b.popularity - a.popularity).slice(0, 10);
      case "Comfort food": return list.filter((d) => d.tags.includes("Comfort food"));
      case "Piatti regionali": return list.filter((d) => d.region && d.region !== "—");
      case "Vegetariani": return list.filter((d) => d.tags.includes("Vegetariano"));
      case "Cucina internazionale": return list.filter((d) => !["Italiana","Pugliese","Romana","Toscana","Emiliana","Meridionale"].includes(d.cuisine));
      default: return [...list].sort((a, b) => b.score - a.score).slice(0, 12);
    }
  }, [query, category]);

  return (
    <div className="pb-28">
      <TopBar title="Scopri" />
      <div className="px-4">
        <div className="flex items-center gap-2 px-4 py-3" style={{ background: theme.color.surface, borderRadius: theme.radius.pill, border: `1px solid ${theme.color.border}` }}>
          <Search size={16} color={theme.color.inkFaint} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca un piatto, un ingrediente o una voglia…"
            className="flex-1 outline-none text-sm bg-transparent"
            style={{ color: theme.color.ink }}
          />
          {query && <button onClick={() => setQuery("")}><X size={15} color={theme.color.inkFaint} /></button>}
        </div>
        {!query && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3">
            {SEARCH_SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => setQuery(s)} className="whitespace-nowrap text-xs px-3 py-2" style={{ background: theme.color.surfaceAlt, borderRadius: theme.radius.pill, color: theme.color.inkSoft }}>
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {!query && (
        <div className="mt-5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 mb-4">
            {DISCOVER_CATEGORIES.map((c) => (
              <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Chip>
            ))}
          </div>

          <div className="px-4 mb-6">
            <SectionTitle>Meal Playlist</SectionTitle>
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {PLAYLISTS.map((p) => <PlaylistCard key={p.id} playlist={p} onOpen={onOpenPlaylist} />)}
            </div>
          </div>
        </div>
      )}

      <div className="px-4">
        {query && <p className="text-sm mb-3" style={{ color: theme.color.inkSoft }}>Risultati per "{query}"</p>}
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((d) => <DishCard key={d.id} dish={d} onOpen={onOpenDish} />)}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   FamilyVoteCard + SCREEN: Family
   ========================================================================= */
const FamilyVoteCard = ({ dish, votes, myVote, onVote }) => {
  const totalWeight = Object.values(votes).reduce((s, v) => s + REACTION_META[v].weight, 0) + (myVote ? REACTION_META[myVote].weight : 0);
  return (
    <div className="p-4 fade-up" style={{ background: theme.color.surface, borderRadius: theme.radius.lg, border: `1px solid ${theme.color.borderSoft}` }}>
      <div className="flex items-center gap-3">
        <div style={{ width: 56, height: 56, borderRadius: theme.radius.md, background: `linear-gradient(135deg, ${theme.color.primary}, ${theme.color.secondary})`, flexShrink: 0 }} />
        <div className="flex-1">
          <p className="text-sm font-semibold" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>{dish.name}</p>
          <p className="text-xs" style={{ color: theme.color.inkFaint }}>Punteggio consenso: {totalWeight}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3">
        {Object.entries(votes).map(([person, v]) => (
          <span key={person} className="text-xs" style={{ color: theme.color.inkSoft }}>{person} {REACTION_META[v].emoji}</span>
        ))}
        {myVote && <span className="text-xs font-semibold" style={{ color: theme.color.primaryDark }}>Tu {REACTION_META[myVote].emoji}</span>}
      </div>
      <div className="flex gap-2 mt-3">
        {Object.entries(REACTION_META).map(([key, meta]) => (
          <button
            key={key}
            onClick={() => onVote(dish.id, key)}
            className="flex-1 text-lg py-2 flex items-center justify-center"
            style={{ borderRadius: theme.radius.md, background: myVote === key ? theme.color.primarySoft : theme.color.surfaceAlt, border: myVote === key ? `1.5px solid ${theme.color.primary}` : "1px solid transparent" }}
            title={meta.label}
          >
            {meta.emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

const FamilyScreen = ({ onOpenDish }) => {
  const [phase, setPhase] = useState("idle"); // idle | voting | result
  const candidateIds = ["carbonara", "orecchiette-rape", "pollo-curry", "tacos-pollo"];
  const [myVotes, setMyVotes] = useState({});

  const startVote = () => { setPhase("voting"); setMyVotes({}); };

  const winner = useMemo(() => {
    let best = null, bestScore = -1;
    candidateIds.forEach((id) => {
      const votes = MOCK_VOTES[id] || {};
      const score = Object.values(votes).reduce((s, v) => s + REACTION_META[v].weight, 0) + (myVotes[id] ? REACTION_META[myVotes[id]].weight : 0);
      if (score > bestScore) { bestScore = score; best = id; }
    });
    return best;
  }, [myVotes]);

  const allVoted = candidateIds.every((id) => myVotes[id]);

  return (
    <div className="pb-28">
      <TopBar title="Famiglia" />
      <div className="px-4">
        <div className="p-4 flex items-center gap-3" style={{ background: theme.color.surface, borderRadius: theme.radius.lg, border: `1px solid ${theme.color.borderSoft}` }}>
          <div className="flex -space-x-2">
            {FAMILY.members.map((m) => (
              <div key={m} className="flex items-center justify-center text-xs font-semibold" style={{ width: 34, height: 34, borderRadius: "50%", background: theme.color.secondarySoft, color: theme.color.secondaryDark, border: `2px solid ${theme.color.surface}`, fontFamily: theme.font.display }}>{m[0]}</div>
            ))}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>{FAMILY.name}</p>
            <p className="text-xs" style={{ color: theme.color.inkFaint }}>{FAMILY.members.join(", ")}</p>
          </div>
        </div>

        {phase === "idle" && (
          <button onClick={startVote} className="w-full mt-4 py-4 text-sm font-semibold" style={{ background: theme.color.primary, color: "#fff", borderRadius: theme.radius.pill }}>
            Decidiamo la cena
          </button>
        )}

        {phase === "voting" && (
          <div className="mt-5">
            <SectionTitle>Vota le proposte di stasera</SectionTitle>
            <div className="flex flex-col gap-3">
              {candidateIds.map((id) => (
                <FamilyVoteCard key={id} dish={byId(id)} votes={MOCK_VOTES[id] || {}} myVote={myVotes[id]} onVote={(dishId, v) => setMyVotes((p) => ({ ...p, [dishId]: v }))} />
              ))}
            </div>
            <button
              disabled={!allVoted}
              onClick={() => setPhase("result")}
              className="w-full mt-4 py-4 text-sm font-semibold"
              style={{ background: allVoted ? theme.color.primary : theme.color.border, color: allVoted ? "#fff" : theme.color.inkFaint, borderRadius: theme.radius.pill }}
            >
              {allVoted ? "Vedi il risultato" : "Vota tutte le proposte per continuare"}
            </button>
          </div>
        )}

        {phase === "result" && winner && (
          <div className="mt-5 fade-up">
            <p className="text-sm font-medium" style={{ color: theme.color.secondaryDark }}>Abbiamo una scelta</p>
            <h2 className="text-2xl font-semibold mt-1 mb-3" style={{ fontFamily: theme.font.display, color: theme.color.ink }}>{byId(winner).name}</h2>
            <p className="text-sm mb-4" style={{ color: theme.color.inkSoft }}>È il piatto con il consenso più alto.</p>
            <div className="p-4 mb-4" style={{ background: theme.color.secondarySoft, borderRadius: theme.radius.md }}>
              <p className="text-sm" style={{ color: theme.color.secondaryDark }}>Domani ti proporremo un pasto più ricco di verdure per mantenere la settimana equilibrata.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onOpenDish(byId(winner))} className="flex-1 py-3.5 text-sm font-semibold" style={{ background: theme.color.primary, color: "#fff", borderRadius: theme.radius.pill }}>Vedi il piatto</button>
              <button onClick={() => setPhase("idle")} className="px-4 py-3.5 text-sm font-medium" style={{ background: theme.color.surfaceAlt, color: theme.color.ink, borderRadius: theme.radius.pill }}>Chiudi</button>
            </div>
          </div>
        )}

        <div className="mt-7">
          <SectionTitle>Decisioni recenti della famiglia</SectionTitle>
          <div className="flex flex-col gap-2">
            {FAMILY.recentDecisions.map((d, i) => (
              <div key={i} className="flex items-center justify-between p-3" style={{ background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.borderSoft}` }}>
                <span className="text-sm font-medium" style={{ color: theme.color.ink }}>{d.dish}</span>
                <span className="text-xs" style={{ color: theme.color.inkFaint }}>{d.when} · {d.time}</span>
              </div>
            ))}
          </div>
          <p className="text-xs mt-3 text-center" style={{ color: theme.color.inkFaint }}>Questa settimana avete trovato un accordo in media in {FAMILY.avgTime}.</p>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   SCREEN: Friends
   ========================================================================= */
const FriendsScreen = ({ onOpenDish }) => {
  const [privacy, setPrivacy] = useState("Amici stretti");
  const privacyOptions = ["Solo io", "Famiglia", "Amici stretti", "Tutti gli amici", "Community"];

  return (
    <div className="pb-28">
      <TopBar title="Amici" right={<Lock size={16} color={theme.color.inkFaint} />} />
      <div className="px-4">
        <h1 className="text-xl font-semibold mb-4" style={{ fontFamily: theme.font.display, color: theme.color.ink }}>Cosa mangiano i tuoi amici?</h1>

        <div className="flex flex-col gap-2 mb-6">
          {FRIENDS_TODAY.map((f, i) => <FriendChoiceCard key={i} friend={f} onOpen={onOpenDish} />)}
        </div>

        <div className="flex flex-col gap-2 mb-6">
          <div className="p-3 flex items-center gap-2" style={{ background: theme.color.secondarySoft, borderRadius: theme.radius.md }}>
            <Sparkles size={16} color={theme.color.secondaryDark} />
            <p className="text-sm" style={{ color: theme.color.secondaryDark }}>7 tuoi amici mangiano pasta stasera.</p>
          </div>
          <div className="p-3 flex items-center gap-2" style={{ background: theme.color.primarySoft, borderRadius: theme.radius.md }}>
            <TrendingUp size={16} color={theme.color.primaryDark} />
            <p className="text-sm" style={{ color: theme.color.primaryDark }}>Le orecchiette con cime di rapa stanno crescendo nella tua cerchia.</p>
          </div>
          <div className="p-3 flex items-center gap-2" style={{ background: theme.color.surfaceAlt, borderRadius: theme.radius.md }}>
            <Bookmark size={16} color={theme.color.inkSoft} />
            <p className="text-sm" style={{ color: theme.color.inkSoft }}>3 amici hanno salvato "Poke bowl di salmone".</p>
          </div>
        </div>

        <SectionTitle>Chi può vedere le tue scelte</SectionTitle>
        <div className="flex flex-col gap-2 mb-4">
          {privacyOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setPrivacy(opt)}
              className="flex items-center justify-between px-4 py-3 text-sm font-medium"
              style={{ borderRadius: theme.radius.md, border: `1.5px solid ${privacy === opt ? theme.color.primary : theme.color.border}`, background: privacy === opt ? theme.color.primarySoft : theme.color.surface, color: theme.color.ink }}
            >
              {opt}
              {privacy === opt && <Check size={16} color={theme.color.primary} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   SCREEN: Profile
   ========================================================================= */
const ProfileScreen = ({ onOpenDish }) => {
  const improve = pick(DISHES.filter((d) => d.tags.includes("Vegetariano") || d.seasonal), 3);
  return (
    <div className="pb-28">
      <TopBar title="Profilo" right={<Settings size={18} color={theme.color.inkFaint} />} />
      <div className="px-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center justify-center text-lg font-semibold" style={{ width: 56, height: 56, borderRadius: "50%", background: theme.color.primarySoft, color: theme.color.primaryDark, fontFamily: theme.font.display }}>L</div>
          <div>
            <p className="text-lg font-semibold" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>Luca</p>
            <p className="text-xs" style={{ color: theme.color.inkFaint }}>Famiglia · Casa Rossi</p>
          </div>
        </div>

        <p className="text-sm font-medium mb-3" style={{ color: theme.color.secondaryDark }}>Il tuo mese</p>
        <FoodScoreCard score={7.6} history={[6.2, 6.8, 7.0, 7.1, 7.4, 7.6]} />

        <div className="flex flex-col gap-2 mt-4 mb-6">
          {[
            "Stai mangiando più verdure rispetto al mese scorso.",
            "Questa settimana hai cucinato 5 volte a casa.",
            "Hai provato 4 nuovi piatti.",
            "Il 62% dei tuoi pasti conteneva ingredienti di stagione.",
          ].map((t, i) => (
            <div key={i} className="flex items-start gap-2 p-3" style={{ background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.borderSoft}` }}>
              <Info size={15} color={theme.color.secondaryDark} style={{ marginTop: 2, flexShrink: 0 }} />
              <p className="text-sm" style={{ color: theme.color.ink }}>{t}</p>
            </div>
          ))}
        </div>

        <SectionTitle>Per migliorare questa settimana</SectionTitle>
        <p className="text-sm mb-3" style={{ color: theme.color.inkSoft }}>Questa settimana possiamo aggiungere un po' più di varietà.</p>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {improve.map((d) => <DishCard key={d.id} dish={d} onOpen={onOpenDish} compact />)}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   OVERLAY: Dish Detail
   ========================================================================= */
const DishDetailScreen = ({ dish, onBack, onChoose, onSave, isSaved, onAddToShoppingList }) => (
  <div className="fixed inset-0 z-30 overflow-y-auto no-scrollbar pop-in" style={{ background: theme.color.bg, maxWidth: 480, margin: "0 auto" }}>
    <div style={{ height: 260, background: `linear-gradient(135deg, hsl(${(dish.name.length*37)%360},38%,70%), hsl(${(dish.name.length*37+30)%360},32%,55%))`, position: "relative" }}>
      <button onClick={onBack} className="absolute top-5 left-4 p-2" style={{ background: "rgba(255,255,255,0.85)", borderRadius: theme.radius.pill }}>
        <ArrowLeft size={18} color={theme.color.ink} />
      </button>
      <button onClick={() => onSave(dish)} className="absolute top-5 right-4 p-2" style={{ background: "rgba(255,255,255,0.85)", borderRadius: theme.radius.pill }}>
        <Bookmark size={18} color={theme.color.primary} fill={isSaved ? theme.color.primary : "none"} />
      </button>
    </div>
    <div className="px-4 -mt-6 relative">
      <div className="p-5" style={{ background: theme.color.surface, borderRadius: theme.radius.xl, boxShadow: theme.shadow.pop }}>
        <div className="flex flex-wrap gap-1.5 mb-2">
          <SeasonalityBadge dish={dish} />
          <Badge tone="gold" icon={<Star size={12} />}>{dish.score.toFixed(1)}/10</Badge>
          {dish.region !== "—" && <Badge icon={<MapPin size={12} />}>{dish.region}</Badge>}
        </div>
        <h1 className="text-2xl font-semibold leading-tight" style={{ fontFamily: theme.font.display, color: theme.color.ink }}>{dish.name}</h1>

        <div className="grid grid-cols-4 gap-2 mt-4">
          <NutritionalBadge label="minuti" value={dish.time} />
          <NutritionalBadge label="difficoltà" value={dish.difficulty} />
          <NutritionalBadge label="a persona" value={`€${dish.cost.toFixed(2)}`} />
          <NutritionalBadge label="kcal" value={dish.kcal} />
        </div>

        <div className="mt-4 p-3.5 flex items-start gap-2" style={{ background: theme.color.secondarySoft, borderRadius: theme.radius.md }}>
          <Sparkles size={16} color={theme.color.secondaryDark} style={{ marginTop: 2, flexShrink: 0 }} />
          <div>
            <p className="text-xs font-semibold mb-0.5" style={{ color: theme.color.secondaryDark }}>Perché te lo consigliamo</p>
            <p className="text-sm" style={{ color: theme.color.secondaryDark }}>{dish.why}</p>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold mb-2" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>Ingredienti (4 persone)</h3>
          <div className="flex flex-col gap-1.5">
            {dish.ingredients.map((ing, i) => (
              <div key={i} className="flex items-center gap-2 text-sm" style={{ color: theme.color.inkSoft }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: theme.color.primary, flexShrink: 0 }} />
                {ing}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold mb-2" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>Preparazione</h3>
          <div className="flex flex-col gap-3">
            {dish.steps.map((s, i) => (
              <div key={i} className="flex gap-3">
                <span className="flex items-center justify-center flex-shrink-0 text-xs font-semibold" style={{ width: 22, height: 22, borderRadius: "50%", background: theme.color.primarySoft, color: theme.color.primaryDark }}>{i + 1}</span>
                <p className="text-sm leading-snug" style={{ color: theme.color.inkSoft }}>{s}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold mb-2" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>Possibili sostituzioni</h3>
          <div className="flex flex-col gap-1.5">
            {dish.substitutions.map((s, i) => <p key={i} className="text-sm" style={{ color: theme.color.inkSoft }}>• {s}</p>)}
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold mb-2" style={{ color: theme.color.ink, fontFamily: theme.font.display }}>Nutrienti principali</h3>
          <div className="grid grid-cols-4 gap-2">
            {Object.entries(dish.nutrients).map(([k, v]) => <NutritionalBadge key={k} label={k} value={v} />)}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 my-5">
        <button onClick={() => onChoose(dish)} className="w-full py-4 text-sm font-semibold" style={{ background: theme.color.primary, color: "#fff", borderRadius: theme.radius.pill }}>Cucino questo</button>
        <div className="flex gap-2">
          <button onClick={() => onAddToShoppingList(dish)} className="flex-1 py-3 text-sm font-medium flex items-center justify-center gap-1.5" style={{ background: theme.color.surfaceAlt, color: theme.color.ink, borderRadius: theme.radius.pill }}><ShoppingCart size={14} /> Lista spesa</button>
          <button className="flex-1 py-3 text-sm font-medium flex items-center justify-center gap-1.5" style={{ background: theme.color.surfaceAlt, color: theme.color.ink, borderRadius: theme.radius.pill }}><Users size={14} /> Proponi</button>
          <button className="flex-1 py-3 text-sm font-medium flex items-center justify-center gap-1.5" style={{ background: theme.color.surfaceAlt, color: theme.color.ink, borderRadius: theme.radius.pill }}><Share2 size={14} /> Condividi</button>
        </div>
      </div>
    </div>
  </div>
);

/* =========================================================================
   OVERLAY: Shopping List
   ========================================================================= */
const CATEGORY_MAP = {
  "Verdura e frutta": ["zucchine","cime di rapa","carote","sedano","cipolla","pomodorini","pomodori","melanzane","asparagi","funghi","zucca","insalata","limone","avocado","cetriolo","patate","basilico","prezzemolo","menta","rosmarino","salvia","aglio","peperoncino","germogli","zenzero"],
  "Carne e pesce": ["pollo","macinato","guanciale","pancetta","salmone","orata","baccalà","gamberi","manzo","tacchino","tonno"],
  "Latticini": ["parmigiano","pecorino","mozzarella","burrata","feta","uova","besciamella","burro","latte"],
  "Dispensa": ["pasta","riso","farro","orzo","couscous","noodles","tortillas","pane","ceci","lenticchie","fagioli","olio","curry","tahina","salsa di soia","passata","pelati","concentrato","vino"],
};
const categorize = (ingredient) => {
  const low = ingredient.toLowerCase();
  for (const [cat, words] of Object.entries(CATEGORY_MAP)) {
    if (words.some((w) => low.includes(w))) return cat;
  }
  return "Altro";
};

const ShoppingListScreen = ({ items, onBack, onToggle, onRemove }) => {
  const grouped = useMemo(() => {
    const g = { "Verdura e frutta": [], "Carne e pesce": [], "Dispensa": [], "Latticini": [], "Altro": [] };
    items.forEach((it) => g[categorize(it.name)].push(it));
    return g;
  }, [items]);

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto no-scrollbar pop-in" style={{ background: theme.color.bg, maxWidth: 480, margin: "0 auto" }}>
      <TopBar title="Lista della spesa" onBack={onBack} />
      <div className="px-4 pb-10">
        {items.length === 0 && (
          <div className="text-center py-16">
            <ShoppingCart size={32} color={theme.color.inkFaint} className="mx-auto mb-3" />
            <p className="text-sm" style={{ color: theme.color.inkFaint }}>La lista è vuota. Aggiungi ingredienti da un piatto.</p>
          </div>
        )}
        {Object.entries(grouped).filter(([, arr]) => arr.length).map(([cat, arr]) => (
          <div key={cat} className="mb-5">
            <p className="text-sm font-semibold mb-2" style={{ color: theme.color.secondaryDark }}>{cat}</p>
            <div className="flex flex-col gap-2">
              {arr.map((it, i) => (
                <div key={it.name + i} className="flex items-center gap-3 p-3" style={{ background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.borderSoft}` }}>
                  <button onClick={() => onToggle(it.name)} className="flex items-center justify-center flex-shrink-0" style={{ width: 22, height: 22, borderRadius: 7, border: `1.5px solid ${it.checked ? theme.color.secondary : theme.color.border}`, background: it.checked ? theme.color.secondary : "transparent" }}>
                    {it.checked && <Check size={13} color="#fff" />}
                  </button>
                  <span className="flex-1 text-sm" style={{ color: it.checked ? theme.color.inkFaint : theme.color.ink, textDecoration: it.checked ? "line-through" : "none" }}>{it.name}</span>
                  <span className="text-[11px]" style={{ color: theme.color.inkFaint }}>{it.dish}</span>
                  <button onClick={() => onRemove(it.name)}><X size={14} color={theme.color.inkFaint} /></button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {items.length > 0 && (
          <button className="w-full py-4 mt-2 text-sm font-semibold" style={{ background: theme.color.surfaceAlt, color: theme.color.inkFaint, borderRadius: theme.radius.pill }}>Compra online (presto disponibile)</button>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   OVERLAY: Playlist detail
   ========================================================================= */
const PlaylistDetailScreen = ({ playlist, onBack, onOpenDish }) => (
  <div className="fixed inset-0 z-30 overflow-y-auto no-scrollbar pop-in" style={{ background: theme.color.bg, maxWidth: 480, margin: "0 auto" }}>
    <TopBar title={playlist.title} onBack={onBack} />
    <div className="px-4">
      <div style={{ height: 140, borderRadius: theme.radius.lg, background: `linear-gradient(135deg, ${theme.color.secondary}, ${theme.color.primary})` }} className="mb-4 flex items-end p-4">
        <div>
          <p className="text-white text-xs font-medium opacity-90">{playlist.count} piatti · {playlist.creator}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {playlist.dishes.map((id) => {
          const d = byId(id);
          return (
            <button key={id} onClick={() => onOpenDish(d)} className="flex items-center gap-3 p-3 text-left" style={{ background: theme.color.surface, borderRadius: theme.radius.md, border: `1px solid ${theme.color.borderSoft}` }}>
              <div style={{ width: 48, height: 48, borderRadius: theme.radius.sm, background: `linear-gradient(135deg, hsl(${(d.name.length*37)%360},38%,72%), hsl(${(d.name.length*37+30)%360},32%,58%))`, flexShrink: 0 }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: theme.color.ink }}>{d.name}</p>
                <p className="text-xs" style={{ color: theme.color.inkFaint }}>{d.time} min · €{d.cost.toFixed(2)}</p>
              </div>
              <ChevronRight size={16} color={theme.color.inkFaint} />
            </button>
          );
        })}
      </div>
    </div>
  </div>
);

/* =========================================================================
   Toast (lightweight confirmation)
   ========================================================================= */
const Toast = ({ message }) => (
  <div className="fixed left-1/2 z-40 pop-in" style={{ bottom: 88, transform: "translateX(-50%)", maxWidth: 400 }}>
    <div className="flex items-center gap-2 px-4 py-3" style={{ background: theme.color.ink, borderRadius: theme.radius.pill, boxShadow: theme.shadow.pop }}>
      <Check size={15} color={theme.color.secondary} />
      <span className="text-sm text-white">{message}</span>
    </div>
  </div>
);

/* =========================================================================
   ROOT APP
   ========================================================================= */
export default function App() {
  const [onboarded, setOnboarded] = useState(false);
  const [tab, setTab] = useState("today");
  const [overlay, setOverlay] = useState(null); // { type: 'dish'|'shopping'|'playlist', payload }
  const [savedIds, setSavedIds] = useState(new Set());
  const [shoppingItems, setShoppingItems] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2200); };

  const openDish = (dish) => setOverlay({ type: "dish", payload: dish });
  const openPlaylist = (pl) => setOverlay({ type: "playlist", payload: pl });
  const closeOverlay = () => setOverlay(null);

  const chooseDish = (dish) => {
    showToast(`Hai scelto: ${dish.name}`);
    closeOverlay();
  };

  const toggleSave = (dish) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      next.has(dish.id) ? next.delete(dish.id) : next.add(dish.id);
      return next;
    });
  };

  const addToShoppingList = (dish) => {
    setShoppingItems((prev) => {
      const existingNames = new Set(prev.map((i) => i.name));
      const additions = dish.ingredients.filter((i) => !existingNames.has(i)).map((i) => ({ name: i, dish: dish.name, checked: false }));
      return [...prev, ...additions];
    });
    showToast("Ingredienti aggiunti alla lista della spesa");
  };

  const toggleShoppingItem = (name) => setShoppingItems((prev) => prev.map((i) => (i.name === name ? { ...i, checked: !i.checked } : i)));
  const removeShoppingItem = (name) => setShoppingItems((prev) => prev.filter((i) => i.name !== name));

  if (!onboarded) {
    return (
      <div style={{ fontFamily: theme.font.body }}>
        <FontLoader />
        <OnboardingScreen onDone={() => setOnboarded(true)} />
      </div>
    );
  }

  return (
    <div style={{ fontFamily: theme.font.body, background: theme.color.bg, minHeight: "100vh", maxWidth: 480, margin: "0 auto", position: "relative" }}>
      <FontLoader />

      {tab === "today" && <TodayScreen onOpenDish={openDish} onChooseDish={chooseDish} savedIds={savedIds} />}
      {tab === "discover" && <DiscoverScreen onOpenDish={openDish} onOpenPlaylist={openPlaylist} />}
      {tab === "family" && <FamilyScreen onOpenDish={openDish} />}
      {tab === "friends" && <FriendsScreen onOpenDish={openDish} />}
      {tab === "profile" && <ProfileScreen onOpenDish={openDish} />}

      <button
        onClick={() => setOverlay({ type: "shopping" })}
        className="fixed z-20 flex items-center justify-center"
        style={{ bottom: 76, right: "calc(50% - 220px)", width: 48, height: 48, borderRadius: "50%", background: theme.color.ink, boxShadow: theme.shadow.pop }}
      >
        <ShoppingCart size={19} color="#fff" />
        {shoppingItems.length > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center text-[10px] font-bold text-white" style={{ width: 18, height: 18, borderRadius: "50%", background: theme.color.primary }}>
            {shoppingItems.length}
          </span>
        )}
      </button>

      <BottomNavigation active={tab} onChange={setTab} />

      {overlay?.type === "dish" && (
        <DishDetailScreen
          dish={overlay.payload}
          onBack={closeOverlay}
          onChoose={chooseDish}
          onSave={toggleSave}
          isSaved={savedIds.has(overlay.payload.id)}
          onAddToShoppingList={addToShoppingList}
        />
      )}
      {overlay?.type === "shopping" && (
        <ShoppingListScreen items={shoppingItems} onBack={closeOverlay} onToggle={toggleShoppingItem} onRemove={removeShoppingItem} />
      )}
      {overlay?.type === "playlist" && (
        <PlaylistDetailScreen playlist={overlay.payload} onBack={closeOverlay} onOpenDish={openDish} />
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
