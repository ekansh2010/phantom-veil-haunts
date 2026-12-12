/**
 * Public-domain horror features that can be streamed in full, legally, from the
 * Internet Archive (https://archive.org/details/feature_films).
 *
 * Every `archiveId` / `file` pair was checked against archive.org's metadata API:
 * the item is public, sits in the feature_films collection and the file is the
 * full-length MP4. Posters are bundled locally (see posterFor).
 *
 * These titles are always in the catalog. When TMDB is configured each one is
 * linked to its TMDB record (real rating, backdrop, cast photos, trailer) and the
 * stream is attached to that record instead.
 */

export interface PublicDomainFilm {
  /** Slug; the public id is `pd-<slug>`. */
  slug: string;
  title: string;
  year: number;
  /** Minutes (length of the archived print). */
  runtime: number;
  directors: string[];
  cast: string[];
  genre: string;
  subgenres: string[];
  description: string;
  archiveId: string;
  /** Path of the MP4 inside the archive item. */
  file: string;
  /** Vertical resolution of `file` in pixels (from the archive's metadata). */
  height: number;
  /**
   * A sharper copy that plays in the browser, when one exists. It becomes the main stream and
   * the archive file above stays as the automatic fallback.
   */
  hd?: StreamSource;
  /** Alternative titles used when matching TMDB records. */
  aka?: string[];
}

export type StreamProvider = "Internet Archive" | "Wikimedia Commons";

export interface StreamSource {
  provider: StreamProvider;
  /** Direct video URL (MP4 or WebM) that a <video> element can play. */
  url: string;
  /** Page crediting the host and the file's public-domain status. */
  page: string;
  height: number;
}

/** Posters are bundled with the frontend (frontend/public/posters/pd), originally from Wikimedia. */
const POSTER_EXT: Record<string, string> = { "a-bucket-of-blood": "png", "the-little-shop-of-horrors": "webp", "the-terror": "png" };
export const posterFor = (slug: string) => `/posters/pd/${slug}.${POSTER_EXT[slug] ?? "jpg"}`;

