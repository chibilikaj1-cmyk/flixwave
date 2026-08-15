import { Movie } from '../types';

export const SERVERS_POOL = [
  { id: 'v1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' },
  { id: 'v2', name: 'SuperVideo (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' },
  { id: 'v3', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' },
  { id: 'v4', name: 'RapidServer (Direct)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', type: 'mp4' }
] as const;

export const INITIAL_MOVIES: Movie[] = [
  {
    id: 'scary-movie-50733',
    title: 'Scary Movie',
    type: 'movie',
    description: 'A year after accidentally running over a man and dumping his body, a group of five close-knit, dumb teenagers — Cindy Campbell, Bobby Prinze, Buffy Gilmore, Greg Phillipe, and Brenda Meeks — are stalked by a familiar, hook-wielding, masked serial killer. The hilarious spoof parodies classic 90s horror blockbusters while delivering endless comedic antics and visual gags.',
    coverImage: 'https://image.tmdb.org/t/p/original/a4zU2A8q7W79T39q0A1H4F8G7Z4.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/vXmLa7H9jXb7pY2L8B1PZqWfBv4.jpg',
    releaseYear: 2000,
    duration: '1h 28m',
    rating: 6.3,
    genres: ['Comedy', 'Horror'],
    cast: ['Anna Faris', 'Jon Abrahams', 'Regina Hall', 'Marlon Wayans', 'Shawn Wayans', 'Carmen Electra'],
    director: 'Keenen Ivory Wayans',
    writer: 'Shawn Wayans, Marlon Wayans, Buddy Johnson',
    country: 'United States',
    quality: 'HD',
    views: 1245310,
    likes: 42100,
    dislikes: 1200,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' },
      { id: 's2', name: 'SuperVideo (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' },
      { id: 's3', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'interstellar-12903',
    title: 'Interstellar',
    type: 'movie',
    description: 'When Earth becomes uninhabitable, a team of explorers undertakes the most important mission in human history: traveling beyond this galaxy to discover whether mankind has a future among the stars. Cooper, a former NASA pilot, must leave his family behind to lead the crew of the Endurance through a newly discovered wormhole near Saturn.',
    coverImage: 'https://image.tmdb.org/t/p/original/rAiYHfKJj7vDQ9gXmWr6as6S98s.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/gEU2Qv6vK67v2hxwdas6vS6g3IB.jpg',
    releaseYear: 2014,
    duration: '2h 49m',
    rating: 8.7,
    genres: ['Sci-Fi', 'Drama', 'Adventure'],
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine', 'Matt Damon'],
    director: 'Christopher Nolan',
    writer: 'Jonathan Nolan, Christopher Nolan',
    country: 'United States',
    quality: 'HD',
    views: 3120500,
    likes: 198000,
    dislikes: 1400,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' },
      { id: 's2', name: 'RapidServer (Direct)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', type: 'mp4' },
      { id: 's3', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'wednesday-tv-33290',
    title: 'Wednesday',
    type: 'tv',
    description: 'Smart, sarcastic and a little dead inside, Wednesday Addams investigates a murder spree while making new friends — and foes — at Nevermore Academy. As she attempts to master her emerging psychic ability, she must also solve the supernatural mystery that embroiled her parents 25 years ago.',
    coverImage: 'https://image.tmdb.org/t/p/original/iH774H6V5gXU8O5g3Ib7Z6G7y8.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/9PF6B8V1b6vSg67vY88S6H9H3y8.jpg',
    releaseYear: 2022,
    duration: '8 Episodes',
    rating: 8.1,
    genres: ['Mystery', 'Comedy', 'Fantasy'],
    cast: ['Jenna Ortega', 'Gwendoline Christie', 'Riki Lindhome', 'Christina Ricci', 'Emma Myers'],
    director: 'Tim Burton',
    writer: 'Alfred Gough, Miles Millar',
    country: 'United States',
    quality: 'HD',
    views: 4560020,
    likes: 245000,
    dislikes: 2100,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' },
      { id: 's2', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'inception-99238',
    title: 'Inception',
    type: 'movie',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project. Dom Cobb is the ultimate extractor, but this inception challenge tests the absolute limits of subconscious reality.',
    coverImage: 'https://image.tmdb.org/t/p/original/s3pID9EToof3009sh6I72WbH9sh.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/o066S56vSg76vYv6s8H3vS6g3Ia.jpg',
    releaseYear: 2010,
    duration: '2h 28m',
    rating: 8.8,
    genres: ['Action', 'Sci-Fi', 'Adventure'],
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy', 'Ken Watanabe', 'Cillian Murphy'],
    director: 'Christopher Nolan',
    writer: 'Christopher Nolan',
    country: 'United States',
    quality: 'HD',
    views: 2987110,
    likes: 184000,
    dislikes: 950,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    servers: [
      { id: 's1', name: 'RapidServer (Direct)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', type: 'mp4' },
      { id: 's2', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'stranger-things-tv-1123',
    title: 'Stranger Things',
    type: 'tv',
    description: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl. Set in Hawkins, Indiana, in the 1980s, friends must band together to combat an alternate dimension leaking into their world.',
    coverImage: 'https://image.tmdb.org/t/p/original/56vGo1Y6H9Hx3vS6g3Ib7Z6G7y8.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/49SsYTrvX3nSg86H9Hx3vS6g3Ib.jpg',
    releaseYear: 2016,
    duration: '4 Seasons',
    rating: 8.7,
    genres: ['Sci-Fi', 'Drama', 'Mystery'],
    cast: ['Millie Bobby Brown', 'Finn Wolfhard', 'Winona Ryder', 'David Harbour', 'Gaten Matarazzo'],
    director: 'The Duffer Brothers',
    writer: 'Matt Duffer, Ross Duffer',
    country: 'United States',
    quality: 'HD',
    views: 5890040,
    likes: 312000,
    dislikes: 1500,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' },
      { id: 's2', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'barbie-2023-88210',
    title: 'Barbie',
    type: 'movie',
    description: 'Barbie and Ken are having the time of their lives in the colorful and seemingly perfect world of Barbie Land. However, when they get a chance to go to the real world, they soon discover the joys and perils of living among humans.',
    coverImage: 'https://image.tmdb.org/t/p/original/ctM6mRhbCU7bXU9PqD7D0Bv5.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/iuJu1b6vSg67vY8s8H3vS6g3Ia.jpg',
    releaseYear: 2023,
    duration: '1h 54m',
    rating: 6.9,
    genres: ['Comedy', 'Adventure', 'Fantasy'],
    cast: ['Margot Robbie', 'Ryan Gosling', 'America Ferrera', 'Kate McKinnon', 'Will Ferrell'],
    director: 'Greta Gerwig',
    writer: 'Greta Gerwig, Noah Baumbach',
    country: 'United States',
    quality: 'HD',
    views: 1980550,
    likes: 85400,
    dislikes: 3400,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    servers: [
      { id: 's1', name: 'SuperVideo (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' },
      { id: 's2', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'dune-part-two-22901',
    title: 'Dune: Part Two',
    type: 'movie',
    description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future only he can foresee.',
    coverImage: 'https://image.tmdb.org/t/p/original/xJH0Y6quFdURX67vY88S6H9H3y8.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/8Gxv8cl6e0N86S79g6t2RrA7vgn.jpg',
    releaseYear: 2024,
    duration: '2h 46m',
    rating: 8.6,
    genres: ['Sci-Fi', 'Action', 'Adventure'],
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Javier Bardem', 'Austin Butler', 'Florence Pugh'],
    director: 'Denis Villeneuve',
    writer: 'Denis Villeneuve, Jon Spaihts',
    country: 'United States',
    quality: 'HD',
    views: 2450010,
    likes: 120500,
    dislikes: 990,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', type: 'mp4' },
      { id: 's2', name: 'SuperVideo (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'the-last-of-us-tv-44120',
    title: 'The Last of Us',
    type: 'tv',
    description: 'After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity\'s last hope. Joel must smuggle Ellie out of an oppressive quarantine zone, embarking on an emotional and grueling cross-country journey.',
    coverImage: 'https://image.tmdb.org/t/p/original/6L7Y6H9Hx3vS6g3Ib7Z6G7y8.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/uKVndb6vSg67vY8s8H3vS6g3Ia.jpg',
    releaseYear: 2023,
    duration: '1 Season',
    rating: 8.8,
    genres: ['Action', 'Drama', 'Sci-Fi'],
    cast: ['Pedro Pascal', 'Bella Ramsey', 'Gabriel Luna', 'Anna Torv', 'Nico Parker'],
    director: 'Craig Mazin, Neil Druckmann',
    writer: 'Craig Mazin, Neil Druckmann',
    country: 'Canada',
    quality: 'HD',
    views: 3890200,
    likes: 195000,
    dislikes: 1100,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' },
      { id: 's2', name: 'RapidServer (Direct)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'spirited-away-32098',
    title: 'Spirited Away',
    type: 'movie',
    description: 'During her family\'s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts. Chihiro must find work in Yubaba\'s bathhouse to survive and break the curse on her parents.',
    coverImage: 'https://image.tmdb.org/t/p/original/abc8EDvYfUf497v7487vK7Z5.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/39SsYTrvX3nSg86H9Hx3vS6g3Ib.jpg',
    releaseYear: 2001,
    duration: '2h 5m',
    rating: 8.6,
    genres: ['Animation', 'Fantasy', 'Adventure'],
    cast: ['Rumi Hiiragi', 'Miyu Irino', 'Mari Natsuki', 'Takashi Naito'],
    director: 'Hayao Miyazaki',
    writer: 'Hayao Miyazaki',
    country: 'Japan',
    quality: 'HD',
    views: 1845100,
    likes: 129000,
    dislikes: 540,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    servers: [
      { id: 's1', name: 'SuperVideo (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' },
      { id: 's2', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' }
    ]
  },
  {
    id: 'conjuring-33128',
    title: 'The Conjuring',
    type: 'movie',
    description: 'Paranormal investigators Ed and Lorraine Warren work to help a family terrorized by a dark presence in their farmhouse. Forced to confront a powerful demonic entity, the Warrens face the most terrifying case of their careers in Rhode Island.',
    coverImage: 'https://image.tmdb.org/t/p/original/xyz8EDvYfUf497v7487vK7Z5.jpg',
    posterImage: 'https://image.tmdb.org/t/p/w500/g9gV6M68616vYfUf497v7487vK7.jpg',
    releaseYear: 2013,
    duration: '1h 52m',
    rating: 7.5,
    genres: ['Horror', 'Mystery', 'Thriller'],
    cast: ['Vera Farmiga', 'Patrick Wilson', 'Lili Taylor', 'Ron Livingston'],
    director: 'James Wan',
    writer: 'Chad Hayes, Carey W. Hayes',
    country: 'United States',
    quality: 'HD',
    views: 1982100,
    likes: 48000,
    dislikes: 1900,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    servers: [
      { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' },
      { id: 's2', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' }
    ]
  }
];

export const GENRES_LIST = [
  'All', 'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Sci-Fi', 'Animation', 'Thriller'
];

export const COUNTRIES_LIST = [
  'All', 'United States', 'Canada', 'Japan', 'United Kingdom', 'South Korea', 'France', 'Germany'
];
