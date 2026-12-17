export const SITE = {
  title: 'Nicolò Rebughini',
  description:
    'Nicolò Rebughini, senior software engineer in Italy. Articles, conference talks and practical tools from my work with Ruby, AI and email delivery.',
  url: 'https://nirebu.com',
  youtubeUrl: 'https://www.youtube.com/@nirebu',
} as const;

export interface Video {
  title: string;
  category: string;
  episode: number;
  description: string;
  youtube_id: string;
}

// Ported from `_data/videos.yml`
export const videos: Video[] = [
  {
    title: 'Ep 4 Tutorial Rails | Callback: magia o trappola?',
    category: 'Codice e Carriera',
    episode: 16,
    description: 'Non rimaniamo intrappolati nella ragnatela delle callback.',
    youtube_id: 'ZyKcRh6n78A',
  },
  {
    title: 'Ep 3 Tutorial Rails | Enum: quando e come',
    category: 'Codice e Carriera',
    episode: 15,
    description: 'Valutiamo se tutta la magia di rails ci serve.',
    youtube_id: 'SDi6wIi7hLQ',
  },
  {
    title: 'Ep 2 Tutorial Rails | Validazioni dei modelli',
    category: 'Codice e Carriera',
    episode: 14,
    description: "In questo episodio affrontiamo come validare i modelli in diversi modi.",
    youtube_id: 'vAyNKBksg_0',
  },
  {
    title: 'Ep 1 Tutorial Rails | Setup, Scaffold e Console',
    category: 'Codice e Carriera',
    episode: 13,
    description:
      'Costruiremo da zero un tracker per i nostri abbonamenti. In questo primo episodio prepariamo il terreno, generiamo la prima struttura CRUD.',
    youtube_id: '6FIohP6VGGQ',
  },
  {
    title: 'Liberiamo gli agenti AI dall\u2019interfaccia web',
    category: 'Laboratorio AI',
    episode: 12,
    description:
      'Scopri come creare un assistente AI personalizzato e portatile usando semplici file di testo Markdown, senza vincoli e cominciando senza costi.',
    youtube_id: 'fGNfQSCVCU0',
  },
  {
    title: 'La Dottrina di Rails: La filosofia che plasma il framework',
    category: 'Codice e Carriera',
    episode: 11,
    description: "Entriamo nella cucina di un ristorante stellato per capire la 'dottrina' di Ruby on Rails.",
    youtube_id: '1RlzTGEVa1M',
  },
  {
    title: 'Perchè tutti dovremmo imparare Markdown (e come cominciare)',
    category: 'Produttività e strumenti',
    episode: 10,
    description:
      'Un\u2019introduzione al linguaggio di markup leggero che sta cambiando il modo in cui scriviamo e documentiamo.',
    youtube_id: 'rZvIYXUOLiE',
  },
  {
    title: 'Corso Ruby - Lezione 6: Crittografia con AES',
    category: 'Codice e Carriera',
    episode: 9,
    description: 'Conclusione del corso di Ruby con un esempio pratico di crittografia.',
    youtube_id: 'NDNdRgjshtA',
  },
  {
    title: 'Corso Ruby - Lezione 5: File e JSON',
    category: 'Codice e Carriera',
    episode: 8,
    description: 'Impariamo a leggere e scrivere file e a manipolare dati JSON in Ruby.',
    youtube_id: '4Eb7z8rna_U',
  },
  {
    title: 'Corso Ruby - Lezione 4: Condizionali con if e while',
    category: 'Codice e Carriera',
    episode: 7,
    description: 'Gestione del flusso di controllo: prendere decisioni e ripetere azioni.',
    youtube_id: 'd_udEa6R5IA',
  },
  {
    title: 'Corso Ruby - Lezione 3: Metodi e cicli base',
    category: 'Codice e Carriera',
    episode: 6,
    description: 'Organizzare il codice con metodi e introduzione ai cicli.',
    youtube_id: 'U76Ac0dOhhU',
  },
  {
    title: 'Corso Ruby - Lezione 2: Array e Hash',
    category: 'Codice e Carriera',
    episode: 5,
    description: 'Strutture dati fondamentali: collezioni ordinate e dizionari chiave-valore.',
    youtube_id: 'lY8yp8__bv0',
  },
  {
    title: 'Corso Ruby - Lezione 1: Variabili, input e output',
    category: 'Codice e Carriera',
    episode: 4,
    description: 'I primi passi con Ruby: gestire dati e interagire con l\u2019utente.',
    youtube_id: 'sowRVD05YaE',
  },
  {
    title: 'Sono un bug vivente (o lo è il mio nome)',
    category: 'Radar Digitale',
    episode: 3,
    description: 'Le vicissitudini di avere un nome accentato nel mondo digitale.',
    youtube_id: 'lAc7opF_7Tk',
  },
  {
    title: 'Come craccano le password non sicure',
    category: 'Radar Digitale',
    episode: 2,
    description: 'Dimostrazione pratica della debolezza delle password tramite attacco a forza bruta e dizionario.',
    youtube_id: '6dGt_KGOLqk',
  },
  {
    title: 'Come rubano i dati delle carte di pagamento (e come difendersi)',
    category: 'Radar Digitale',
    episode: 1,
    description: "Cos'è un attacco di carding e come proteggersi.",
    youtube_id: 'nMbqBuLiYDI',
  },
];