export const PUBLIC_DOMAIN_FILMS: PublicDomainFilm[] = [
  {
    slug: "night-of-the-living-dead",
    title: "Night of the Living Dead",
    year: 1968,
    runtime: 96,
    directors: ["George A. Romero"],
    cast: ["Duane Jones", "Judith O'Dea", "Karl Hardman", "Marilyn Eastman"],
    genre: "Horror, Zombie",
    subgenres: ["zombie", "classic"],
    description: "Strangers barricade themselves inside a rural Pennsylvania farmhouse as the recently dead rise and close in on the living.",
    archiveId: "Night.Of.The.Living.Dead_1080p",
    file: "NightOfTheLivingDead_PS3.mp4",
    height: 1080,
  },
  {
    slug: "nosferatu",
    title: "Nosferatu",
    year: 1922,
    runtime: 93,
    directors: ["F. W. Murnau"],
    cast: ["Max Schreck", "Gustav von Wangenheim", "Greta Schröder"],
    genre: "Horror, Supernatural, Silent",
    subgenres: ["supernatural", "classic"],
    description: "An estate agent travels to the Carpathians to sell a house to Count Orlok, never suspecting he is about to bring a plague-carrying vampire home.",
    archiveId: "Nosferatu_most_complete_version_93_mins.",
    file: "Nosferatu_1922_Symphony_of_Horror_512kb.mp4",
    height: 240,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/7/78/Nosferatu_%281922%29.webm/Nosferatu_%281922%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:Nosferatu_(1922).webm",
      height: 1080,
    },
    aka: ["Nosferatu, eine Symphonie des Grauens", "Nosferatu: A Symphony of Horror"],
  },
  {
    slug: "the-cabinet-of-dr-caligari",
    title: "The Cabinet of Dr. Caligari",
    year: 1920,
    runtime: 77,
    directors: ["Robert Wiene"],
    cast: ["Werner Krauss", "Conrad Veidt", "Lil Dagover"],
    genre: "Horror, Psychological, Silent",
    subgenres: ["psychological", "classic"],
    description: "In a crooked, hand-painted town, a fairground showman and the sleepwalker he exhibits are tied to a string of murders.",
    archiveId: "the-cabinet-of-dr-caligari-1920",
    file: "The Cabinet of Dr Caligari (1920).mp4",
    height: 360,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/88/The_Cabinet_of_Dr._Caligari_%281920%29.webm/The_Cabinet_of_Dr._Caligari_%281920%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Cabinet_of_Dr._Caligari_(1920).webm",
      height: 1080,
    },
    aka: ["Das Cabinet des Dr. Caligari"],
  },
  {
    slug: "carnival-of-souls",
    title: "Carnival of Souls",
    year: 1962,
    runtime: 78,
    directors: ["Herk Harvey"],
    cast: ["Candace Hilligoss", "Frances Feist", "Sidney Berger"],
    genre: "Horror, Supernatural, Psychological",
    subgenres: ["supernatural", "psychological", "classic"],
    description: "After surviving a car crash, a church organist starts over in Utah, but a pale stranger and an abandoned lakeside pavilion keep pulling her back.",
    archiveId: "CarnivalofSouls",
    file: "CarnivalOfSouls.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/6/69/Carnival_of_Souls_%281962%29_by_Herk_Harvey.webm/Carnival_of_Souls_%281962%29_by_Herk_Harvey.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:Carnival_of_Souls_(1962)_by_Herk_Harvey.webm",
      height: 1080,
    },
  },
  {
    slug: "house-on-haunted-hill",
    title: "House on Haunted Hill",
    year: 1959,
    runtime: 75,
    directors: ["William Castle"],
    cast: ["Vincent Price", "Carol Ohmart", "Richard Long", "Elisha Cook Jr."],
    genre: "Horror, Haunted House",
    subgenres: ["haunted-house", "classic"],
    description: "An eccentric millionaire offers five strangers $10,000 each to survive one night locked inside a mansion with a murderous past.",
    archiveId: "house_on_haunted_hill_ipod",
    file: "house_on_haunted_hill.mp4",
    height: 480,
    hd: {
      provider: "Internet Archive",
      url: "https://archive.org/download/HouseOnHauntedHill_201605/house%20on%20haunted%20hill.m4v",
      page: "https://archive.org/details/HouseOnHauntedHill_201605",
      height: 720,
    },
  },
  {
    slug: "the-last-man-on-earth",
    title: "The Last Man on Earth",
    year: 1964,
    runtime: 87,
    directors: ["Ubaldo Ragona", "Sidney Salkow"],
    cast: ["Vincent Price", "Franca Bettoia", "Emma Danieli"],
    genre: "Horror, Zombie, Science Fiction",
    subgenres: ["zombie", "classic"],
    description: "The lone survivor of a plague hunts the vampiric infected by day and barricades himself against them every night.",
    archiveId: "lastmanonearth-1964",
    file: "lastmanonearth-1964.mp4",
    height: 360,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/9/9d/The_Last_Man_on_Earth_%281964%29_by_Ubaldo_Ragona_and_Sidney_Salkow.webm/The_Last_Man_on_Earth_%281964%29_by_Ubaldo_Ragona_and_Sidney_Salkow.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Last_Man_on_Earth_(1964)_by_Ubaldo_Ragona_and_Sidney_Salkow.webm",
      height: 824,
    },
  },
  {
    slug: "white-zombie",
    title: "White Zombie",
    year: 1932,
    runtime: 65,
    directors: ["Victor Halperin"],
    cast: ["Bela Lugosi", "Madge Bellamy", "Joseph Cawthorn"],
    genre: "Horror, Zombie, Supernatural",
    subgenres: ["zombie", "supernatural", "classic"],
    description: "On a Haitian plantation, a voodoo master who works his sugar mill with the walking dead is paid to steal a young bride.",
    archiveId: "white_zombie",
    file: "white_zombie.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/3/38/White_Zombie_%281932%29_by_Victor_Hugo_Halperin_HR.webm/White_Zombie_%281932%29_by_Victor_Hugo_Halperin_HR.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:White_Zombie_(1932)_by_Victor_Hugo_Halperin_HR.webm",
      height: 1080,
    },
  },
  {
    slug: "the-phantom-of-the-opera",
    title: "The Phantom of the Opera",
    year: 1925,
    runtime: 91,
    directors: ["Rupert Julian"],
    cast: ["Lon Chaney", "Mary Philbin", "Norman Kerry"],
    genre: "Horror, Silent",
    subgenres: ["classic"],
    description: "A disfigured genius who haunts the catacombs beneath the Paris Opera becomes obsessed with a young soprano.",
    archiveId: "ThePhantomoftheOpera",
    file: "Phantom_of_the_Opera_512kb.mp4",
    height: 240,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c4/The_Phantom_of_the_Opera_%281925%29.webm/The_Phantom_of_the_Opera_%281925%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Phantom_of_the_Opera_(1925).webm",
      height: 1080,
    },
  },
  {
    slug: "the-little-shop-of-horrors",
    title: "The Little Shop of Horrors",
    year: 1960,
    runtime: 72,
    directors: ["Roger Corman"],
    cast: ["Jonathan Haze", "Jackie Joseph", "Mel Welles", "Jack Nicholson"],
    genre: "Horror, Comedy",
    subgenres: ["classic"],
    description: "A clumsy florist's assistant grows a strange plant that makes the shop famous, and it has developed a taste for human blood.",
    archiveId: "The_Little_Shop_of_Horrors.mpeg",
    file: "The_Little_Shop_of_Horrors.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/2/20/The_Little_Shop_of_Horrors_%281960%29_by_Roger_Corman.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Little_Shop_of_Horrors_(1960)_by_Roger_Corman.webm",
      height: 1072,
    },
  },
  {
    slug: "the-bat",
    title: "The Bat",
    year: 1959,
    runtime: 82,
    directors: ["Crane Wilbur"],
    cast: ["Vincent Price", "Agnes Moorehead", "Gavin Gordon"],
    genre: "Horror, Mystery, Haunted House",
    subgenres: ["haunted-house", "classic"],
    description: "A mystery novelist renting a lonely country mansion is stalked by a masked killer searching for a hidden fortune.",
    archiveId: "The_Bat_Vincent_Price",
    file: "The_Bat_24fps.mp4",
    height: 360,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/81/The_Bat_%281959%29_by_Crane_Wilbur.webm/The_Bat_%281959%29_by_Crane_Wilbur.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Bat_(1959)_by_Crane_Wilbur.webm",
      height: 1080,
    },
  },
  {
    slug: "dementia-13",
    title: "Dementia 13",
    year: 1963,
    runtime: 75,
    directors: ["Francis Ford Coppola"],
    cast: ["William Campbell", "Luana Anders", "Bart Patton"],
    genre: "Horror, Slasher",
    subgenres: ["slasher", "classic"],
    description: "A scheming widow joins her late husband's family at their Irish castle, where an axe murderer is waiting in the dark.",
    archiveId: "dementia-13-1963_202312",
    file: "Dementia 13 (1963).mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d4/Dementia_13_%281963%29_by_Francis_Ford_Coppola_2.webm/Dementia_13_%281963%29_by_Francis_Ford_Coppola_2.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:Dementia_13_(1963)_by_Francis_Ford_Coppola_2.webm",
      height: 1080,
    },
  },
  {
    slug: "the-terror",
    title: "The Terror",
    year: 1963,
    runtime: 79,
    directors: ["Roger Corman"],
    cast: ["Boris Karloff", "Jack Nicholson", "Sandra Knight"],
    genre: "Horror, Supernatural",
    subgenres: ["supernatural", "classic"],
    description: "A lost French officer follows a mysterious young woman to a baron's castle on the Baltic coast and into a ghostly secret.",
    archiveId: "TheTerror",
    file: "TheTerror.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e7/The_Terror_%281963%29.webm/The_Terror_%281963%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Terror_(1963).webm",
      height: 1044,
    },
  },
  {
    slug: "the-hunchback-of-notre-dame",
    title: "The Hunchback of Notre Dame",
    year: 1923,
    runtime: 101,
    directors: ["Wallace Worsley"],
    cast: ["Lon Chaney", "Patsy Ruth Miller", "Norman Kerry"],
    genre: "Horror, Drama, Silent",
    subgenres: ["classic"],
    description: "In fifteenth-century Paris, the bell-ringer Quasimodo risks everything to protect the dancer Esmeralda.",
    archiveId: "The_Hunchback_of_Notre_Dame",
    file: "The_Hunchback_of_Notre_Dame_512kb.mp4",
    height: 240,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/The_Hunchback_of_Notre_Dame_%28Wallace_Worsley%2C_1923%29.webm/The_Hunchback_of_Notre_Dame_%28Wallace_Worsley%2C_1923%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Hunchback_of_Notre_Dame_(Wallace_Worsley,_1923).webm",
      height: 1080,
    },
  },
  {
    slug: "dr-jekyll-and-mr-hyde",
    title: "Dr. Jekyll and Mr. Hyde",
    year: 1920,
    runtime: 83,
    directors: ["John S. Robertson"],
    cast: ["John Barrymore", "Martha Mansfield", "Brandon Hurst"],
    genre: "Horror, Psychological, Silent",
    subgenres: ["psychological", "classic"],
    description: "A respected London doctor's experiment to split good from evil unleashes the monster living inside him.",
    archiveId: "Dr.JekyllAndMr.Hyde1920DirectorJohnS.Robertson",
    file: "Dr-Jekyll-and-Mr-Hyde-v2.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/5/56/Dr._Jekyll_and_Mr._Hyde_%281920%29_by_John_S._Robertson_HR.webm/Dr._Jekyll_and_Mr._Hyde_%281920%29_by_John_S._Robertson_HR.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:Dr._Jekyll_and_Mr._Hyde_(1920)_by_John_S._Robertson_HR.webm",
      height: 1080,
    },
  },
  {
    slug: "the-brain-that-wouldnt-die",
    title: "The Brain That Wouldn't Die",
    year: 1962,
    runtime: 83,
    directors: ["Joseph Green"],
    cast: ["Jason Evers", "Virginia Leith", "Leslie Daniels"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "A reckless surgeon keeps his fiancée's severed head alive after a car crash while he hunts for a new body.",
    archiveId: "brain_that_wouldnt_die",
    file: "brain_that_wouldnt_die.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/e/e9/The_Brain_That_Wouldn%27t_Die_%281962%29_by_Joseph_Green.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Brain_That_Wouldn%27t_Die_(1962)_by_Joseph_Green.webm",
      height: 1072,
    },
  },
  {
    slug: "plan-9-from-outer-space",
    title: "Plan 9 from Outer Space",
    year: 1957,
    runtime: 78,
    directors: ["Ed Wood"],
    cast: ["Gregory Walcott", "Mona McKinnon", "Tor Johnson", "Bela Lugosi"],
    genre: "Horror, Zombie, Science Fiction",
    subgenres: ["zombie", "classic"],
    description: "Aliens raise the dead of a California cemetery to stop humanity from building a doomsday weapon.",
    archiveId: "plan.-9.-from.-outer.-space.-1957",
    file: "Plan 9 From Outer Space (1957)/mp4/Plan.9.From.Outer.Space.1957.mp4",
    height: 1072,
  },
  {
    slug: "the-screaming-skull",
    title: "The Screaming Skull",
    year: 1958,
    runtime: 68,
    directors: ["Alex Nicol"],
    cast: ["John Hudson", "Peggy Webber", "Russ Conway"],
    genre: "Horror, Haunted House, Psychological",
    subgenres: ["haunted-house", "psychological", "classic"],
    description: "A fragile newlywed moves into her husband's mansion and starts seeing the skull of his drowned first wife.",
    archiveId: "TheScreamingSkull",
    file: "TheScreamingSkull.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b0/The_Screaming_Skull.webm/The_Screaming_Skull.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Screaming_Skull.webm",
      height: 1080,
    },
  },
  {
    slug: "horror-express",
    title: "Horror Express",
    year: 1972,
    runtime: 88,
    directors: ["Eugenio Martín"],
    cast: ["Christopher Lee", "Peter Cushing", "Telly Savalas"],
    genre: "Horror, Supernatural, Science Fiction",
    subgenres: ["supernatural", "classic"],
    description: "A frozen prehistoric creature thaws aboard the Trans-Siberian Express and begins draining the minds of its passengers.",
    archiveId: "Horror_Express",
    file: "Horror_Express.mp4",
    height: 480,
  },
  {
    slug: "the-gorilla",
    title: "The Gorilla",
    year: 1939,
    runtime: 66,
    directors: ["Allan Dwan"],
    cast: ["The Ritz Brothers", "Bela Lugosi", "Anita Louise", "Patsy Kelly"],
    genre: "Horror, Comedy, Haunted House",
    subgenres: ["haunted-house", "classic"],
    description: "Three bumbling detectives guard a threatened millionaire on a stormy night while an escaped gorilla prowls his mansion.",
    archiveId: "the_gorilla",
    file: "the_gorilla.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e6/The_Gorilla_%281939%29_by_Allan_Dwan.webm/The_Gorilla_%281939%29_by_Allan_Dwan.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Gorilla_(1939)_by_Allan_Dwan.webm",
      height: 1080,
    },
  },
  {
    slug: "bluebeard",
    title: "Bluebeard",
    year: 1944,
    runtime: 71,
    directors: ["Edgar G. Ulmer"],
    cast: ["John Carradine", "Jean Parker", "Nils Asther"],
    genre: "Horror, Psychological, Thriller",
    subgenres: ["psychological", "classic"],
    description: "In nineteenth-century Paris, a gentle puppeteer and painter strangles the women who pose for him, and a young dressmaker may be next.",
    archiveId: "Bluebeard",
    file: "Bluebeard.mp4",
    height: 480,
    hd: {
      provider: "Internet Archive",
      url: "https://archive.org/download/bluebeard-1944-john-carradine-crime-horror-thriller/Bluebeard%20(1944)%20John%20Carradine-%20Crime%2C%20Horror%2C%20Thriller%20Full%20Length%20Film.ia.mp4",
      page: "https://archive.org/details/bluebeard-1944-john-carradine-crime-horror-thriller",
      height: 1080,
    },
  },
  {
    slug: "the-ape-man",
    title: "The Ape Man",
    year: 1943,
    runtime: 64,
    directors: ["William Beaudine"],
    cast: ["Bela Lugosi", "Louise Currie", "Wallace Ford"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "A scientist's experiment leaves him half man, half ape, and only human spinal fluid can turn him back.",
    archiveId: "TheApeMan",
    file: "TheApeMan.mp4",
    height: 360,
  },
  {
    slug: "haxan",
    title: "Häxan",
    year: 1922,
    runtime: 105,
    directors: ["Benjamin Christensen"],
    cast: ["Benjamin Christensen", "Elisabeth Christensen", "Maren Pedersen"],
    genre: "Horror, Supernatural, Silent",
    subgenres: ["supernatural", "classic"],
    description: "Part documentary, part fever dream: a history of witchcraft from medieval demons and sabbaths to the witch trials.",
    archiveId: "Haxan_tinted_and_subtitled",
    file: "Haxan_512kb.mp4",
    height: 240,
    aka: ["Haxan", "Witchcraft Through the Ages"],
  },
  {
    slug: "the-corpse-vanishes",
    title: "The Corpse Vanishes",
    year: 1942,
    runtime: 63,
    directors: ["Wallace Fox"],
    cast: ["Bela Lugosi", "Luana Walters", "Tristram Coffin"],
    genre: "Horror, Mystery",
    subgenres: ["classic"],
    description: "Brides collapse at the altar and their bodies disappear. A reporter follows the trail to a scientist keeping his wife eternally young.",
    archiveId: "TheCorpseVanishes",
    file: "TheCorpseVanishes.mp4",
    height: 480,
    hd: {
      provider: "Internet Archive",
      url: "https://archive.org/download/the-corpse-vanishes-1942-bela-lugosi-horror-sci-fi-full-length-movie/The%20Corpse%20Vanishes%20(1942)%20Bela%20Lugosi%20-%20Horror%2C%20Sci-Fi%20Full%20Length%20Movie.ia.mp4",
      page: "https://archive.org/details/the-corpse-vanishes-1942-bela-lugosi-horror-sci-fi-full-length-movie",
      height: 1080,
    },
  },
  {
    slug: "the-killer-shrews",
    title: "The Killer Shrews",
    year: 1959,
    runtime: 69,
    directors: ["Ray Kellogg"],
    cast: ["James Best", "Ingrid Goude", "Ken Curtis"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "A hurricane strands a boat captain on an island where a scientist's experiments have bred giant, starving shrews.",
    archiveId: "The_Killer_Shrews",
    file: "The_Killer_Shrews.mp4",
    height: 480,
  },
  {
    slug: "the-devil-bat",
    title: "The Devil Bat",
    year: 1940,
    runtime: 68,
    directors: ["Jean Yarbrough"],
    cast: ["Bela Lugosi", "Suzanne Kaaren", "Dave O'Brien"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "A bitter chemist breeds giant bats and trains them to kill anyone wearing his new aftershave.",
    archiveId: "Devil_Bat_movie",
    file: "Devil_Bat_512x384.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c4/The_Devil_Bat_%281940%29_by_Jean_Yarbrough.webm/The_Devil_Bat_%281940%29_by_Jean_Yarbrough.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Devil_Bat_(1940)_by_Jean_Yarbrough.webm",
      height: 1080,
    },
  },
  {
    slug: "a-bucket-of-blood",
    title: "A Bucket of Blood",
    year: 1959,
    runtime: 65,
    directors: ["Roger Corman"],
    cast: ["Dick Miller", "Barboura Morris", "Antony Carbone"],
    genre: "Horror, Comedy, Psychological",
    subgenres: ["psychological", "classic"],
    description: "A busboy at a beatnik café becomes the toast of the art scene with lifelike sculptures that hide a gruesome secret.",
    archiveId: "ABucketofBlood",
    file: "Bucket_1959.mp4",
    height: 544,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/3/3e/A_Bucket_of_Blood_%281959%29_by_Roger_Corman_2.webm/A_Bucket_of_Blood_%281959%29_by_Roger_Corman_2.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:A_Bucket_of_Blood_(1959)_by_Roger_Corman_2.webm",
      height: 1080,
    },
  },
  {
    slug: "attack-of-the-giant-leeches",
    title: "Attack of the Giant Leeches",
    year: 1959,
    runtime: 62,
    directors: ["Bernard L. Kowalski"],
    cast: ["Ken Clark", "Yvette Vickers", "Jan Shepard"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "People in a Florida swamp town keep vanishing, dragged under the water by enormous leeches.",
    archiveId: "cco_attackofthegiantleeches",
    file: "ccoPublicDomainAttack_of_the_Giant_Leeches.mp4",
    height: 360,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/2/25/Attack_of_the_Giant_Leeches_%281959%29_by_Bernard_L._Kowalski.webm/Attack_of_the_Giant_Leeches_%281959%29_by_Bernard_L._Kowalski.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:Attack_of_the_Giant_Leeches_(1959)_by_Bernard_L._Kowalski.webm",
      height: 1080,
    },
  },
  {
    slug: "messiah-of-evil",
    title: "Messiah of Evil",
    year: 1973,
    runtime: 90,
    directors: ["Willard Huyck", "Gloria Katz"],
    cast: ["Marianna Hill", "Michael Greer", "Joy Bang"],
    genre: "Horror, Supernatural, Zombie",
    subgenres: ["supernatural", "zombie", "classic"],
    description: "Searching for her missing father, a young woman reaches a fog-bound coastal town whose people are waiting for something ancient to return.",
    archiveId: "MessiahofEvil_avi",
    file: "Messiah_of_Evil.mp4",
    height: 480,
  },
  {
    slug: "tormented",
    title: "Tormented",
    year: 1960,
    runtime: 76,
    directors: ["Bert I. Gordon"],
    cast: ["Richard Carlson", "Susan Gordon", "Juli Reding"],
    genre: "Horror, Supernatural",
    subgenres: ["supernatural", "classic"],
    description: "A jazz pianist lets his former lover fall to her death from a lighthouse, and her ghost is determined to stop his wedding.",
    archiveId: "tormented",
    file: "tormented.mp4",
    height: 480,
    hd: {
      provider: "Internet Archive",
      url: "https://archive.org/download/tormented-1960/Tormented%20(1960).mp4",
      page: "https://archive.org/details/tormented-1960",
      height: 1080,
    },
  },
  {
    slug: "dead-men-walk",
    title: "Dead Men Walk",
    year: 1943,
    runtime: 63,
    directors: ["Sam Newfield"],
    cast: ["George Zucco", "Mary Carlisle", "Dwight Frye"],
    genre: "Horror, Supernatural",
    subgenres: ["supernatural", "classic"],
    description: "A village doctor kills his occultist twin brother, who climbs out of the grave as a vampire bent on revenge.",
    archiveId: "DeadMenWalk",
    file: "DeadMenWalk.mp4",
    height: 480,
  },
  {
    slug: "the-golem",
    title: "The Golem: How He Came into the World",
    year: 1920,
    runtime: 101,
    directors: ["Paul Wegener", "Carl Boese"],
    cast: ["Paul Wegener", "Albert Steinrück", "Lyda Salmonova"],
    genre: "Horror, Supernatural, Silent",
    subgenres: ["supernatural", "classic"],
    description: "In sixteenth-century Prague, a rabbi brings a giant of clay to life to protect the ghetto, until it breaks free of his control.",
    archiveId: "TheGolem_893",
    file: "TheGolem_512kb.mp4",
    height: 240,
    aka: ["The Golem", "Der Golem, wie er in die Welt kam"],
  },
  {
    slug: "revolt-of-the-zombies",
    title: "Revolt of the Zombies",
    year: 1936,
    runtime: 62,
    directors: ["Victor Halperin"],
    cast: ["Dorothy Stone", "Dean Jagger", "Roy D'Arcy"],
    genre: "Horror, Zombie",
    subgenres: ["zombie", "classic"],
    description: "In Cambodia, an army officer learns the secret of turning soldiers into zombies and uses it to win the woman he loves.",
    archiveId: "RevoltoftheZombies_",
    file: "RevoltoftheZombies.mp4",
    height: 480,
    hd: {
      provider: "Internet Archive",
      url: "https://archive.org/download/revolt-of-the-zombies-1936/Revolt%20of%20the%20Zombies%20(1936).mp4",
      page: "https://archive.org/details/revolt-of-the-zombies-1936",
      height: 720,
    },
  },
  {
    slug: "the-hideous-sun-demon",
    title: "The Hideous Sun Demon",
    year: 1958,
    runtime: 73,
    directors: ["Robert Clarke"],
    cast: ["Robert Clarke", "Patricia Manning", "Nan Peterson"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "After a lab accident exposes him to radiation, a scientist turns into a scaly killer whenever sunlight touches his skin.",
    archiveId: "the.-hideous.-sun.-demon.-1958",
    file: "The Hideous Sun Demon (1958)/mp4/The.Hideous.Sun.Demon.1958.ia.mp4",
    height: 576,
  },
  {
    slug: "silent-night-bloody-night",
    title: "Silent Night, Bloody Night",
    year: 1972,
    runtime: 85,
    directors: ["Theodore Gershuny"],
    cast: ["Patrick O'Neal", "James Patterson", "Mary Woronov"],
    genre: "Horror, Slasher, Haunted House",
    subgenres: ["slasher", "haunted-house", "classic"],
    description: "A lawyer arrives at Christmas to sell an old mansion just as an escaped asylum inmate starts killing the townspeople.",
    archiveId: "SilentNightBloodyNight",
    file: "Silent_Night_Bloody_Night.mp4",
    height: 480,
  },
  {
    slug: "the-vampire-bat",
    title: "The Vampire Bat",
    year: 1933,
    runtime: 60,
    directors: ["Frank R. Strayer"],
    cast: ["Lionel Atwill", "Fay Wray", "Melvyn Douglas"],
    genre: "Horror, Supernatural, Mystery",
    subgenres: ["supernatural", "classic"],
    description: "Villagers blame vampires for a wave of bloodless corpses, but the police inspector suspects someone much closer to home.",
    archiveId: "TheVampireBat",
    file: "TheVampireBat.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/5/5b/The_Vampire_Bat_%281933%29.webm/The_Vampire_Bat_%281933%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:The_Vampire_Bat_(1933).webm",
      height: 1080,
    },
  },
  {
    slug: "the-hands-of-orlac",
    title: "The Hands of Orlac",
    year: 1924,
    runtime: 98,
    directors: ["Robert Wiene"],
    cast: ["Conrad Veidt", "Alexandra Sorina", "Fritz Kortner"],
    genre: "Horror, Psychological, Silent",
    subgenres: ["psychological", "classic"],
    description: "A concert pianist who loses his hands in a train crash is given the hands of an executed murderer.",
    archiveId: "TheHandsOfOrlac1924",
    file: "Orlacs.hande.1924.wiene-mov-QuicktimeVideo.mp4",
    height: 480,
    hd: {
      provider: "Wikimedia Commons",
      url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f7/Orlacs_H%C3%A4nde_%281924%29.webm/Orlacs_H%C3%A4nde_%281924%29.webm.1080p.vp9.webm",
      page: "https://commons.wikimedia.org/wiki/File:Orlacs_H%C3%A4nde_(1924).webm",
      height: 1080,
    },
    aka: ["Orlacs Hände"],
  },
];

