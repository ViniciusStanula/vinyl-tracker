// Studio-album discography per /guias/melhores-discos artist, from MusicBrainz
// release-groups (primary type Album, no secondary types, official status),
// pulled 2026-12-14. Static on purpose: the list changes once every few years.
// Lists every album, in stock or not (owner decision 2026-12-14, an exception
// to the catalog-only content rule that holds for /artista and /disco).

export interface DiscographyEntry {
  year: number;
  title: string;
  mbid: string; // MusicBrainz release-group id
}

export const ARTIST_DISCOGRAPHY: Record<string, DiscographyEntry[]> = {
  "metallica": [
    { year: 1983, title: "Kill 'Em All", mbid: "f44f4f73-a714-31a1-a4b8-bfcaaf311f50" },
    { year: 1984, title: "Ride the Lightning", mbid: "0da580f2-6768-498f-af9d-2becaddf15e0" },
    { year: 1986, title: "Master of Puppets", mbid: "3d00fb45-f8ab-3436-a8e1-b4bfc4d66913" },
    { year: 1988, title: "...And Justice for All", mbid: "67553e23-8dad-3792-b6f2-8fedd5650ff3" },
    { year: 1991, title: "Metallica", mbid: "e8f70201-8899-3f0c-9e07-5d6495bc8046" },
    { year: 1996, title: "Load", mbid: "e389b7df-862d-3d91-a612-acca150f6e71" },
    { year: 1997, title: "Reload", mbid: "8fd32554-02a7-3788-a761-7012e0e75e55" },
    { year: 2003, title: "St. Anger", mbid: "8f1cc89b-7e80-3e1c-b571-8cf2b98db347" },
    { year: 2008, title: "Death Magnetic", mbid: "5c8a25bf-4764-3cce-8f37-30af79d3b101" },
    { year: 2011, title: "Lulu", mbid: "38d1077e-c270-49a8-92ca-87e7eb8d9fe4" },
    { year: 2016, title: "Hardwired... to Self-Destruct", mbid: "55d8ab42-990b-4c94-93c8-9ca7927b5fc0" },
    { year: 2023, title: "72 Seasons", mbid: "a0b7b436-94db-4df6-8c5f-bc0e5932a90e" },
  ],
  "iron-maiden": [
    { year: 1980, title: "Iron Maiden", mbid: "88a735ad-1f8a-3f96-b410-7e5058dff7f6" },
    { year: 1981, title: "Killers", mbid: "cf1e9a98-3ea7-33e5-a8b6-8665dd9a206b" },
    { year: 1982, title: "The Number of the Beast", mbid: "4ebfe175-e7ed-34cd-8e91-67c7e4a53579" },
    { year: 1983, title: "Piece of Mind", mbid: "169361b5-af6f-34ca-b8f2-13605a7f9691" },
    { year: 1984, title: "Powerslave", mbid: "60a20bc8-acac-3cbb-99f9-ce458317233a" },
    { year: 1986, title: "Somewhere in Time", mbid: "a5fe4d2d-3aab-3e86-91ad-22a3fe16c4f2" },
    { year: 1988, title: "Seventh Son of a Seventh Son", mbid: "1b0d4fdb-d4ee-308f-9755-ccb7dc31a001" },
    { year: 1990, title: "No Prayer for the Dying", mbid: "1a2e5820-19f6-3559-b32b-888ddb340f6a" },
    { year: 1992, title: "Fear of the Dark", mbid: "153c0331-41b2-33b9-b86e-c6717761aa80" },
    { year: 1995, title: "The X Factor", mbid: "4477b6ae-6935-315c-8a41-482cdf3d7040" },
    { year: 1998, title: "Virtual XI", mbid: "c4a2262d-08bf-35ba-846c-79209b1121c9" },
    { year: 2000, title: "Brave New World", mbid: "80296824-f1f3-3d1d-a073-c4469bfa6952" },
    { year: 2003, title: "Dance of Death", mbid: "3bbfa3e4-dfbc-31f2-93d8-86f109d5158c" },
    { year: 2006, title: "A Matter of Life and Death", mbid: "f27a9426-7f13-3c21-8861-204e42a82bd8" },
    { year: 2010, title: "The Final Frontier", mbid: "1ba23598-98e6-4fce-b26f-3cf076c14a12" },
    { year: 2015, title: "The Book of Souls", mbid: "2220348e-c3f7-4da7-9cad-d84530077234" },
    { year: 2021, title: "Senjutsu", mbid: "542a86ba-fcdf-4133-99e3-07a462743162" },
  ],
  "megadeth": [
    { year: 1985, title: "Killing Is My Business... and Business Is Good!", mbid: "5410e871-d248-384b-ad73-0cb23a543cef" },
    { year: 1986, title: "Peace Sells... but Who's Buying?", mbid: "4eea6bcc-3226-3c0d-a71d-af682a0a1dd8" },
    { year: 1988, title: "So Far, So Good... So What!", mbid: "0e4f3e50-73c5-3a57-871a-5264bc210989" },
    { year: 1990, title: "Rust in Peace", mbid: "19e7c9f3-7c4c-3a56-ba50-4156b39f76ca" },
    { year: 1992, title: "Countdown to Extinction", mbid: "04785b90-87cb-3d5d-a9a9-7f465e327bb4" },
    { year: 1994, title: "Youthanasia", mbid: "cd20894a-10eb-3f69-8550-a9b93446c2a8" },
    { year: 1997, title: "Cryptic Writings", mbid: "8f37e58c-0ab8-3393-88c0-fdb41488f233" },
    { year: 1999, title: "Risk", mbid: "49e5d092-0e76-3d60-a994-160a50bd2b7e" },
    { year: 2001, title: "The World Needs a Hero", mbid: "8f58b16b-049c-3fce-bf44-256015ea3b5b" },  // MusicBrainz: 2000; released May 2001
    { year: 2004, title: "The System Has Failed", mbid: "97ae834d-8b50-3068-bf38-807d94f32dd5" },
    { year: 2007, title: "United Abominations", mbid: "5462e170-d7a8-30d9-97a0-04bdf84e8811" },
    { year: 2009, title: "Endgame", mbid: "e165f024-3fab-4002-aad9-18da9c515d2a" },
    { year: 2011, title: "Th1rt3en", mbid: "41acf292-76c0-4c00-bd69-c3c5ebb7c593" },
    { year: 2013, title: "Super Collider", mbid: "e809dca1-6575-4f11-961b-a9d5c73ede67" },
    { year: 2016, title: "Dystopia", mbid: "6a5de5f5-b26a-4cf5-a497-b8238d0f6f40" },
    { year: 2022, title: "The Sick, the Dying... and the Dead!", mbid: "70b5b83b-8817-4cf3-8248-ec9ced2213e2" },
    { year: 2026, title: "Megadeth", mbid: "cd6f4a73-a18f-405e-8067-0f3bcdf6cac2" },
  ],
  "nirvana": [
    { year: 1989, title: "Bleach", mbid: "f1afec0b-26dd-3db5-9aa1-c91229a74a24" },
    { year: 1991, title: "Nevermind", mbid: "1b022e01-4da6-387b-8658-8678046e4cef" },
    { year: 1993, title: "In Utero", mbid: "2a0981fb-9593-3019-864b-ce934d97a16e" },
  ],
  "alice-in-chains": [
    { year: 1990, title: "Facelift", mbid: "7d026b9c-9159-34b5-a40d-14f134718394" },
    { year: 1992, title: "Dirt", mbid: "92d8f0c4-8c64-3bee-bee1-812a70e77efa" },
    { year: 1995, title: "Alice in Chains", mbid: "d2f5bcb9-a6e7-3d24-b2d6-95890b188c94" },
    { year: 2009, title: "Black Gives Way to Blue", mbid: "5bf55ee1-5074-4fbe-9cce-fde92e9161cf" },
    { year: 2013, title: "The Devil Put Dinosaurs Here", mbid: "7f925584-7f01-4965-addf-e5d254f875d1" },
    { year: 2018, title: "Rainier Fog", mbid: "66a00e64-afa2-409f-a5b0-8b5eaaa3f14b" },
  ],
  "linkin-park": [
    { year: 2000, title: "Hybrid Theory", mbid: "b5b4bb4b-8ba5-3acf-88cb-4cae2699d8da" },
    { year: 2003, title: "Meteora", mbid: "09474d62-17dd-3a4f-98fb-04c65f38a479" },
    { year: 2007, title: "Minutes to Midnight", mbid: "a4201f5c-f0d7-319c-ba9d-ba0bac38da7a" },
    { year: 2010, title: "A Thousand Suns", mbid: "65404106-2976-4f98-a0e2-4e76923ea06d" },
    { year: 2012, title: "Living Things", mbid: "af682b63-021e-4806-afac-9aa4380fc6bd" },
    { year: 2014, title: "The Hunting Party", mbid: "20292abb-7023-495b-8081-4b7be106a3b1" },
    { year: 2017, title: "One More Light", mbid: "b976c959-d13e-487c-85d7-cab70ed7c842" },
    { year: 2024, title: "From Zero", mbid: "a3159fb4-2ad3-4678-ba51-36fbc8b8430d" },
  ],
  "radiohead": [
    { year: 1993, title: "Pablo Honey", mbid: "cd76f76b-ff15-3784-a71d-4da3078a6851" },
    { year: 1994, title: "The Bends", mbid: "b8048f24-c026-3398-b23a-b5e50716cbc7" },
    { year: 1997, title: "OK Computer", mbid: "b1392450-e666-3926-a536-22c65f834433" },
    { year: 2000, title: "Kid A", mbid: "e75c0549-ad55-39e3-8025-c72c5d4a3c5d" },
    { year: 2001, title: "Amnesiac", mbid: "bca9280e-28b4-327f-8fe0-fd918579e486" },
    { year: 2003, title: "Hail to the Thief", mbid: "5c14fd50-a2f1-3672-9537-b0dad91bea2f" },
    { year: 2007, title: "In Rainbows", mbid: "6e335887-60ba-38f0-95af-fae7774336bf" },
    { year: 2011, title: "The King of Limbs", mbid: "899b6d09-807e-4c18-a6d4-3642e00d6a3d" },
    { year: 2016, title: "A Moon Shaped Pool", mbid: "bbce0087-d386-4246-a51d-dbcdfdbe8fb2" },
  ],
};
