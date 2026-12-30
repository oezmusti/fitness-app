import type { Recipe } from '../types';

/**
 * Alle Rezepte. Mengen und Nährwerte gelten pro Portion.
 * Die id beginnt mit der Kategorie, F Frühstück, M Mittag, A Abend, C Cheat oder S Snack, und darf nur einmal vorkommen.
 */
export const recipes: Recipe[] = [
  {
    id: 'F1',
    name: 'Skyr-Porridge mit Beeren',
    minutes: 8,
    grams: 560,
    kcal: 500,
    protein: 42,
    carbs: 58,
    fat: 9,
    equipment: 'Topf oder Mikrowelle',
    ingredients: [
      {
        name: 'Haferflocken',
        grams: 55,
      },
      {
        name: 'Milch 1,5 %',
        grams: 150,
      },
      {
        name: 'Skyr natur',
        grams: 250,
      },
      {
        name: 'Beeren (TK)',
        grams: 100,
      },
      {
        name: 'Chiasamen',
        grams: 5,
      },
    ],
    seasoning: 'Zimt, Süßstoff nach Geschmack',
    steps: [
      'Haferflocken und Milch 3–4 Minuten köcheln (Mikrowelle: 2 Minuten bei 600 W, einmal umrühren).',
      'Kurz abkühlen lassen, Skyr unterrühren und mit Beeren, Chia und Zimt servieren.',
    ],
    tip: 'Skyr erst nach dem Kochen zugeben, sonst flockt er aus.',
  },
  {
    id: 'F2',
    name: 'Türkisches Menemen',
    minutes: 12,
    grams: 604,
    kcal: 450,
    protein: 34,
    carbs: 37,
    fat: 17,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Eier',
        grams: 110,
      },
      {
        name: 'Eiklar',
        grams: 120,
      },
      {
        name: 'Tomaten',
        grams: 200,
      },
      {
        name: 'Paprika',
        grams: 80,
      },
      {
        name: 'Zwiebel',
        grams: 30,
      },
      {
        name: 'Olivenöl',
        grams: 4,
      },
      {
        name: 'Vollkornbrot',
        grams: 60,
      },
    ],
    seasoning: 'Pul Biber, Salz, Pfeffer, Petersilie',
    steps: [
      'Zwiebel und Paprika im Öl 3 Minuten anbraten.',
      'Tomaten würfeln, zugeben und 4 Minuten einkochen.',
      'Eier und Eiklar einrühren und cremig stocken lassen.',
      'Mit Brot essen.',
    ],
    tip: '110 g Ei sind 2 Eier Größe M.',
  },
  {
    id: 'F3',
    name: 'Bananen-Protein-Pancakes',
    minutes: 12,
    grams: 448,
    kcal: 505,
    protein: 42,
    carbs: 53,
    fat: 12,
    equipment: 'Mixer oder Thermomix, Pfanne',
    ingredients: [
      {
        name: 'Banane',
        grams: 100,
      },
      {
        name: 'Eier',
        grams: 55,
      },
      {
        name: 'Eiklar',
        grams: 120,
      },
      {
        name: 'Haferflocken',
        grams: 45,
      },
      {
        name: 'Magerquark',
        grams: 125,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: '1/2 TL Backpulver, Zimt',
    steps: [
      'Banane, Ei, Eiklar, Haferflocken und Backpulver glatt mixen (Thermomix: 20 Sek./Stufe 6).',
      'Im Öl kleine Pancakes ausbacken und den Quark als Topping dazugeben.',
    ],
    tip: 'Kleine Pancakes lassen sich leichter wenden.',
  },
  {
    id: 'F4',
    name: 'Quark-Bowl Apfel-Zimt',
    minutes: 5,
    grams: 450,
    kcal: 465,
    protein: 37,
    carbs: 53,
    fat: 10,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Magerquark',
        grams: 250,
      },
      {
        name: 'Apfel',
        grams: 150,
      },
      {
        name: 'Haferflocken',
        grams: 35,
      },
      {
        name: 'Walnüsse',
        grams: 10,
      },
      {
        name: 'Honig',
        grams: 5,
      },
    ],
    seasoning: 'Zimt, etwas Wasser',
    steps: [
      'Quark mit einem Schluck Wasser cremig rühren.',
      'Apfel würfeln und mit Haferflocken, gehackten Walnüssen, Honig und Zimt daraufgeben.',
    ],
    tip: 'Gefrorene Beeren statt Apfel gehen genauso.',
  },
  {
    id: 'F5',
    name: 'Lachs-Frischkäse-Brot',
    minutes: 5,
    grams: 395,
    kcal: 485,
    protein: 38,
    carbs: 49,
    fat: 13,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Vollkornbrot',
        grams: 110,
      },
      {
        name: 'Räucherlachs',
        grams: 60,
      },
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 125,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
    ],
    seasoning: 'Zitrone, Dill, Pfeffer',
    steps: [
      'Brot mit körnigem Frischkäse bestreichen.',
      'Lachs und Gurkenscheiben darauflegen, mit Zitrone, Dill und Pfeffer würzen.',
    ],
    tip: 'Günstiger wird es mit Thunfisch aus der Dose statt Lachs.',
  },
  {
    id: 'F6',
    name: 'Overnight Oats Schoko',
    minutes: 5,
    grams: 473,
    kcal: 505,
    protein: 41,
    carbs: 58,
    fat: 9,
    equipment: 'ohne Kochen, über Nacht',
    ingredients: [
      {
        name: 'Haferflocken',
        grams: 50,
      },
      {
        name: 'Skyr natur',
        grams: 250,
      },
      {
        name: 'Milch 1,5 %',
        grams: 100,
      },
      {
        name: 'Backkakao',
        grams: 8,
      },
      {
        name: 'Banane',
        grams: 60,
      },
      {
        name: 'Erdnussmus',
        grams: 5,
      },
    ],
    seasoning: 'Süßstoff nach Geschmack',
    steps: [
      'Alles außer der Banane verrühren und über Nacht kalt stellen.',
      'Morgens Banane in Scheiben darauflegen.',
    ],
    tip: 'Im Schraubglas auch für unterwegs geeignet.',
  },
  {
    id: 'F7',
    name: 'Himbeer-Grießbrei mit Skyr',
    minutes: 10,
    grams: 575,
    kcal: 440,
    protein: 36,
    carbs: 58,
    fat: 5,
    equipment: 'Topf oder Thermomix',
    ingredients: [
      {
        name: 'Weichweizengrieß',
        grams: 45,
      },
      {
        name: 'Milch 1,5 %',
        grams: 250,
      },
      {
        name: 'Skyr natur',
        grams: 200,
      },
      {
        name: 'Beeren (TK)',
        grams: 80,
      },
    ],
    seasoning: 'Vanille, Süßstoff nach Geschmack',
    steps: [
      'Grieß in die heiße Milch rühren, aufkochen und 5 Minuten quellen lassen.',
      'Vom Herd nehmen, Skyr unterrühren, Beeren dazu.',
    ],
    tip: 'Thermomix: Milch und Grieß 9 Min./90 °C/Stufe 2, danach Skyr kurz unterrühren.',
  },
  {
    id: 'F8',
    name: 'Sucuk-Omelett',
    minutes: 10,
    grams: 470,
    kcal: 450,
    protein: 39,
    carbs: 29,
    fat: 18,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Eier',
        grams: 110,
      },
      {
        name: 'Eiklar',
        grams: 120,
      },
      {
        name: 'Geflügel-Sucuk (halal)',
        grams: 30,
      },
      {
        name: 'Tomaten',
        grams: 100,
      },
      {
        name: 'Spinat (TK)',
        grams: 50,
      },
      {
        name: 'Vollkornbrot',
        grams: 60,
      },
    ],
    seasoning: 'Pfeffer, Pul Biber',
    steps: [
      'Sucuk ohne Öl anbraten.',
      'Aufgetauten Spinat und Tomaten kurz mitbraten.',
      'Verquirlte Eier und Eiklar darübergießen und stocken lassen.',
      'Brot dazu.',
    ],
    tip: 'Sucuk ist salzig, deshalb kein extra Salz nötig.',
  },
  {
    id: 'F9',
    name: 'Herzhafter Frühstücksteller',
    minutes: 10,
    grams: 520,
    kcal: 470,
    protein: 39,
    carbs: 39,
    fat: 16,
    equipment: 'Topf',
    ingredients: [
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 200,
      },
      {
        name: 'Eier',
        grams: 55,
      },
      {
        name: 'Vollkornbrötchen',
        grams: 65,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
      {
        name: 'Tomaten',
        grams: 100,
      },
    ],
    seasoning: 'Schnittlauch, Pfeffer',
    steps: [
      'Ei 8–10 Minuten kochen.',
      'Frischkäse mit Schnittlauch und Pfeffer würzen, mit Gemüse, Ei und Brötchen anrichten.',
    ],
    tip: 'Mehrere Eier auf einmal kochen, sie halten gekühlt einige Tage.',
  },
  {
    id: 'F10',
    name: 'Baked Oats aus dem Airfryer',
    minutes: 20,
    grams: 430,
    kcal: 500,
    protein: 40,
    carbs: 56,
    fat: 10,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Haferflocken',
        grams: 50,
      },
      {
        name: 'Banane',
        grams: 70,
      },
      {
        name: 'Eier',
        grams: 55,
      },
      {
        name: 'Magerquark',
        grams: 200,
      },
      {
        name: 'Backkakao',
        grams: 5,
      },
      {
        name: 'Beeren (TK)',
        grams: 50,
      },
    ],
    seasoning: '1/2 TL Backpulver, Süßstoff',
    steps: [
      'Banane zerdrücken und mit Haferflocken, Ei, Kakao, Backpulver und 100 g Quark verrühren.',
      'In einer hitzefesten Form bei 170 °C 13–15 Minuten backen.',
      'Restlichen Quark und Beeren daraufgeben.',
    ],
    tip: 'Schmeckt wie warmer Schokokuchen.',
  },
  {
    id: 'M1',
    name: 'Thunfisch-Kichererbsen-Salat',
    minutes: 5,
    grams: 645,
    kcal: 560,
    protein: 56,
    carbs: 48,
    fat: 12,
    price: 4.21,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Thunfisch im eigenen Saft, abgetropft',
        grams: 150,
      },
      {
        name: 'Kichererbsen (Dose), abgetropft',
        grams: 265,
      },
      {
        name: 'Mischsalat',
        grams: 100,
      },
      {
        name: 'Tomaten',
        grams: 125,
      },
      {
        name: 'Olivenöl',
        grams: 5,
      },
    ],
    seasoning: 'Zitronensaft, Salz, Pfeffer',
    steps: [
      'Kichererbsen abgießen.',
      'Mit Thunfisch, Salat und Tomaten in einer Box mischen, mit Öl, Zitrone, Salz und Pfeffer abschmecken.',
    ],
    tip: 'Sehr ballaststoffreich. Wem das zu viel ist, nimmt die halbe Dose und dazu ein Brötchen.',
  },
  {
    id: 'M2',
    name: 'Thunfisch-Reis-Bowl',
    minutes: 5,
    grams: 675,
    kcal: 645,
    protein: 59,
    carbs: 90,
    fat: 5,
    price: 4.56,
    equipment: 'Mikrowelle',
    ingredients: [
      {
        name: 'Express-Basmatireis',
        grams: 250,
      },
      {
        name: 'Thunfisch im eigenen Saft, abgetropft',
        grams: 150,
      },
      {
        name: 'Skyr natur',
        grams: 125,
      },
      {
        name: 'Gurke',
        grams: 150,
      },
    ],
    seasoning: 'Sojasauce oder Salz, Chili, Zitrone',
    steps: [
      'Reis im Beutel nach Packung erwärmen.',
      'Thunfisch und Gurke daraufgeben.',
      'Skyr mit Zitrone, Salz und Chili zu einer Sauce verrühren.',
    ],
    tip: 'Eine der sättigendsten Optionen, gut an Trainingstagen.',
  },
  {
    id: 'M3',
    name: 'Belegte Brötchen mit Frischkäse und Ei',
    minutes: 5,
    grams: 540,
    kcal: 685,
    protein: 51,
    carbs: 65,
    fat: 23,
    price: 3.48,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Vollkornbrötchen',
        grams: 130,
      },
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 200,
      },
      {
        name: 'Eier',
        grams: 110,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
    ],
    seasoning: 'Salz, Pfeffer',
    steps: [
      'Brötchen aufschneiden und mit körnigem Frischkäse, Eischeiben und Gurke belegen.',
      'Den Rest Frischkäse dazu löffeln.',
    ],
    tip: 'Bereits gekochte Eier gibt es bei Rewe im 10er-Pack, der Rest reicht für die Woche.',
  },
  {
    id: 'M4',
    name: 'Lachs-Brötchen mit Skyr-Creme',
    minutes: 5,
    grams: 530,
    kcal: 640,
    protein: 56,
    carbs: 66,
    fat: 14,
    price: 5.87,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Vollkornbrötchen',
        grams: 130,
      },
      {
        name: 'Räucherlachs',
        grams: 100,
      },
      {
        name: 'Skyr natur',
        grams: 200,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
    ],
    seasoning: 'Zitrone, Dill, Pfeffer',
    steps: [
      'Einen Teil Skyr mit Zitrone, Dill und Pfeffer verrühren und auf die Brötchen streichen.',
      'Mit Lachs und Gurke belegen, restlichen Skyr dazu essen.',
    ],
    tip: 'Das teuerste Mittagessen im Buch, eher für einmal pro Woche.',
  },
  {
    id: 'M5',
    name: 'Mexikanischer Thunfisch-Bohnen-Salat',
    minutes: 5,
    grams: 720,
    kcal: 605,
    protein: 68,
    carbs: 63,
    fat: 5,
    price: 4.76,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Thunfisch im eigenen Saft, abgetropft',
        grams: 150,
      },
      {
        name: 'Kidneybohnen (Dose), abgetropft',
        grams: 255,
      },
      {
        name: 'Mais (Dose), abgetropft',
        grams: 140,
      },
      {
        name: 'Paprika',
        grams: 100,
      },
      {
        name: 'Skyr natur',
        grams: 75,
      },
    ],
    seasoning: 'Limette, Chili, Kreuzkümmel, Salz',
    steps: [
      'Bohnen und Mais abgießen, Paprika würfeln.',
      'Alles mit Thunfisch mischen.',
      'Skyr mit Limette und Gewürzen als Dressing unterheben.',
    ],
    tip: 'Schmeckt auch in einem Wrap.',
  },
  {
    id: 'M6',
    name: 'Linsensalat mit Hirtenkäse',
    minutes: 5,
    grams: 690,
    kcal: 545,
    protein: 50,
    carbs: 42,
    fat: 16,
    price: 5.75,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Linsen (Dose), abgetropft',
        grams: 265,
      },
      {
        name: 'Hirtenkäse leicht',
        grams: 100,
      },
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 100,
      },
      {
        name: 'Tomaten',
        grams: 125,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
    ],
    seasoning: 'Essig oder Zitrone, Pfeffer, Kräuter',
    steps: [
      'Linsen abgießen.',
      'Gemüse schneiden, Hirtenkäse zerbröseln und alles mit Frischkäse, Zitrone und Pfeffer mischen.',
    ],
    tip: 'Linsen mit der Zutatenliste „Linsen, Wasser, Salz“ nehmen, manche Dosen enthalten Speck.',
  },
  {
    id: 'M7',
    name: 'Süßer Skyr-Lunch',
    minutes: 3,
    grams: 680,
    kcal: 650,
    protein: 64,
    carbs: 79,
    fat: 5,
    price: 1.64,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Skyr natur',
        grams: 500,
      },
      {
        name: 'Haferflocken',
        grams: 60,
      },
      {
        name: 'Banane',
        grams: 120,
      },
    ],
    seasoning: 'Zimt',
    steps: ['Haferflocken und Banane direkt in den Skyr-Becher geben, umrühren, fertig.'],
    tip: 'Günstigste Option im Buch. Haferflocken einmal kaufen und im Büro lassen.',
  },
  {
    id: 'M8',
    name: 'Couscoussalat-Upgrade',
    minutes: 3,
    grams: 500,
    kcal: 580,
    protein: 57,
    carbs: 54,
    fat: 14,
    price: 4.96,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Couscoussalat (Kühlregal)',
        grams: 200,
      },
      {
        name: 'Thunfisch im eigenen Saft, abgetropft',
        grams: 150,
      },
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 100,
      },
      {
        name: 'Mischsalat',
        grams: 50,
      },
    ],
    seasoning: 'Zitrone, Pfeffer',
    steps: ['Fertigen Couscoussalat mit Thunfisch und Salat mischen, Frischkäse daraufgeben.'],
    tip: 'So werden aus rund 9 g Protein im Fertigsalat über 50 g.',
  },
  {
    id: 'M9',
    name: 'Räucherforelle mit Brötchen',
    minutes: 5,
    grams: 605,
    kcal: 630,
    protein: 63,
    carbs: 68,
    fat: 10,
    price: 5.67,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Forellenfilet, geräuchert',
        grams: 125,
      },
      {
        name: 'Vollkornbrötchen',
        grams: 130,
      },
      {
        name: 'Skyr natur',
        grams: 200,
      },
      {
        name: 'Gurke',
        grams: 150,
      },
    ],
    seasoning: 'Zitrone, Dill, Salz, Pfeffer',
    steps: [
      'Skyr mit Zitrone, Dill, Salz und gewürfelter Gurke zu einem schnellen Cacık verrühren.',
      'Mit Forelle und Brötchen essen.',
    ],
    tip: 'Gute Abwechslung, wenn dir Thunfisch zu viel wird.',
  },
  {
    id: 'M10',
    name: 'Halal-Hähnchen-Wraps',
    minutes: 5,
    grams: 534,
    kcal: 660,
    protein: 54,
    carbs: 71,
    fat: 15,
    price: 8.44,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Vollkorn-Wrap',
        grams: 124,
      },
      {
        name: 'Hähnchenaufschnitt (halal)',
        grams: 100,
      },
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 100,
      },
      {
        name: 'Skyr natur',
        grams: 100,
      },
      {
        name: 'Mischsalat',
        grams: 50,
      },
      {
        name: 'Tomaten',
        grams: 60,
      },
    ],
    seasoning: 'Senf, Pul Biber',
    steps: [
      'Zwei Wraps mit einer Mischung aus Skyr, Frischkäse und Senf bestreichen.',
      'Aufschnitt, Salat und Tomaten verteilen und fest einrollen.',
    ],
    tip: 'Nur wenn dein Rewe halal-zertifizierten Aufschnitt führt. Sonst mit Thunfisch oder Ei.',
  },
  {
    id: 'M11',
    name: 'Räuchertofu-Reis-Bowl',
    minutes: 5,
    grams: 615,
    kcal: 755,
    protein: 41,
    carbs: 94,
    fat: 23,
    price: 4.32,
    equipment: 'Mikrowelle',
    ingredients: [
      {
        name: 'Express-Basmatireis',
        grams: 250,
      },
      {
        name: 'Räuchertofu',
        grams: 175,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
      {
        name: 'Karotten',
        grams: 80,
      },
      {
        name: 'Sojasauce',
        grams: 10,
      },
    ],
    seasoning: 'Chili, Limette',
    steps: [
      'Reis erwärmen.',
      'Tofu und Gemüse würfeln, daraufgeben und mit Sojasauce, Limette und Chili würzen.',
    ],
    tip: 'Räuchertofu ist verzehrfertig und braucht keine Pfanne.',
  },
  {
    id: 'M12',
    name: 'Caprese-Brötchen und Skyr',
    minutes: 5,
    grams: 605,
    kcal: 680,
    protein: 59,
    carbs: 70,
    fat: 16,
    price: 4.37,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'Vollkornbrötchen',
        grams: 130,
      },
      {
        name: 'Mozzarella light',
        grams: 125,
      },
      {
        name: 'Tomaten',
        grams: 150,
      },
      {
        name: 'Skyr natur',
        grams: 200,
      },
    ],
    seasoning: 'Basilikum, Pfeffer, Zimt oder Süßstoff für den Skyr',
    steps: ['Brötchen mit Mozzarella, Tomaten und Basilikum belegen.', 'Skyr als Nachtisch.'],
    tip: 'Auf „mikrobielles Lab“ in der Zutatenliste achten.',
  },
  {
    id: 'M13',
    name: 'Mikrowellen-Chili sin Carne',
    minutes: 7,
    grams: 780,
    kcal: 720,
    protein: 52,
    carbs: 91,
    fat: 12,
    price: 3.96,
    equipment: 'Mikrowelle',
    ingredients: [
      {
        name: 'Express-Basmatireis',
        grams: 125,
      },
      {
        name: 'Kidneybohnen (Dose), abgetropft',
        grams: 255,
      },
      {
        name: 'Passata',
        grams: 200,
      },
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 200,
      },
    ],
    seasoning: 'Chili, Kreuzkümmel, Salz',
    steps: [
      'Bohnen abgießen, mit Passata und Gewürzen in einer Schüssel 3 Minuten erhitzen.',
      'Reis erwärmen, Chili daraufgeben und mit Frischkäse toppen.',
    ],
    tip: 'Der halbe Reisbeutel bleibt gekühlt für den nächsten Tag übrig.',
  },
  {
    id: 'M14',
    name: 'Zwei-Minuten-Notlösung',
    minutes: 2,
    grams: 550,
    kcal: 650,
    protein: 48,
    carbs: 65,
    fat: 21,
    price: 2.64,
    equipment: 'ohne Küche',
    ingredients: [
      {
        name: 'High-Protein-Pudding',
        grams: 200,
      },
      {
        name: 'Eier',
        grams: 165,
      },
      {
        name: 'Vollkornbrötchen',
        grams: 65,
      },
      {
        name: 'Banane',
        grams: 120,
      },
    ],
    seasoning: 'Salz',
    steps: ['Drei fertig gekochte Eier mit Brötchen essen, Pudding und Banane danach.'],
    tip: 'Bei Pudding die Zutatenliste auf Gelatine prüfen.',
  },
  {
    id: 'A1',
    name: 'Airfryer-Hähnchen-Reis-Bowl',
    minutes: 25,
    grams: 561,
    kcal: 620,
    protein: 58,
    carbs: 69,
    fat: 11,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 180,
      },
      {
        name: 'Basmatireis, trocken',
        grams: 75,
      },
      {
        name: 'Brokkoli',
        grams: 200,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 100,
      },
      {
        name: 'Olivenöl',
        grams: 6,
      },
    ],
    seasoning: 'Paprikapulver, Knoblauch, Zitrone, Salz',
    steps: [
      'Reis kochen.',
      'Hähnchen würfeln, mit Öl und Gewürzen mischen und bei 190 °C 10–12 Minuten garen.',
      'Brokkoli dünsten.',
      'Joghurt mit Zitrone und Knoblauch als Sauce dazu.',
    ],
    tip: 'Brokkoli im Thermomix-Varoma über dem Reis mitgaren.',
  },
  {
    id: 'A2',
    name: 'Putenhack-Tomaten-Pasta',
    minutes: 20,
    grams: 608,
    kcal: 675,
    protein: 53,
    carbs: 70,
    fat: 17,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Putenhack mager (halal)',
        grams: 170,
      },
      {
        name: 'Vollkornnudeln, trocken',
        grams: 80,
      },
      {
        name: 'Passata',
        grams: 200,
      },
      {
        name: 'Paprika',
        grams: 100,
      },
      {
        name: 'Zwiebel',
        grams: 40,
      },
      {
        name: 'Reibekäse leicht',
        grams: 15,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: 'Oregano, Knoblauch, Salz',
    steps: [
      'Nudeln kochen.',
      'Hack und Zwiebel im Öl krümelig braten, Paprika und Passata zugeben und 8 Minuten köcheln.',
      'Mit Nudeln mischen, Käse darüber.',
    ],
    tip: 'Sauce gleich doppelt kochen und eine Portion einfrieren.',
  },
  {
    id: 'A3',
    name: 'Lachs mit Airfryer-Kartoffeln',
    minutes: 30,
    grams: 743,
    kcal: 665,
    protein: 49,
    carbs: 60,
    fat: 23,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Lachsfilet',
        grams: 140,
      },
      {
        name: 'Kartoffeln',
        grams: 300,
      },
      {
        name: 'Grüne Bohnen (TK)',
        grams: 200,
      },
      {
        name: 'Skyr natur',
        grams: 100,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: 'Zitrone, Dill, Salz, Pfeffer',
    steps: [
      'Kartoffeln in Spalten mit Öl und Salz bei 200 °C 20 Minuten garen, einmal schütteln.',
      'Lachs die letzten 8–10 Minuten dazulegen.',
      'Bohnen dünsten, Skyr mit Dill und Zitrone verrühren.',
    ],
    tip: 'TK-Lachs ist meist deutlich günstiger als frischer.',
  },
  {
    id: 'A4',
    name: 'Rindfleisch-Bulgur-Pfanne',
    minutes: 20,
    grams: 561,
    kcal: 645,
    protein: 54,
    carbs: 70,
    fat: 14,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Rinderstreifen mager (halal)',
        grams: 180,
      },
      {
        name: 'Bulgur, trocken',
        grams: 75,
      },
      {
        name: 'Paprika',
        grams: 150,
      },
      {
        name: 'Zwiebel',
        grams: 50,
      },
      {
        name: 'Tomatenmark',
        grams: 20,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 80,
      },
      {
        name: 'Olivenöl',
        grams: 6,
      },
    ],
    seasoning: 'Kreuzkümmel, Paprikapulver, Salz',
    steps: [
      'Bulgur garen.',
      'Fleisch im Öl 2–3 Minuten scharf anbraten und herausnehmen.',
      'Gemüse und Tomatenmark braten, Bulgur und Fleisch unterheben.',
      'Joghurt dazu.',
    ],
    tip: 'Mit magerem Hack wird es günstiger.',
  },
  {
    id: 'A5',
    name: 'Puten-Köfte mit Couscous',
    minutes: 20,
    grams: 585,
    kcal: 625,
    protein: 57,
    carbs: 62,
    fat: 16,
    equipment: 'Airfryer oder Pfanne',
    ingredients: [
      {
        name: 'Putenhack mager (halal)',
        grams: 180,
      },
      {
        name: 'Couscous, trocken',
        grams: 70,
      },
      {
        name: 'Skyr natur',
        grams: 100,
      },
      {
        name: 'Gurke',
        grams: 100,
      },
      {
        name: 'Tomaten',
        grams: 100,
      },
      {
        name: 'Zwiebel',
        grams: 30,
      },
      {
        name: 'Olivenöl',
        grams: 5,
      },
    ],
    seasoning: 'Petersilie, Kreuzkümmel, Knoblauch, Salz',
    steps: [
      'Hack mit geriebener Zwiebel und Gewürzen verkneten und kleine Köfte formen.',
      'Mit Öl bepinseln und bei 190 °C 10–12 Minuten garen.',
      'Couscous quellen lassen.',
      'Skyr, Gurke und Knoblauch als Cacık, Tomaten dazu.',
    ],
    tip: 'Auch als Füllung für einen Wrap gut.',
  },
  {
    id: 'A6',
    name: 'Schnelles Puten-Chili',
    minutes: 20,
    grams: 633,
    kcal: 670,
    protein: 51,
    carbs: 80,
    fat: 13,
    equipment: 'Topf oder Thermomix',
    ingredients: [
      {
        name: 'Putenhack mager (halal)',
        grams: 160,
      },
      {
        name: 'Kidneybohnen (Dose), abgetropft',
        grams: 125,
      },
      {
        name: 'Mais (Dose), abgetropft',
        grams: 50,
      },
      {
        name: 'Passata',
        grams: 200,
      },
      {
        name: 'Zwiebel',
        grams: 40,
      },
      {
        name: 'Basmatireis, trocken',
        grams: 55,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: 'Chili, Kreuzkümmel, Salz',
    steps: [
      'Hack und Zwiebel im Öl anbraten.',
      'Passata, Bohnen, Mais und Gewürze zugeben, 12 Minuten köcheln.',
      'Reis separat kochen.',
    ],
    tip: 'Thermomix: Das angebratene Hack mit den übrigen Zutaten 12 Min./100 °C/Linkslauf/Stufe 1.',
  },
  {
    id: 'A7',
    name: 'Kabeljau mit Ofengemüse',
    minutes: 30,
    grams: 850,
    kcal: 655,
    protein: 60,
    carbs: 70,
    fat: 12,
    equipment: 'Airfryer oder Ofen',
    ingredients: [
      {
        name: 'Kabeljau',
        grams: 220,
      },
      {
        name: 'Kartoffeln',
        grams: 350,
      },
      {
        name: 'Karotten',
        grams: 150,
      },
      {
        name: 'Skyr natur',
        grams: 120,
      },
      {
        name: 'Olivenöl',
        grams: 10,
      },
    ],
    seasoning: 'Zitrone, Petersilie, Paprikapulver, Salz',
    steps: [
      'Kartoffeln und Karotten würfeln, mit Öl und Gewürzen bei 200 °C 20–25 Minuten garen.',
      'Kabeljau würzen und die letzten 10 Minuten mitgaren.',
      'Skyr-Dip dazu.',
    ],
    tip: 'Jeder weiße TK-Fisch funktioniert.',
  },
  {
    id: 'A8',
    name: 'Shawarma-Hähnchen mit Süßkartoffel',
    minutes: 25,
    grams: 728,
    kcal: 620,
    protein: 58,
    carbs: 62,
    fat: 13,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 190,
      },
      {
        name: 'Süßkartoffel',
        grams: 280,
      },
      {
        name: 'Brokkoli',
        grams: 150,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 100,
      },
      {
        name: 'Olivenöl',
        grams: 8,
      },
    ],
    seasoning: 'Shawarma-Gewürz, Knoblauch, Zitrone, Salz',
    steps: [
      'Süßkartoffel würfeln und mit der Hälfte des Öls bei 200 °C 8 Minuten vorgaren.',
      'Hähnchen in Streifen mit Gewürz und restlichem Öl zugeben, weitere 10–12 Minuten.',
      'Brokkoli dünsten, Joghurtsauce dazu.',
    ],
    tip: 'Shawarma-Gewürz selbst mischen: Kreuzkümmel, Paprika, Koriander, Kurkuma, Zimt.',
  },
  {
    id: 'A9',
    name: 'Schnelle gefüllte Paprika',
    minutes: 30,
    grams: 763,
    kcal: 665,
    protein: 53,
    carbs: 66,
    fat: 18,
    equipment: 'Airfryer oder Ofen',
    ingredients: [
      {
        name: 'Paprika',
        grams: 250,
      },
      {
        name: 'Rinderhack mager (halal)',
        grams: 170,
      },
      {
        name: 'Express-Basmatireis',
        grams: 125,
      },
      {
        name: 'Passata',
        grams: 150,
      },
      {
        name: 'Zwiebel',
        grams: 40,
      },
      {
        name: 'Reibekäse leicht',
        grams: 25,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: 'Paprikapulver, Knoblauch, Salz',
    steps: [
      'Hack und Zwiebel im Öl anbraten, mit Reis, Gewürzen und der Hälfte der Passata mischen.',
      'Paprika halbieren, füllen, in einer Form mit restlicher Passata und Käse bei 180 °C 15–18 Minuten garen.',
    ],
    tip: 'Expressreis spart das Vorkochen.',
  },
  {
    id: 'A10',
    name: 'Cremige Tomaten-Hähnchen-Pasta',
    minutes: 20,
    grams: 544,
    kcal: 635,
    protein: 58,
    carbs: 68,
    fat: 12,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 170,
      },
      {
        name: 'Nudeln, trocken',
        grams: 80,
      },
      {
        name: 'Passata',
        grams: 150,
      },
      {
        name: 'Spinat (TK)',
        grams: 100,
      },
      {
        name: 'Frischkäse leicht',
        grams: 40,
      },
      {
        name: 'Olivenöl',
        grams: 4,
      },
    ],
    seasoning: 'Knoblauch, italienische Kräuter, Salz',
    steps: [
      'Nudeln kochen.',
      'Hähnchen im Öl durchbraten.',
      'Passata, Spinat und Knoblauch zugeben, 5 Minuten köcheln, Frischkäse einrühren und die Nudeln unterheben.',
    ],
    tip: 'Etwas Nudelwasser macht die Sauce sämig.',
  },
  {
    id: 'A11',
    name: 'Hähnchen-Erdnuss-Wok',
    minutes: 20,
    grams: 523,
    kcal: 645,
    protein: 59,
    carbs: 65,
    fat: 14,
    equipment: 'Pfanne oder Wok',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 170,
      },
      {
        name: 'Nudeln, trocken',
        grams: 70,
      },
      {
        name: 'Wokgemüse (TK, ohne Pilze)',
        grams: 250,
      },
      {
        name: 'Erdnussmus',
        grams: 15,
      },
      {
        name: 'Sojasauce',
        grams: 15,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: 'Limette, Chili, Ingwer, Knoblauch',
    steps: [
      'Nudeln kochen.',
      'Hähnchen im Öl anbraten, Gemüse zugeben und 5 Minuten braten.',
      'Erdnussmus mit Sojasauce, Limette und etwas heißem Wasser glatt rühren und alles mischen.',
    ],
    tip: 'Bei TK-Mischungen prüfen, dass keine Pilze enthalten sind.',
  },
  {
    id: 'A12',
    name: 'Tavuk Sote mit Reis',
    minutes: 25,
    grams: 638,
    kcal: 645,
    protein: 55,
    carbs: 76,
    fat: 12,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 190,
      },
      {
        name: 'Basmatireis, trocken',
        grams: 75,
      },
      {
        name: 'Paprika',
        grams: 150,
      },
      {
        name: 'Tomaten',
        grams: 150,
      },
      {
        name: 'Zwiebel',
        grams: 50,
      },
      {
        name: 'Tomatenmark',
        grams: 15,
      },
      {
        name: 'Olivenöl',
        grams: 8,
      },
    ],
    seasoning: 'Pul Biber, Oregano, Knoblauch, Salz',
    steps: [
      'Reis kochen.',
      'Hähnchen im Öl kräftig anbraten.',
      'Zwiebel und Paprika 4 Minuten mitbraten, Tomatenmark und Tomaten zugeben und 8 Minuten schmoren.',
    ],
    tip: 'Mit Bulgur statt Reis genauso gut.',
  },
  {
    id: 'A13',
    name: 'Shakshuka mit Hirtenkäse',
    minutes: 20,
    grams: 813,
    kcal: 670,
    protein: 51,
    carbs: 61,
    fat: 22,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Eier',
        grams: 110,
      },
      {
        name: 'Eiklar',
        grams: 150,
      },
      {
        name: 'Passata',
        grams: 250,
      },
      {
        name: 'Paprika',
        grams: 120,
      },
      {
        name: 'Zwiebel',
        grams: 40,
      },
      {
        name: 'Hirtenkäse leicht',
        grams: 50,
      },
      {
        name: 'Vollkornbrot',
        grams: 90,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
    ],
    seasoning: 'Kreuzkümmel, Paprikapulver, Chili',
    steps: [
      'Zwiebel und Paprika im Öl anbraten, Passata und Gewürze zugeben und 6 Minuten einkochen.',
      'Eiklar einrühren, zwei Mulden formen und die Eier hineinschlagen.',
      'Zugedeckt 6–8 Minuten stocken lassen.',
      'Käse darüber, Brot dazu.',
    ],
    tip: 'Kommt ohne Fleisch aus und ist deshalb günstig.',
  },
  {
    id: 'A14',
    name: 'Mercimek Çorbası mit Hähnchen',
    minutes: 30,
    grams: 416,
    kcal: 640,
    protein: 58,
    carbs: 71,
    fat: 10,
    equipment: 'Thermomix oder Topf',
    ingredients: [
      {
        name: 'Rote Linsen, trocken',
        grams: 75,
      },
      {
        name: 'Karotten',
        grams: 80,
      },
      {
        name: 'Zwiebel',
        grams: 40,
      },
      {
        name: 'Tomatenmark',
        grams: 15,
      },
      {
        name: 'Hähnchenbrust (halal)',
        grams: 140,
      },
      {
        name: 'Vollkornbrot',
        grams: 60,
      },
      {
        name: 'Olivenöl',
        grams: 6,
      },
    ],
    seasoning: '400 ml Gemüsebrühe, Kreuzkümmel, Paprikapulver, Minze, Zitrone',
    steps: [
      'Zwiebel, Karotte und Tomatenmark in der Hälfte des Öls andünsten.',
      'Linsen und Brühe zugeben, 15–18 Minuten köcheln und pürieren.',
      'Hähnchen im restlichen Öl braten und als Topping daraufgeben.',
    ],
    tip: 'Thermomix (besser gleich 2 Portionen): Gemüse 5 Sek./Stufe 5, 3 Min./120 °C/Stufe 1 dünsten, mit Linsen und Brühe 18 Min./100 °C/Stufe 1 garen, vorsichtig ansteigend pürieren.',
  },
  {
    id: 'C1',
    name: 'Döner-Bowl',
    minutes: 20,
    grams: 868,
    kcal: 575,
    protein: 58,
    carbs: 53,
    fat: 13,
    equipment: 'Airfryer oder Pfanne',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 190,
      },
      {
        name: 'Kartoffeln',
        grams: 250,
      },
      {
        name: 'Mischsalat',
        grams: 80,
      },
      {
        name: 'Rotkohl, roh',
        grams: 60,
      },
      {
        name: 'Tomaten',
        grams: 80,
      },
      {
        name: 'Gurke',
        grams: 80,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 120,
      },
      {
        name: 'Olivenöl',
        grams: 8,
      },
    ],
    seasoning: 'Dönergewürz, Knoblauch, Pul Biber, Salz',
    steps: [
      'Kartoffeln in Stifte schneiden und mit der Hälfte des Öls bei 200 °C 18 Minuten garen.',
      'Hähnchen in dünne Streifen schneiden, würzen und im restlichen Öl scharf braten.',
      'Mit Salat, Rotkohl, Gemüse und Knoblauch-Joghurt anrichten.',
    ],
    tip: 'Statt Döner vom Imbiss, wenn die Lust nur auf den Geschmack geht.',
  },
  {
    id: 'C2',
    name: 'Hähnchen-Dürüm',
    minutes: 15,
    grams: 559,
    kcal: 675,
    protein: 56,
    carbs: 69,
    fat: 17,
    equipment: 'Pfanne',
    ingredients: [
      {
        name: 'Vollkorn-Wrap',
        grams: 124,
      },
      {
        name: 'Hähnchenbrust (halal)',
        grams: 170,
      },
      {
        name: 'Mischsalat',
        grams: 50,
      },
      {
        name: 'Rotkohl, roh',
        grams: 50,
      },
      {
        name: 'Tomaten',
        grams: 60,
      },
      {
        name: 'Zwiebel',
        grams: 20,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 80,
      },
      {
        name: 'Olivenöl',
        grams: 5,
      },
    ],
    seasoning: 'Dönergewürz, Knoblauch, Pul Biber',
    steps: [
      'Hähnchen in dünnen Streifen würzen und im Öl braten.',
      'Zwei Wraps kurz erwärmen, mit Knoblauch-Joghurt bestreichen, füllen, einrollen und von beiden Seiten anrösten.',
    ],
    tip: 'Fertig gerollt noch 2 Minuten bei 200 °C in den Airfryer, dann wird er knusprig.',
  },
  {
    id: 'C3',
    name: 'Blitz-Pizza auf Wrap',
    minutes: 12,
    grams: 434,
    kcal: 670,
    protein: 37,
    carbs: 70,
    fat: 23,
    equipment: 'Airfryer oder Ofen',
    ingredients: [
      {
        name: 'Vollkorn-Wrap',
        grams: 124,
      },
      {
        name: 'Passata',
        grams: 80,
      },
      {
        name: 'Mozzarella light',
        grams: 100,
      },
      {
        name: 'Geflügel-Sucuk (halal)',
        grams: 30,
      },
      {
        name: 'Paprika',
        grams: 50,
      },
      {
        name: 'Tomaten',
        grams: 50,
      },
    ],
    seasoning: 'Oregano, Knoblauch, Basilikum',
    steps: [
      'Zwei Wraps mit gewürzter Passata bestreichen und belegen.',
      'Nacheinander im Airfryer bei 180 °C 5–6 Minuten backen, bis der Rand knusprig ist.',
    ],
    tip: 'Belag in der Mitte gut andrücken, sonst wirbelt der Airfryer ihn hoch.',
  },
  {
    id: 'C4',
    name: 'Quarkteig-Pizza',
    minutes: 30,
    grams: 570,
    kcal: 665,
    protein: 62,
    carbs: 75,
    fat: 11,
    equipment: 'Ofen',
    ingredients: [
      {
        name: 'Weizenmehl',
        grams: 80,
      },
      {
        name: 'Magerquark',
        grams: 125,
      },
      {
        name: 'Passata',
        grams: 100,
      },
      {
        name: 'Mozzarella light',
        grams: 100,
      },
      {
        name: 'Thunfisch im eigenen Saft, abgetropft',
        grams: 75,
      },
      {
        name: 'Zwiebel',
        grams: 30,
      },
      {
        name: 'Paprika',
        grams: 60,
      },
    ],
    seasoning: '1 TL Backpulver, Salz, Oregano',
    steps: [
      'Mehl, Quark, Backpulver und Salz verkneten, bei Bedarf etwas Mehl zum Ausrollen.',
      'Dünn ausrollen, mit Passata und Belag belegen und bei 220 °C 15–18 Minuten backen.',
    ],
    tip: 'Thermomix: Teig 1 Min./Knetstufe.',
  },
  {
    id: 'C5',
    name: 'Lahmacun-Wraps',
    minutes: 15,
    grams: 484,
    kcal: 650,
    protein: 47,
    carbs: 71,
    fat: 17,
    equipment: 'Airfryer oder Ofen',
    ingredients: [
      {
        name: 'Vollkorn-Wrap',
        grams: 124,
      },
      {
        name: 'Rinderhack mager (halal)',
        grams: 150,
      },
      {
        name: 'Zwiebel',
        grams: 30,
      },
      {
        name: 'Paprika',
        grams: 50,
      },
      {
        name: 'Tomatenmark',
        grams: 20,
      },
      {
        name: 'Mischsalat',
        grams: 50,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 60,
      },
    ],
    seasoning: 'Petersilie, Pul Biber, Kreuzkümmel, Zitrone, Salz',
    steps: [
      'Hack mit fein gehackter Zwiebel, Paprika, Tomatenmark und Gewürzen verrühren.',
      'Sehr dünn auf zwei Wraps streichen und bei 200 °C 7–9 Minuten backen, bis das Hack durch ist.',
      'Mit Salat, Joghurt und Zitrone einrollen.',
    ],
    tip: 'Je dünner das Hack, desto besser wird es.',
  },
  {
    id: 'C6',
    name: 'Smash-Burger mit Airfryer-Pommes',
    minutes: 30,
    grams: 665,
    kcal: 720,
    protein: 57,
    carbs: 73,
    fat: 20,
    equipment: 'Pfanne und Airfryer',
    ingredients: [
      {
        name: 'Rinderhack mager (halal)',
        grams: 150,
      },
      {
        name: 'Vollkorn-Burgerbrötchen',
        grams: 65,
      },
      {
        name: 'Käsescheibe leicht',
        grams: 25,
      },
      {
        name: 'Kartoffeln',
        grams: 250,
      },
      {
        name: 'Mischsalat',
        grams: 30,
      },
      {
        name: 'Tomaten',
        grams: 50,
      },
      {
        name: 'Gewürzgurken',
        grams: 30,
      },
      {
        name: 'Skyr natur',
        grams: 60,
      },
      {
        name: 'Olivenöl',
        grams: 5,
      },
    ],
    seasoning: 'Paprikapulver, Senf, Salz, Pfeffer',
    steps: [
      'Kartoffeln in Stifte schneiden und mit Öl bei 200 °C 20 Minuten garen.',
      'Zwei Hackkugeln in der heißen Pfanne flach drücken, je Seite 2 Minuten braten, bis sie durch sind, Käse darauf.',
      'Skyr mit Senf, Gurkenwasser und Paprika als Burgersauce.',
    ],
    tip: 'Zwei dünne Patties geben mehr Röstaroma als ein dickes.',
  },
  {
    id: 'C7',
    name: 'Crispy Chicken mit Pommes',
    minutes: 30,
    grams: 692,
    kcal: 680,
    protein: 69,
    carbs: 73,
    fat: 10,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Hähnchenbrust (halal)',
        grams: 200,
      },
      {
        name: 'Eiklar',
        grams: 40,
      },
      {
        name: 'Cornflakes ungesüßt',
        grams: 35,
      },
      {
        name: 'Kartoffeln',
        grams: 250,
      },
      {
        name: 'Skyr natur',
        grams: 80,
      },
      {
        name: 'Mischsalat',
        grams: 80,
      },
      {
        name: 'Olivenöl',
        grams: 7,
      },
    ],
    seasoning: 'Paprikapulver, Knoblauchpulver, Chili, Salz',
    steps: [
      'Kartoffelstifte mit Öl bei 200 °C 20 Minuten garen und warm halten.',
      'Hähnchenstreifen würzen, in Eiklar und zerdrückten Cornflakes wenden und bei 190 °C 10–12 Minuten garen.',
      'Skyr-Chili-Dip und Salat dazu.',
    ],
    tip: 'Ungesüßte Cornflakes nehmen, gezuckerte verbrennen schnell.',
  },
  {
    id: 'C8',
    name: 'Loaded Fries Döner-Style',
    minutes: 25,
    grams: 745,
    kcal: 650,
    protein: 52,
    carbs: 63,
    fat: 19,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Kartoffeln',
        grams: 350,
      },
      {
        name: 'Rinderhack mager (halal)',
        grams: 150,
      },
      {
        name: 'Reibekäse leicht',
        grams: 30,
      },
      {
        name: 'Tomaten',
        grams: 80,
      },
      {
        name: 'Zwiebel',
        grams: 20,
      },
      {
        name: 'Gewürzgurken',
        grams: 30,
      },
      {
        name: 'Joghurt 1,5 %',
        grams: 80,
      },
      {
        name: 'Olivenöl',
        grams: 5,
      },
    ],
    seasoning: 'Dönergewürz, Knoblauch, Chili',
    steps: [
      'Kartoffelstifte mit Öl bei 200 °C 20 Minuten garen.',
      'Hack mit Dönergewürz krümelig braten.',
      'Beides mit Käse 2 Minuten überbacken, dann Tomaten, Zwiebel, Gurken und Joghurtsauce daraufgeben.',
    ],
    tip: 'TK-Pommes gehen auch, dann das Öl weglassen und die Packungswerte tracken.',
  },
  {
    id: 'S1',
    name: 'Skyr mit Beeren und Mandeln',
    minutes: 2,
    grams: 358,
    kcal: 255,
    protein: 30,
    carbs: 18,
    fat: 5,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Skyr natur',
        grams: 250,
      },
      {
        name: 'Beeren (TK)',
        grams: 100,
      },
      {
        name: 'Mandeln',
        grams: 8,
      },
    ],
    seasoning: 'Süßstoff nach Geschmack',
    steps: ['Skyr in eine Schüssel geben, Beeren und gehackte Mandeln darauf verteilen.'],
    tip: 'TK-Beeren sind günstiger und halten länger.',
  },
  {
    id: 'S2',
    name: 'Schoko-Quark-Creme',
    minutes: 3,
    grams: 316,
    kcal: 240,
    protein: 32,
    carbs: 21,
    fat: 2,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Magerquark',
        grams: 250,
      },
      {
        name: 'Backkakao',
        grams: 8,
      },
      {
        name: 'Honig',
        grams: 8,
      },
      {
        name: 'Beeren (TK)',
        grams: 50,
      },
    ],
    seasoning: '2–3 EL Wasser',
    steps: ['Quark mit Kakao, Honig und Wasser cremig rühren, Beeren darübergeben.'],
    tip: 'Hilft abends bei Lust auf Süßes.',
  },
  {
    id: 'S3',
    name: 'Frischkäse-Gurken-Crunch',
    minutes: 5,
    grams: 370,
    kcal: 290,
    protein: 28,
    carbs: 22,
    fat: 9,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Körniger Frischkäse (20 % Fett i. Tr.)',
        grams: 200,
      },
      {
        name: 'Gurke',
        grams: 150,
      },
      {
        name: 'Vollkorn-Knäckebrot',
        grams: 20,
      },
    ],
    seasoning: 'Pfeffer, Dill',
    steps: ['Gurke würfeln, mit Frischkäse und Dill mischen und mit Knäckebrot essen.'],
    tip: 'Mit Chiliflocken wird es würziger.',
  },
  {
    id: 'S4',
    name: 'Knusper-Kichererbsen',
    minutes: 20,
    grams: 253,
    kcal: 265,
    protein: 22,
    carbs: 26,
    fat: 6,
    equipment: 'Airfryer',
    ingredients: [
      {
        name: 'Kichererbsen (Dose), abgetropft',
        grams: 130,
      },
      {
        name: 'Olivenöl',
        grams: 3,
      },
      {
        name: 'Skyr natur',
        grams: 120,
      },
    ],
    seasoning: 'Paprikapulver, Kreuzkümmel, Salz',
    steps: [
      'Kichererbsen gut trocken tupfen, mit Öl und Gewürzen mischen und bei 190 °C 14–16 Minuten rösten.',
      'Skyr würzen und als Dip dazu.',
    ],
    tip: 'Alternative zu Chips.',
  },
  {
    id: 'S5',
    name: 'Thunfisch-Knäcke',
    minutes: 5,
    grams: 145,
    kcal: 200,
    protein: 25,
    carbs: 21,
    fat: 1,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Thunfisch im eigenen Saft, abgetropft',
        grams: 75,
      },
      {
        name: 'Skyr natur',
        grams: 40,
      },
      {
        name: 'Vollkorn-Knäckebrot',
        grams: 30,
      },
    ],
    seasoning: 'Zitrone, Pfeffer, Schnittlauch',
    steps: ['Thunfisch mit Skyr und Zitrone vermengen und auf das Knäckebrot streichen.'],
    tip: 'Die andere halbe Dose passt auf die Quarkteig-Pizza.',
  },
  {
    id: 'S6',
    name: 'Ei und Apfel',
    minutes: 10,
    grams: 260,
    kcal: 235,
    protein: 14,
    carbs: 19,
    fat: 11,
    equipment: 'Topf',
    ingredients: [
      {
        name: 'Eier',
        grams: 110,
      },
      {
        name: 'Apfel',
        grams: 150,
      },
    ],
    seasoning: 'Salz',
    steps: ['Eier 8–10 Minuten kochen und mit dem Apfel essen.'],
    tip: 'Gut für unterwegs.',
  },
  {
    id: 'S7',
    name: 'High-Protein-Pudding mit Banane',
    minutes: 2,
    grams: 280,
    kcal: 220,
    protein: 21,
    carbs: 28,
    fat: 3,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'High-Protein-Pudding',
        grams: 200,
      },
      {
        name: 'Banane',
        grams: 80,
      },
    ],
    steps: ['Banane in Scheiben schneiden und auf den Pudding geben.'],
    tip: 'Sorten ohne Gelatine wählen.',
  },
  {
    id: 'S8',
    name: 'Dattel-Erdnuss-Skyr',
    minutes: 3,
    grams: 235,
    kcal: 260,
    protein: 25,
    carbs: 26,
    fat: 6,
    equipment: 'ohne Kochen',
    ingredients: [
      {
        name: 'Skyr natur',
        grams: 200,
      },
      {
        name: 'Datteln',
        grams: 25,
      },
      {
        name: 'Erdnussmus',
        grams: 10,
      },
    ],
    seasoning: 'Zimt',
    steps: ['Datteln klein schneiden und mit Erdnussmus auf den Skyr geben.'],
    tip: 'Passt gut 1–2 Stunden vor dem Training.',
  },
  {
    id: 'S9',
    name: 'Schoko-Tassenkuchen',
    minutes: 4,
    grams: 201,
    kcal: 235,
    protein: 24,
    carbs: 26,
    fat: 3,
    equipment: 'Mikrowelle',
    ingredients: [
      {
        name: 'Haferflocken',
        grams: 25,
      },
      {
        name: 'Eiklar',
        grams: 80,
      },
      {
        name: 'Magerquark',
        grams: 80,
      },
      {
        name: 'Backkakao',
        grams: 8,
      },
      {
        name: 'Honig',
        grams: 8,
      },
    ],
    seasoning: '1/3 TL Backpulver, Süßstoff',
    steps: [
      'Alles in einer großen Tasse verrühren und bei 700 W 1,5–2 Minuten garen, bis die Masse fest ist.',
    ],
    tip: 'Lieber kürzer garen und nachlegen, sonst wird er trocken.',
  },
  {
    id: 'S10',
    name: 'Bananen-Protein-Shake',
    minutes: 3,
    grams: 355,
    kcal: 285,
    protein: 29,
    carbs: 30,
    fat: 5,
    equipment: 'Mixer oder Thermomix',
    ingredients: [
      {
        name: 'Whey-Pulver',
        grams: 25,
      },
      {
        name: 'Milch 1,5 %',
        grams: 250,
      },
      {
        name: 'Banane',
        grams: 80,
      },
    ],
    seasoning: 'Eiswürfel',
    steps: ['Alles cremig mixen (Thermomix: 30 Sek./Stufe 8).'],
    tip: 'Nur falls du Proteinpulver nutzt. Ohne Pulver 200 g Skyr und nur 100 ml Milch nehmen und in Yazio anpassen.',
  },
];