export const publicDomainId = (f: Pick<PublicDomainFilm, "slug">) => `pd-${f.slug}`;

/** Direct, range-capable MP4 URL for an archive item file. */
export const archiveStreamUrl = (archiveId: string, file: string) =>
  `https://archive.org/download/${encodeURIComponent(archiveId)}/${file.split("/").map(encodeURIComponent).join("/")}`;

export const archivePageUrl = (archiveId: string) => `https://archive.org/details/${encodeURIComponent(archiveId)}`;

/** Lower-case, accent- and punctuation-free form used to match titles across sources. */
export const normalizeTitle = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^(the|a|an) /, "")
    .trim();

/** The public-domain film a title/year pair refers to (release year may differ by one between sources). */
export const findPublicDomainFilm = (title: string, year?: number, originalTitle?: string): PublicDomainFilm | undefined => {
  const names = [title, originalTitle].filter((n): n is string => !!n).map(normalizeTitle);
  return PUBLIC_DOMAIN_FILMS.find(
    (f) =>
      (year === undefined || Math.abs(f.year - year) <= 1) &&
      [f.title, ...(f.aka ?? [])].map(normalizeTitle).some((n) => names.includes(n)),
  );
};

/** "1080p", "720p", "480p"… and whether it counts as HD (720p and up). */
export const qualityLabel = (height: number) => ({ label: `${height >= 1000 ? 1080 : height}p`, hd: height >= 700 });

