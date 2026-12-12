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
  /** Alternative titles used when matching TMDB records. */
  aka?: string[];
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
    aka: ["Das Cabinet des Dr. Caligari"],
  },
  {
    slug: "carnival-of-souls",
    title: "Carnival of Souls",
    year: 1962,
    runtime: 83,
    directors: ["Herk Harvey"],
    cast: ["Candace Hilligoss", "Frances Feist", "Sidney Berger"],
    genre: "Horror, Supernatural, Psychological",
    subgenres: ["supernatural", "psychological", "classic"],
    description: "After surviving a car crash, a church organist starts over in Utah, but a pale stranger and an abandoned lakeside pavilion keep pulling her back.",
    archiveId: "CarnivalofSouls",
    file: "CarnivalOfSouls.mp4",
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
  },
  {
    slug: "the-phantom-of-the-opera",
    title: "The Phantom of the Opera",
    year: 1925,
    runtime: 106,
    directors: ["Rupert Julian"],
    cast: ["Lon Chaney", "Mary Philbin", "Norman Kerry"],
    genre: "Horror, Silent",
    subgenres: ["classic"],
    description: "A disfigured genius who haunts the catacombs beneath the Paris Opera becomes obsessed with a young soprano.",
    archiveId: "ThePhantomoftheOpera",
    file: "Phantom_of_the_Opera_512kb.mp4",
  },
  {
    slug: "the-little-shop-of-horrors",
    title: "The Little Shop of Horrors",
    year: 1960,
    runtime: 73,
    directors: ["Roger Corman"],
    cast: ["Jonathan Haze", "Jackie Joseph", "Mel Welles", "Jack Nicholson"],
    genre: "Horror, Comedy",
    subgenres: ["classic"],
    description: "A clumsy florist's assistant grows a strange plant that makes the shop famous, and it has developed a taste for human blood.",
    archiveId: "The_Little_Shop_of_Horrors.mpeg",
    file: "The_Little_Shop_of_Horrors.mp4",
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
  },
  {
    slug: "the-brain-that-wouldnt-die",
    title: "The Brain That Wouldn't Die",
    year: 1962,
    runtime: 71,
    directors: ["Joseph Green"],
    cast: ["Jason Evers", "Virginia Leith", "Leslie Daniels"],
    genre: "Horror, Science Fiction",
    subgenres: ["classic"],
    description: "A reckless surgeon keeps his fiancée's severed head alive after a car crash while he hunts for a new body.",
    archiveId: "brain_that_wouldnt_die",
    file: "brain_that_wouldnt_die.mp4",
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
  },
  {
    slug: "the-screaming-skull",
    title: "The Screaming Skull",
    year: 1958,
    runtime: 67,
    directors: ["Alex Nicol"],
    cast: ["John Hudson", "Peggy Webber", "Russ Conway"],
    genre: "Horror, Haunted House, Psychological",
    subgenres: ["haunted-house", "psychological", "classic"],
    description: "A fragile newlywed moves into her husband's mansion and starts seeing the skull of his drowned first wife.",
    archiveId: "TheScreamingSkull",
    file: "TheScreamingSkull.mp4",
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
  },
  {
    slug: "the-hands-of-orlac",
    title: "The Hands of Orlac",
    year: 1924,
    runtime: 113,
    directors: ["Robert Wiene"],
    cast: ["Conrad Veidt", "Alexandra Sorina", "Fritz Kortner"],
    genre: "Horror, Psychological, Silent",
    subgenres: ["psychological", "classic"],
    description: "A concert pianist who loses his hands in a train crash is given the hands of an executed murderer.",
    archiveId: "TheHandsOfOrlac1924",
    file: "Orlacs.hande.1924.wiene-mov-QuicktimeVideo.mp4",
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
