/* ============================================================
   CONTENU DU SITE — c'est le SEUL fichier à modifier pour les textes.
   - Une valeur vide ""  ou entre crochets "[...]" n'est pas affichée.
   - *mot* entre étoiles = mot en italique.
   - Les photos viennent du dossier photos/ (voir README).
   ============================================================ */
const CONTENT = {

  meta: { title: "Hadja · Édition privée" },

  /* 00 · SEUIL */
  gate: {
    edition: "Édition 01 · Tirage n° 01/01",
    monogram: "Hadja",
    line: "Une édition privée, pour une seule lectrice.",
    withSound: "Ouvrir avec le son",
    withoutSound: "Entrer sans son"
  },

  /* 01 · COUVERTURE
     index = numéro de la photo de couverture (0 = la première du dossier, par ordre alphabétique) */
  cover: {
    index: 9,
    title: "Joyeux anniversaire, *Hadja*",
    subtitle: "8 décembre 2026",
    age: "",                       // ex. "22 ans" (laisse vide si tu ne veux pas)
    alt: "Portrait de Hadja"
  },

  /* 02 · ÉDITO */
  edito: {
    label: "Édito",
    paragraphs: [
      "Ceci n'est pas un message comme les autres. C'est une édition à un seul exemplaire, faite pour toi, le jour de ton anniversaire.",
      "Tu y trouveras des images, quelques mots, très peu d'explications. Le reste, tu le connais déjà.",
      "Prends ton temps. Fais défiler doucement."
    ],
    signature: "Ton amie"
  },

  marginalia: {
    afterEdito: "Commence ici.",
    afterFragments: ""
  },

  /* 03 · ARCHIVES (optionnel) — index d'une photo d'enfance dans le dossier, ou -1 pour ne pas l'utiliser */
  archives: {
    index: -1,
    label: "Archives",
    caption: "[Avant tout ça, il y avait déjà ce regard.]",
    alt: ""
  },

  /* 04 · FRAGMENTS — toutes les autres photos du dossier, dans l'ordre alphabétique.
     captions[0] = légende de la 1re photo des fragments, etc. Garde-les TRÈS courtes. */
  fragments: {
    label: "Fragments",
    title: "Quelques *images*",
    // hide = numéros (0 = 1re photo du dossier) des photos à ne PAS afficher (ici : la plus sombre)
    hide: [6],
    captions: [
      "Entre les tentes.",
      "Ciel gris, bonne humeur.",
      "Les sandales à la main.",
      "Un pas de côté.",
      "Les traces derrière elle.",
      "Le vent dans la robe.",
      "Le sourire, les yeux baissés.",
      "Pause sur le muret.",
      "Tête penchée, sourire en coin.",
      "Devant le cinéma.",
      "Un coup d'œil dehors.",
      "Fou rire à table.",
      "Pouce levé.",
      "Double pouce levé.",
      "L'échelle, en équipe.",
      "Lumière dorée.",
      "Pause frites."
    ]
  },

  /* 05 · BANDE-SON — mets tes mp3 dans le dossier audio/ puis décris-les ici.
     "src" = nom exact du fichier. Si la liste est vide, la section n'apparaît pas. */
  playlist: {
    label: "Bande-son",
    title: "Quelques *morceaux*",
    tracks: [
      { title: "Happy Birthday", artist: "Bebi Philip", src: "01-happy-birthday.mp3", note: "Le morceau de circonstance." },
      { title: "Celebration", artist: "Kool & The Gang", src: "02-celebration.mp3", note: "Aujourd'hui, on met le volume." },
      { title: "Lovely Day", artist: "Bill Withers", src: "03-lovely-day.mp3", note: "Pour les matins qui commencent bien." },
      { title: "Girl on Fire", artist: "Alicia Keys", src: "04-girl-on-fire.mp3", note: "Pour les jours où ça avance tout seul." },
      { title: "Stand By Me", artist: "Ben E. King", src: "05-stand-by-me.mp3", note: "Là quand il faut." },
      { title: "Dis-moi", artist: "Fally Ipupa", src: "06-dis-moi.mp3", note: "Pour finir tranquillement." }
    ]
  },

  /* 06 · INDEX — 5 à 10 observations VRAIES. Tant qu'elles sont entre crochets, la section est cachée. */
  observations: {
    label: "Index",
    title: "Ce que tu fais *sans t'en rendre compte*",
    items: [
      "[Une chose qu'elle fait sans s'en rendre compte n°1]",
      "[n°2]",
      "[n°3]",
      "[n°4]",
      "[n°5]"
    ]
  },

  /* 07 · LETTRE */
  lettre: {
    label: "Lettre",
    greeting: "Hadja,",
    before: [
      "Un an de plus, et une bonne raison de s'arrêter un instant pour te le dire : joyeux anniversaire.",
      "Je te souhaite une année douce et lumineuse, avec du temps pour toi, des projets qui avancent, et autour de toi des gens qui te ressemblent."
    ],
    detail: "[Un souvenir précis que vous avez ensemble.]",
    after: [
      "Passe une belle journée. Tu l'as bien méritée."
    ],
    signature: "Ton amie",
    ps: ""
  },

  /* 08 · VŒU */
  voeu: {
    label: "Vœu",
    titre: "Fais un *vœu*.",
    bougies: 5,
    bouton: "Souffler les bougies",
    done: "Voilà. Il est parti. Garde-le pour toi.",
    after: "Et maintenant, à toi la journée."
  },

  /* 09 · COLOPHON */
  colophon: {
    label: "Colophon",
    date: "8 décembre 2026",
    text: "Édition 01 · Tirage unique, n° 01/01. Composée à la main pour Hadja.",
    button: "Un dernier mot",
    drawer: "Joyeux anniversaire, Hadja.\n— Ton amie"
  }
};