/** The film's best stream, with the plain archive copy as a fallback when a sharper source exists. */
export const streamSourcesFor = (film: PublicDomainFilm): { main: StreamSource; fallback?: StreamSource } => {
  const archive: StreamSource = {
    provider: "Internet Archive",
    url: archiveStreamUrl(film.archiveId, film.file),
    page: archivePageUrl(film.archiveId),
    height: film.height,
  };
  return film.hd ? { main: film.hd, fallback: archive } : { main: archive };
};

/**
 * Which bundled film a stored movie streams. The list in this file is the source of truth, so
 * swapping a film to a better copy needs no database change. Matched by archive item first,
 * then by title and year (TMDB-linked records may still hold an older archive id).
 */
export const publicDomainFilmFor = (m: { archiveId?: string; title: string; year?: number; originalTitle?: string }) =>
  (m.archiveId ? PUBLIC_DOMAIN_FILMS.find((f) => f.archiveId === m.archiveId) : undefined) ?? findPublicDomainFilm(m.title, m.year, m.originalTitle);

/**
 * Fields that turn a TMDB record into a playable one when it is a known public-domain film.
 * The film is always kept in the horror library (TMDB files a few, e.g. The Hunchback of
 * Notre Dame, under Drama only).
 */
export const streamFieldsFor = (
  title: string,
  year?: number,
  originalTitle?: string,
): { archiveId: string; archiveFile: string; isHorror: true; tags: string[] } | null => {
  const film = findPublicDomainFilm(title, year, originalTitle);
  return film ? { archiveId: film.archiveId, archiveFile: film.file, isHorror: true, tags: film.subgenres } : null;
};
