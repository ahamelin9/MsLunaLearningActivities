// Mochi's Hide & Seek's content (GAME-22b): the hiding spots for levels 1 and
// 2, the sentences for levels 3 and 4, and level 5's.
//
// Levels 1 and 2 need no writing: a question is a thing and one of the places
// it's drawn with, and its two wrong answers are other places of that same
// thing. So a wrong answer always makes sense ("in the table" can't come up),
// and there's a drawing of every one. `CLASH` is the pairs that could both be
// true of one picture, which no thing has together.
//
// Levels 3 and 4 share their sentences, every word tagged with its kind, as
// Word Quest's are (grade34/kindsOfWords.ts has what each tag means), so a
// miss can say why by the word tapped. The phrase is in brackets, its
// preposition first and its object last, and the second part is what the
// phrase tells:
//
//   q('The/art cat/n sleeps/v [under/prep the/art bed/n].', 'where')
//
// Level 5's have one word marked, which is a preposition in one sentence and
// not in the next. `[up the stairs]` is a phrase, so its first word is one;
// `*up*` isn't, and the second part says why.
//
// Level 6's are little stories with every phrase in brackets, its preposition
// saying what the phrase tells, and two questions each: what's asked, then the
// preposition that answers it:
//
//   ...story('Mochi/n hid/v [behind/prep:where the/art barn/n].', ['where Mochi hid', 'behind'])
//
// The rules, held by .claude/skills/know-how/mochi-check.mjs:
// - at least 120 sentences for 1st and 2nd grade, 5 to 7 words, and 120 for 3rd & 4th,
//   7 to 10 words (the teacher, GAME-25), with at least 25 prepositions; about
//   1 in 10 starts with one;
// - one preposition in a sentence, and no other word that could be one
//   ("to swim", "come in"), so only one tap is right;
// - one noun or pronoun in the phrase, last, so its object is never in doubt
//   ("the school bus" has two);
// - no form of "be": its miss line would say it tells what happens;
// - the same word always has the same tag;
// - what each preposition tells has Luna's line for it (HideAndSeek/lines.ts);
// - level 5 has 60 of each, and every word marked is there in both jobs;
// - level 6 has 120 stories or more, of 3 sentences and up to 24 words, with 4
//   or 5 prepositions, none twice; a question has the verb of the sentence it's
//   about, which no other sentence there has, and never its own answer, and
//   only one phrase there tells what it asks.
//
// Write them plain and true to everyday sense, our own words. No word that is
// said two ways (dove, desert, read), since the voice may say the other one.

import { TAG_KINDS, type WordTag } from './grade34/kindsOfWords';

// ---------- levels 1 and 2: where Mochi is ----------

/** How each place reads, in a sentence: "Mochi is in front of the box." */
export const PLACES = {
  in: 'in',
  on: 'on',
  under: 'under',
  behind: 'behind',
  front: 'in front of',
  next: 'next to',
  between: 'between',
  above: 'above'
} as const;
export type Place = keyof typeof PLACES;

/** Two places that could both be true of one picture: no thing has both. */
export const CLASH: readonly (readonly [Place, Place])[] = [['next', 'between']];

/** The things Mochi hides at, and the places each is drawn with (HideAndSeek/Scene). */
export const THINGS = {
  box: { the: 'the box', places: ['in', 'behind', 'front', 'next', 'above'] },
  basket: { the: 'the basket', places: ['in', 'behind', 'front', 'next', 'above'] },
  bathtub: { the: 'the bathtub', places: ['in', 'behind', 'front', 'next', 'above'] },
  cup: { the: 'the cup', places: ['in', 'behind', 'front', 'next', 'above'] },
  wagon: { the: 'the wagon', places: ['in', 'behind', 'front', 'next', 'above'] },
  tent: { the: 'the tent', places: ['in', 'behind', 'front', 'next', 'above'] },
  table: { the: 'the table', places: ['on', 'under', 'next', 'above'] },
  chair: { the: 'the chair', places: ['on', 'under', 'behind', 'next'] },
  bed: { the: 'the bed', places: ['on', 'under', 'next', 'above'] },
  sofa: { the: 'the sofa', places: ['on', 'behind', 'front', 'next', 'above'] },
  drum: { the: 'the drum', places: ['on', 'behind', 'front', 'next', 'above'] },
  rug: { the: 'the rug', places: ['on', 'under', 'next', 'above'] },
  bench: { the: 'the bench', places: ['on', 'under', 'behind', 'next'] },
  stump: { the: 'the stump', places: ['on', 'behind', 'front', 'next', 'above'] },
  bush: { the: 'the bush', places: ['behind', 'front', 'next', 'above'] },
  umbrella: { the: 'the umbrella', places: ['under', 'next', 'above'] },
  plants: { the: 'the plants', places: ['between', 'behind', 'front', 'above'] },
  pillows: { the: 'the pillows', places: ['between', 'behind', 'front', 'above'] },
  trees: { the: 'the trees', places: ['between', 'front', 'above'] },
  boxes: { the: 'the boxes', places: ['between', 'behind', 'front', 'above'] },
  drums: { the: 'the drums', places: ['between', 'behind', 'front', 'above'] }
} as const satisfies Record<string, { the: string; places: readonly Place[] }>;
export type Thing = keyof typeof THINGS;

export interface Spot {
  thing: Thing;
  place: Place;
}

/** Every picture there is: a thing with a place. */
export const SPOTS: readonly Spot[] = (Object.keys(THINGS) as Thing[]).flatMap(thing => THINGS[thing].places.map(place => ({ thing, place })));

/** Where Mochi is, as it's read: "in front of the box". */
/** The thing the start page and how to play show Mochi at. No question asks about it, so neither gives one away. */
export const DEMO_THING = 'chair' satisfies Thing;
/** The pictures questions ask about. */
export const ASKED_SPOTS: readonly Spot[] = SPOTS.filter(s => s.thing !== DEMO_THING);

export const whereOf = ({ thing, place }: Spot) => `${PLACES[place]} ${THINGS[thing].the}`;
/** Its whole sentence: "Mochi is in front of the box." */
export const sentenceOf = (spot: Spot) => `Mochi is ${whereOf(spot)}.`;

// ---------- levels 3 and 4: the preposition, and its object ----------

/** What a phrase tells about its sentence. */
export type Tells = 'where' | 'when' | 'who' | 'what' | 'how';

export interface TaggedWord {
  /** as written, without its punctuation */
  word: string;
  tag: WordTag;
  /** the punctuation after it, if any */
  after: string;
}

export interface PhraseSentence {
  /** the sentence as shown and read */
  text: string;
  words: TaggedWord[];
  /** where its preposition is in `words`, and its object; the phrase is all from one to the other */
  prep: number;
  object: number;
  tells: Tells;
}

const TOKEN = /^(\[?)([A-Za-z]+)\/([a-z]+)(\]?)([.,!]?)$/;

/** A sentence, every word tagged and its phrase in brackets. */
export function q(tagged: string, tells: Tells): PhraseSentence {
  let prep = -1;
  let object = -1;
  const words = tagged.split(' ').map((token, i) => {
    const m = TOKEN.exec(token);
    if (!m || !(m[3] in TAG_KINDS)) throw new Error(`Hide & Seek: can't read "${token}" in "${tagged}"`);
    if (m[1]) prep = i;
    if (m[4]) object = i;
    return { word: m[2], tag: m[3] as WordTag, after: m[5] };
  });
  if (prep < 0 || object <= prep) throw new Error(`Hide & Seek: no phrase in "${tagged}"`);
  return { text: words.map(w => w.word + w.after).join(' '), words, prep, object, tells };
}

/** Levels 3 and 4 for 1st and 2nd grade: short everyday words. */
export const GRADE2_SENTENCES: readonly PhraseSentence[] = [
  q('The/art cat/n sleeps/v [under/prep the/art bed/n].', 'where'),
  q('My/pos dog/n hides/v [behind/prep the/art door/n].', 'where'),
  q('We/pro play/v ball/n [in/prep the/art park/n].', 'where'),
  q('The/art bird/n sits/v [on/prep a/art branch/n].', 'where'),
  q('A/art frog/n jumps/v [into/prep the/art pond/n].', 'where'),
  q('The/art kids/n run/v [across/prep the/art grass/n].', 'where'),
  q('Dad/n parks/v the/art car/n [by/prep the/art house/n].', 'where'),
  q('The/art moon/n shines/v [above/prep the/art trees/n].', 'where'),
  q('She/pro puts/v milk/n [in/prep her/pos cup/n].', 'where'),
  q('The/art bus/n stops/v [near/prep my/pos school/n].', 'where'),
  q('Two/num ducks/n swim/v [around/prep the/art lake/n].', 'where'),
  q('He/pro sits/v [between/prep his/pos two/num sisters/n].', 'where'),
  q('The/art ant/n walks/v [along/prep the/art wall/n].', 'where'),
  q('We/pro slide/v [down/prep the/art big/adj hill/n].', 'where'),
  q('The/art plane/n flies/v [over/prep the/art clouds/n].', 'where'),
  q('I/pro keep/v my/pos coat/n [inside/prep the/art closet/n].', 'where'),
  q('The/art train/n goes/v [through/prep a/art tunnel/n].', 'where'),
  q('A/art spider/n climbs/v [up/prep the/art wall/n].', 'where'),
  q('Mom/n drives/v us/pro [to/prep the/art store/n].', 'where'),
  q('The/art boy/n waits/v [at/prep the/art gate/n].', 'where'),
  q('The/art fish/n hides/v [behind/prep a/art rock/n].', 'where'),
  q('I/pro found/v a/art shell/n [on/prep the/art beach/n].', 'where'),
  q('The/art girl/n skips/v [down/prep the/art street/n].', 'where'),
  q('Grandpa/n naps/v [in/prep his/pos soft/adj chair/n].', 'where'),
  q('The/art puppy/n ran/v [to/prep the/art red/adj ball/n].', 'where'),
  q('We/pro stand/v [under/prep one/num big/adj umbrella/n].', 'where'),
  q('The/art bear/n walks/v [into/prep its/pos dark/adj cave/n].', 'where'),
  q('They/pro grow/v beans/n [in/prep the/art garden/n].', 'where'),
  q('A/art kite/n floats/v [above/prep the/art beach/n].', 'where'),
  q('[Under/prep the/art leaf/n], a/art bug/n sleeps/v.', 'where'),
  q('Cold/adj wind/n blows/v [from/prep the/art sea/n].', 'where'),
  q('My/pos brother/n rides/v [around/prep the/art park/n].', 'where'),
  q('We/pro eat/v eggs/n [in/prep the/art morning/n].', 'when'),
  q('[After/prep lunch/n], we/pro play/v tag/n.', 'when'),
  q('I/pro brush/v my/pos teeth/n [at/prep night/n].', 'when'),
  q('We/pro wash/v our/pos hands/n [before/prep dinner/n].', 'when'),
  q('The/art class/n sings/v [after/prep lunch/n].', 'when'),
  q('[At/prep night/n], the/art owl/n hunts/v.', 'when'),
  q('[On/prep Monday/n], we/pro paint/v pictures/n.', 'when'),
  q('Snow/n falls/v softly/adv [in/prep the/art winter/n].', 'when'),
  q('We/pro swim/v [during/prep the/art summer/n].', 'when'),
  q('She/pro naps/v [after/prep a/art long/adj trip/n].', 'when'),
  q('[Before/prep bed/n], Dad/n sings/v softly/adv.', 'when'),
  q('I/pro feed/v the/art fish/n [before/prep school/n].', 'when'),
  q('My/pos friend/n visits/v [on/prep Friday/n].', 'when'),
  q('[In/prep the/art fall/n], leaves/n turn/v red/adj.', 'when'),
  q('I/pro made/v a/art card/n [for/prep my/pos mom/n].', 'who'),
  q('Grandma/n bakes/v bread/n [for/prep us/pro].', 'who'),
  q('I/pro play/v games/n [with/prep my/pos friends/n].', 'who'),
  q('She/pro shares/v her/pos snack/n [with/prep me/pro].', 'who'),
  q('He/pro gives/v a/art flower/n [to/prep his/pos teacher/n].', 'who'),
  q('The/art dog/n brings/v a/art stick/n [to/prep me/pro].', 'who'),
  q('I/pro got/v a/art letter/n [from/prep my/pos uncle/n].', 'who'),
  q('We/pro sing/v a/art song/n [about/prep the/art rain/n].', 'what'),
  q('The/art story/n tells/v [about/prep a/art lost/adj puppy/n].', 'what'),
  q('The/art baby/n claps/v [with/prep her/pos dad/n].', 'who'),
  q('I/pro draw/v [with/prep a/art blue/adj crayon/n].', 'what'),
  q('We/pro eat/v soup/n [with/prep big/adj spoons/n].', 'what'),
  q('He/pro holds/v the/art door/n [for/prep them/pro].', 'who'),
  q('The/art team/n cheers/v loudly/adv [for/prep Sam/n].', 'who'),
  q('The/art kitten/n hides/v [inside/prep my/pos big/adj boot/n].', 'where'),
  q('A/art duck/n sits/v [on/prep its/pos warm/adj nest/n].', 'where'),
  q('The/art boat/n floats/v [under/prep the/art old/adj bridge/n].', 'where'),
  q('We/pro walk/v [through/prep the/art tall/adj grass/n].', 'where'),
  q('The/art squirrel/n runs/v [up/prep the/art tall/adj tree/n].', 'where'),
  q('My/pos ball/n rolled/v [under/prep the/art couch/n].', 'where'),
  q('The/art bee/n lands/v [on/prep a/art pink/adj flower/n].', 'where'),
  q('He/pro hangs/v his/pos hat/n [by/prep the/art door/n].', 'where'),
  q('The/art baby/n crawls/v [to/prep the/art soft/adj blanket/n].', 'where'),
  q('The/art mouse/n ran/v [into/prep a/art tiny/adj hole/n].', 'where'),
  q('Our/pos teacher/n stands/v [near/prep the/art board/n].', 'where'),
  q('The/art goat/n jumps/v [over/prep the/art low/adj fence/n].', 'where'),
  q('The/art cows/n stand/v [behind/prep the/art red/adj barn/n].', 'where'),
  q('I/pro put/v my/pos socks/n [in/prep the/art drawer/n].', 'where'),
  q('A/art rainbow/n stretches/v [across/prep the/art sky/n].', 'where'),
  q('The/art pig/n rolls/v [in/prep the/art mud/n].', 'where'),
  q('We/pro plant/v a/art tree/n [near/prep the/art pond/n].', 'where'),
  q('The/art clock/n hangs/v [above/prep the/art window/n].', 'where'),
  q('The/art penguin/n slides/v [down/prep the/art icy/adj hill/n].', 'where'),
  q('A/art bug/n crawls/v [along/prep the/art branch/n].', 'where'),
  q('The/art waves/n crash/v [on/prep the/art sand/n].', 'where'),
  q('They/pro skip/v [around/prep the/art tall/adj tree/n].', 'where'),
  q('Grandma/n found/v her/pos glasses/n [on/prep the/art shelf/n].', 'where'),
  q('The/art snail/n hides/v [inside/prep its/pos shell/n].', 'where'),
  q('The/art bus/n goes/v [past/prep our/pos house/n].', 'where'),
  q('The/art dog/n sits/v [beside/prep its/pos bowl/n].', 'where'),
  q('My/pos pencil/n rolled/v [between/prep the/art books/n].', 'where'),
  q('The/art children/n wait/v [outside/prep the/art school/n].', 'where'),
  q('[In/prep the/art pond/n], two/num ducks/n splash/v.', 'where'),
  q('[On/prep the/art farm/n], a/art rooster/n crows/v.', 'where'),
  q('[Under/prep the/art table/n], the/art dog/n naps/v.', 'where'),
  q('The/art fox/n runs/v [into/prep the/art woods/n].', 'where'),
  q('The/art plane/n lands/v [at/prep the/art airport/n].', 'where'),
  q('The/art snowman/n stands/v [by/prep the/art gate/n].', 'where'),
  q('Rain/n falls/v [on/prep our/pos roof/n].', 'where'),
  q('The/art cat/n jumps/v [from/prep the/art tall/adj shelf/n].', 'where'),
  q('We/pro climb/v [up/prep the/art ladder/n].', 'where'),
  q('The/art bunny/n hops/v [across/prep the/art yard/n].', 'where'),
  q('We/pro eat/v popcorn/n [during/prep the/art movie/n].', 'when'),
  q('I/pro make/v my/pos bed/n [in/prep the/art morning/n].', 'when'),
  q('My/pos dog/n barks/v [at/prep night/n].', 'when'),
  q('We/pro visit/v Grandma/n [on/prep Sunday/n].', 'when'),
  q('[After/prep dinner/n], I/pro wash/v the/art plates/n.', 'when'),
  q('[Before/prep school/n], I/pro pack/v my/pos lunch/n.', 'when'),
  q('The/art bell/n rings/v [at/prep noon/n].', 'when'),
  q('We/pro rest/v [after/prep the/art game/n].', 'when'),
  q('She/pro reads/v a/art book/n [before/prep bed/n].', 'when'),
  q('Flowers/n bloom/v [in/prep the/art spring/n].', 'when'),
  q('The/art bear/n sleeps/v [until/prep spring/n].', 'when'),
  q('[On/prep Friday/n], we/pro eat/v pizza/n.', 'when'),
  q('I/pro wear/v boots/n [during/prep a/art storm/n].', 'when'),
  q('I/pro save/v a/art cookie/n [for/prep my/pos sister/n].', 'who'),
  q('Mom/n gives/v milk/n [to/prep the/art baby/n].', 'who'),
  q('I/pro ride/v bikes/n [with/prep my/pos brother/n].', 'who'),
  q('We/pro got/v a/art gift/n [from/prep our/pos aunt/n].', 'who'),
  q('He/pro told/v a/art joke/n [about/prep cows/n].', 'what'),
  q('She/pro eats/v rice/n [with/prep a/art fork/n].', 'what'),
  q('I/pro paint/v [with/prep my/pos fingers/n].', 'what'),
  q('He/pro walks/v [without/prep his/pos shoes/n].', 'what'),
  q('Dad/n cooks/v soup/n [for/prep our/pos neighbors/n].', 'who')
];

/** Levels 3 and 4 for 3rd & 4th grade: richer words, and many more prepositions. */
export const GRADE34_SENTENCES: readonly PhraseSentence[] = [
  q('The/art old/adj owl/n sleeps/v quietly/adv [inside/prep a/art hollow/adj tree/n].', 'where'),
  q('A/art small/adj gray/adj squirrel/n races/v [along/prep the/art wooden/adj fence/n].', 'where'),
  q('The/art tired/adj hikers/n walked/v slowly/adv [through/prep the/art quiet/adj forest/n].', 'where'),
  q('Our/pos whole/adj class/n sat/v together/adv [around/prep the/art warm/adj campfire/n].', 'where'),
  q('The/art green/adj turtle/n crawled/v slowly/adv [toward/prep the/art blue/adj water/n].', 'where'),
  q('My/pos older/adj cousin/n fixes/v planes/n [near/prep a/art busy/adj airport/n].', 'where'),
  q('The/art painter/n leaned/v a/art ladder/n [against/prep the/art tall/adj wall/n].', 'where'),
  q('We/pro found/v a/art dusty/adj old/adj map/n [beneath/prep the/art rug/n].', 'where'),
  q('The/art wooden/adj ship/n sailed/v bravely/adv [across/prep the/art wide/adj ocean/n].', 'where'),
  q('Two/num young/adj foxes/n hid/v quietly/adv [behind/prep the/art empty/adj barn/n].', 'where'),
  q('A/art bright/adj gold/adj lamp/n hangs/v [above/prep the/art round/adj table/n].', 'where'),
  q('The/art playful/adj cat/n leaped/v [onto/prep the/art sunny/adj windowsill/n].', 'where'),
  q('The/art runners/n jogged/v happily/adv [past/prep the/art old/adj library/n].', 'where'),
  q('We/pro dried/v our/pos wet/adj feet/n [beside/prep the/art deep/adj pool/n].', 'where'),
  q('The/art narrow/adj road/n bends/v sharply/adv [beyond/prep the/art last/adj house/n].', 'where'),
  q('Silver/adj fish/n swim/v slowly/adv [below/prep the/art thick/adj ice/n].', 'where'),
  q('The/art tiny/adj crab/n hid/v quickly/adv [under/prep a/art pink/adj shell/n].', 'where'),
  q('The/art excited/adj children/n waited/v [outside/prep the/art new/adj museum/n].', 'where'),
  q('She/pro proudly/adv found/v her/pos name/n [among/prep the/art winners/n].', 'where'),
  q('A/art brave/adj white/adj goat/n climbed/v [up/prep the/art steep/adj mountain/n].', 'where'),
  q('Cold/adj water/n rushed/v loudly/adv [down/prep the/art narrow/adj stream/n].', 'where'),
  q('The/art pilot/n flew/v a/art small/adj plane/n [over/prep the/art snowy/adj mountains/n].', 'where'),
  q('He/pro dropped/v a/art shiny/adj silver/adj coin/n [into/prep the/art deep/adj pond/n].', 'where'),
  q('I/pro left/v my/pos blue/adj lunchbox/n [on/prep the/art yellow/adj bus/n].', 'where'),
  q('We/pro met/v our/pos new/adj friends/n [at/prep the/art big/adj playground/n].', 'where'),
  q('The/art quiet/adj library/n stands/v proudly/adv [between/prep two/num tall/adj buildings/n].', 'where'),
  q('The/art friendly/adj dog/n followed/v me/pro [to/prep the/art busy/adj corner/n].', 'where'),
  q('A/art warm/adj breeze/n blew/v softly/adv [from/prep the/art blue/adj sea/n].', 'where'),
  q('The/art gardener/n planted/v six/num red/adj roses/n [by/prep the/art gate/n].', 'where'),
  q('Three/num small/adj penguins/n stand/v together/adv [in/prep the/art cold/adj snow/n].', 'where'),
  q('The/art baker/n put/v fresh/adj bread/n [inside/prep the/art hot/adj oven/n].', 'where'),
  q('The/art long/adj train/n rolled/v slowly/adv [past/prep the/art sleepy/adj town/n].', 'where'),
  q('Busy/adj bees/n buzzed/v loudly/adv [around/prep the/art purple/adj flowers/n].', 'where'),
  q('The/art frightened/adj rabbit/n squeezed/v [under/prep the/art rusty/adj gate/n].', 'where'),
  q('My/pos uncle/n hung/v funny/adj pictures/n [along/prep the/art narrow/adj hallway/n].', 'where'),
  q('The/art speckled/adj lizard/n sits/v quietly/adv [on/prep a/art warm/adj rock/n].', 'where'),
  q('The/art brave/adj firefighter/n climbed/v quickly/adv [onto/prep the/art roof/n].', 'where'),
  q('Ten/num wild/adj geese/n flew/v [toward/prep the/art distant/adj hills/n].', 'where'),
  q('The/art hungry/adj mole/n digs/v long/adj tunnels/n [beneath/prep our/pos garden/n].', 'where'),
  q('A/art little/adj red/adj boat/n drifted/v gently/adv [near/prep the/art shore/n].', 'where'),
  q('The/art new/adj students/n walked/v quietly/adv [through/prep the/art empty/adj hall/n].', 'where'),
  q('He/pro carefully/adv leaned/v his/pos new/adj bike/n [against/prep the/art tree/n].', 'where'),
  q('I/pro spotted/v a/art beautiful/adj rainbow/n [above/prep the/art green/adj hills/n].', 'where'),
  q('The/art gray/adj submarine/n moved/v silently/adv [below/prep the/art tall/adj waves/n].', 'where'),
  q('The/art twins/n sat/v quietly/adv [beside/prep their/pos kind/adj grandmother/n].', 'where'),
  q('Five/num young/adj deer/n ran/v quickly/adv [across/prep the/art empty/adj road/n].', 'where'),
  q('One/num small/adj star/n glowed/v brightly/adv [among/prep the/art dark/adj clouds/n].', 'where'),
  q('The/art sandy/adj path/n continues/v [beyond/prep the/art old/adj bridge/n].', 'where'),
  q('The/art loyal/adj puppy/n waited/v patiently/adv [outside/prep the/art tiny/adj shop/n].', 'where'),
  q('The/art cook/n poured/v hot/adj soup/n [into/prep six/num blue/adj bowls/n].', 'where'),
  q('[Behind/prep the/art heavy/adj curtain/n], the/art nervous/adj actors/n waited/v.', 'where'),
  q('[Under/prep the/art old/adj bridge/n], we/pro heard/v a/art strange/adj echo/n.', 'where'),
  q('[Near/prep the/art muddy/adj river/n], we/pro found/v fresh/adj tracks/n.', 'where'),
  q('[Across/prep the/art busy/adj street/n], a/art large/adj dog/n barked/v loudly/adv.', 'where'),
  q('My/pos best/adj friends/n play/v soccer/n together/adv [after/prep school/n].', 'when'),
  q('The/art little/adj bakery/n opens/v its/pos doors/n [before/prep sunrise/n].', 'when'),
  q('My/pos whole/adj family/n camps/v together/adv [during/prep the/art long/adj summer/n].', 'when'),
  q('Our/pos guests/n told/v funny/adj jokes/n [until/prep midnight/n].', 'when'),
  q('[During/prep the/art loud/adj storm/n], the/art bright/adj lights/n flickered/v.', 'when'),
  q('[After/prep the/art long/adj movie/n], we/pro shared/v warm/adj popcorn/n.', 'when'),
  q('[Before/prep the/art big/adj race/n], the/art runners/n stretched/v carefully/adv.', 'when'),
  q('[In/prep the/art evening/n], Grandpa/n tells/v us/pro funny/adj stories/n.', 'when'),
  q('[On/prep Saturday/n], my/pos noisy/adj cousins/n visited/v our/pos house/n.', 'when'),
  q('[At/prep noon/n], the/art old/adj bells/n rang/v loudly/adv.', 'when'),
  q('Hungry/adj bats/n hunt/v tiny/adj insects/n [at/prep night/n].', 'when'),
  q('The/art deep/adj white/adj snow/n melted/v quickly/adv [by/prep lunchtime/n].', 'when'),
  q('My/pos little/adj sister/n practices/v the/art piano/n [before/prep dinner/n].', 'when'),
  q('The/art green/adj leaves/n change/v their/pos color/n [in/prep fall/n].', 'when'),
  q('Two/num brown/adj owls/n hooted/v softly/adv [until/prep dawn/n].', 'when'),
  q('Our/pos class/n cleaned/v the/art sticky/adj tables/n [after/prep the/art party/n].', 'when'),
  q('The/art crowd/n cheered/v wildly/adv [during/prep the/art final/adj game/n].', 'when'),
  q('[Until/prep bedtime/n], the/art children/n built/v tall/adj towers/n together/adv.', 'when'),
  q('Our/pos team/n practices/v its/pos new/adj dance/n [on/prep rainy/adj days/n].', 'when'),
  q('We/pro planted/v ten/num tiny/adj seeds/n [in/prep early/adj spring/n].', 'when'),
  q('The/art old/adj library/n closes/v its/pos doors/n [during/prep the/art holidays/n].', 'when'),
  q('The/art happy/adj guests/n danced/v together/adv [until/prep the/art last/adj song/n].', 'when'),
  q('My/pos older/adj sister/n made/v warm/adj soup/n [for/prep the/art family/n].', 'who'),
  q('The/art teacher/n told/v a/art funny/adj story/n [about/prep dolphins/n].', 'what'),
  q('I/pro sent/v a/art colorful/adj postcard/n [to/prep my/pos grandmother/n].', 'who'),
  q('We/pro got/v a/art heavy/adj package/n [from/prep our/pos favorite/adj aunt/n].', 'who'),
  q('He/pro cleaned/v the/art muddy/adj fence/n [with/prep a/art wet/adj sponge/n].', 'what'),
  q('The/art scientist/n talked/v excitedly/adv [about/prep the/art distant/adj planets/n].', 'what'),
  q('She/pro walked/v slowly/adv [with/prep her/pos little/adj brother/n].', 'who'),
  q('The/art mayor/n gave/v three/num shiny/adj medals/n [to/prep them/pro].', 'who'),
  q('They/pro kindly/adv saved/v a/art good/adj seat/n [for/prep me/pro].', 'who'),
  q('I/pro drew/v a/art funny/adj purple/adj picture/n [for/prep him/pro].', 'who'),
  q('The/art silly/adj pirates/n sailed/v slowly/adv [without/prep a/art map/n].', 'what'),
  q('He/pro quickly/adv left/v the/art house/n [without/prep his/pos warm/adj jacket/n].', 'what'),
  q('The/art chef/n cooks/v tasty/adj soup/n [without/prep any/det salt/n].', 'what'),
  q('My/pos friend/n borrowed/v a/art sharp/adj pencil/n [from/prep me/pro].', 'who'),
  q('We/pro wrote/v three/num short/adj poems/n [about/prep the/art sea/n].', 'what'),
  q('The/art proud/adj coach/n cheered/v loudly/adv [for/prep us/pro].', 'who'),
  q('The/art kind/adj nurse/n spoke/v softly/adv [to/prep the/art nervous/adj patient/n].', 'who'),
  q('She/pro cut/v the/art colorful/adj paper/n [with/prep sharp/adj scissors/n].', 'what'),
  q('[With/prep a/art big/adj smile/n], she/pro opened/v the/art gift/n.', 'how'),
  q('The/art large/adj crowd/n sang/v the/art song/n [with/prep great/adj joy/n].', 'how'),
  q('The/art clever/adj monkey/n swings/v happily/adv [from/prep a/art long/adj vine/n].', 'where'),
  q('The/art young/adj swimmer/n jumped/v bravely/adv [into/prep the/art cool/adj lake/n].', 'where'),
  q('The/art tiny/adj marble/n rolled/v slowly/adv [between/prep my/pos fingers/n].', 'where'),
  q('Soft/adj snow/n drifted/v slowly/adv [against/prep the/art wooden/adj door/n].', 'where'),
  q('A/art black/adj spider/n hung/v silently/adv [over/prep the/art old/adj piano/n].', 'where'),
  q('The/art cheerful/adj parade/n marched/v [down/prep the/art main/adj street/n].', 'where'),
  q('The/art naughty/adj kitten/n climbed/v [up/prep the/art long/adj green/adj curtain/n].', 'where'),
  q('A/art lost/adj red/adj glove/n sat/v [beside/prep the/art muddy/adj path/n].', 'where'),
  q('The/art brown/adj bear/n fished/v patiently/adv [by/prep the/art waterfall/n].', 'where'),
  q('The/art crowded/adj bus/n stopped/v suddenly/adv [at/prep a/art tiny/adj village/n].', 'where'),
  q('The/art golden/adj treasure/n waited/v [inside/prep a/art locked/adj chest/n].', 'where'),
  q('The/art farmer/n stacked/v the/art dry/adj hay/n [in/prep the/art barn/n].', 'where'),
  q('The/art yellow/adj ball/n bounced/v [over/prep the/art high/adj net/n].', 'where'),
  q('The/art wide/adj river/n flows/v gently/adv [to/prep the/art sea/n].', 'where'),
  q('Six/num wild/adj horses/n galloped/v [around/prep the/art dusty/adj track/n].', 'where'),
  q('[Between/prep the/art wet/adj rocks/n], a/art tiny/adj crab/n waved/v.', 'where'),
  q('[Above/prep the/art wide/adj stage/n], colorful/adj lights/n glowed/v softly/adv.', 'where'),
  q('The/art old/adj map/n fell/v silently/adv [behind/prep the/art tall/adj shelf/n].', 'where'),
  q('The/art explorers/n camped/v together/adv [near/prep a/art frozen/adj lake/n].', 'where'),
  q('Loud/adj thunder/n rumbled/v [beyond/prep the/art distant/adj mountains/n].', 'where'),
  q('The/art magician/n pulled/v a/art white/adj rabbit/n [from/prep his/pos hat/n].', 'where'),
  q('The/art old/adj wagon/n rolled/v slowly/adv [along/prep the/art bumpy/adj trail/n].', 'where'),
  q('The/art diver/n swam/v quickly/adv [toward/prep a/art bright/adj light/n].', 'where'),
  q('[Inside/prep the/art dark/adj cave/n], the/art bats/n slept/v quietly/adv.', 'where')
];

// ---------- level 5: is it a preposition here? ----------

/** Why a word isn't a preposition: nothing comes after it, it belongs to the verb, or it's "to" before a verb. */
export type NotHere = 'alone' | 'verb' | 'to';

export interface HereSentence {
  text: string;
  /** its words with their punctuation, and which is the marked one */
  words: string[];
  marked: number;
  /** a preposition here: its phrase is all from `marked` to the end; left out when it isn't one */
  phrase?: string;
  /** why it isn't one */
  why?: NotHere;
}

/** A sentence with its phrase in brackets, or a word that isn't a preposition here in stars, and why. */
export function h(written: string, why?: NotHere): HereSentence {
  const parts = written.split(' ');
  const marked = parts.findIndex(w => w.startsWith(why ? '*' : '['));
  if (marked < 0) throw new Error(`Hide & Seek: nothing marked in "${written}"`);
  const words = parts.map(w => w.replace(/[[\]*]/g, ''));
  const phrase = why ? undefined : words.slice(marked).join(' ').replace(/\.$/, '');
  return { text: words.join(' '), words, marked, phrase, why };
}

/** Level 5, at every grade: the same words in both jobs. */
export const HERE_SENTENCES: readonly HereSentence[] = [
  h('The cat ran [up the stairs].'),
  h('The red balloon floated *up*.', 'alone'),
  h('We walked [up the hill].'),
  h('Please clean your room *up*.', 'verb'),
  h('The ball rolled [down the street].'),
  h('My little brother fell *down*.', 'alone'),
  h('Rain ran [down the window].'),
  h('Please put that heavy box *down*.', 'verb'),
  h('The fish swims [in the tank].'),
  h('Open the door and come *in*.', 'alone'),
  h('The soup is [in the blue pot].'),
  h('Please hand your homework *in*.', 'verb'),
  h('Your hat is [on the chair].'),
  h('Please turn the lamp *on*.', 'verb'),
  h('We sat [on the porch].'),
  h('She put her warm coat *on*.', 'verb'),
  h('The cup fell [off the table].'),
  h('Please turn the music *off*.', 'verb'),
  h('He jumped [off the rock].'),
  h('The big plane took *off*.', 'verb'),
  h('The horse jumped [over the fence].'),
  h('The long movie is *over*.', 'alone'),
  h('We ran [around the track].'),
  h('The curious puppy looked *around*.', 'alone'),
  h('The earth moves [around the sun].'),
  h('The driver turned the truck *around*.', 'verb'),
  h('We sat [by the fire].'),
  h('A big parade went *by*.', 'alone'),
  h('The keys are [inside the drawer].'),
  h('It is raining, so stay *inside*.', 'alone'),
  h('The mailbox is [outside the gate].'),
  h('The children love playing *outside*.', 'alone'),
  h('We walked [along the beach].'),
  h('Bring your little sister *along*.', 'verb'),
  h('A boat sailed [across the bay].'),
  h('The river was wide, but we swam *across*.', 'alone'),
  h('We drove [past the old farm].'),
  h('The fast train rushed *past*.', 'alone'),
  h('The sun went [behind a cloud].'),
  h('The slow turtle stayed *behind*.', 'alone'),
  h('The divers swam [below the waves].'),
  h('The pilot could see the city *below*.', 'alone'),
  h('A lamp hangs [above the desk].'),
  h('The stars twinkled *above*.', 'alone'),
  h('Light came [through the curtain].'),
  h('The gate is open, so walk *through*.', 'alone'),
  h('The ball rolled [under the couch].'),
  h('The swimmer held her nose and went *under*.', 'alone'),
  h('They work [near the harbor].'),
  h('A big storm is coming *near*.', 'alone'),
  h('Wash your hands [before lunch].'),
  h('I have seen this movie *before*.', 'alone'),
  h('We walked [to the museum].'),
  h('I want *to* swim.', 'to'),
  h('She gave a card [to her teacher].'),
  h('We like *to* paint.', 'to'),
  h('The bus goes [to the zoo].'),
  h('He forgot *to* lock the gate.', 'to'),
  h('The bird flew [to its nest].'),
  h('The baby is learning *to* walk.', 'to'),
  h('The monkey climbed [up the tall tree].'),
  h('The sun came *up*.', 'alone'),
  h('The spider crawled [up my sleeve].'),
  h('I woke my sister *up*.', 'verb'),
  h('We slid [down the snowy hill].'),
  h('The tired puppy lay *down*.', 'alone'),
  h('The squirrel ran [down the trunk].'),
  h('Please write your name *down*.', 'verb'),
  h('My shoes are [in the closet].'),
  h('The door was open, so we walked *in*.', 'alone'),
  h('The frog sat [in the tall grass].'),
  h('Please bring the groceries *in*.', 'verb'),
  h('The cat slept [on my pillow].'),
  h('Dad turned the radio *on*.', 'verb'),
  h('The picture hangs [on the wall].'),
  h('Put your new shoes *on*.', 'verb'),
  h('The leaf blew [off the branch].'),
  h('Take your wet boots *off*.', 'verb'),
  h('The duck jumped [off the log].'),
  h('Please switch the fan *off*.', 'verb'),
  h('The plane flew [over the city].'),
  h('The tall tower fell *over*.', 'alone'),
  h('The rabbit hopped [over the puddle].'),
  h('Now turn your paper *over*.', 'verb'),
  h('We sat [around the campfire].'),
  h('The children ran *around*.', 'alone'),
  h('Dad built a fence [around the garden].'),
  h('Please pass the snacks *around*.', 'verb'),
  h('The bus stopped [by the park].'),
  h('A yellow taxi drove *by*.', 'alone'),
  h('The puppy slept [inside its basket].'),
  h('The rain started, so we ran *inside*.', 'alone'),
  h('The bikes are [outside the garage].'),
  h('Please let the dog go *outside*.', 'alone'),
  h('Flowers grow [along the path].'),
  h('We hummed, and the baby sang *along*.', 'alone'),
  h('The deer ran [across the field].'),
  h('The bridge was open, so we drove *across*.', 'alone'),
  h('The dog ran [past the mailbox].'),
  h('I waved, but the bus drove *past*.', 'alone'),
  h('The cat hid [behind the curtain].'),
  h('Do not leave your backpack *behind*.', 'verb'),
  h('The fish swam [below the boat].'),
  h('The climber saw the tiny town *below*.', 'alone'),
  h('The kite flew [above the rooftops].'),
  h('I heard loud footsteps *above*.', 'alone'),
  h('The mouse ran [through the tiny hole].'),
  h('The window was open, so a bird flew *through*.', 'alone'),
  h('The keys fell [under the seat].'),
  h('The seal took a breath and went *under*.', 'alone'),
  h('The bakery is [near the library].'),
  h('The deer ran when we came *near*.', 'alone'),
  h('Stretch your legs [before the race].'),
  h('We have never played this game *before*.', 'alone'),
  h('We drove [to the beach].'),
  h('I love *to* dance.', 'to'),
  h('Dad sent a letter [to my aunt].'),
  h('She wants *to* bake a cake.', 'to'),
  h('The path goes [to the river].'),
  h('We need *to* find our tent.', 'to')
];

// ---------- level 6: a little story, and one of its prepositions ----------

export interface StoryPhrase {
  /** where its preposition and its object are in the story's words */
  prep: number;
  object: number;
  tells: Tells;
}

export interface LittleStory {
  text: string;
  /** each sentence's words; a word's place counts through the whole story */
  sentences: TaggedWord[][];
  phrases: StoryPhrase[];
}

/** One question about a story; each story has two. */
export interface StoryAsk {
  story: LittleStory;
  /** whole: "Which preposition tells where Mochi hid?" */
  ask: { text: string };
  /** the phrase that answers it, and the sentence that phrase is in */
  phrase: StoryPhrase;
  sentence: PhraseSentence;
}

const STORY_TOKEN = /^(\[?)([A-Za-z]+)\/([a-z]+)(?::([a-z]+))?(\]?)([.,]?)$/;

/** What a story is asked. Each is a whole line with a clip of its own: inventory.ts renders them all, and the audit checks them. */
const questionOf = (asked: string) => `Which preposition tells ${asked}?`;

/** A little story's questions: every word tagged, its phrases in brackets, then what each asks and its answer. */
export function story(tagged: string, ...asks: [asked: string, answer: string][]): StoryAsk[] {
  const phrases: StoryPhrase[] = [];
  const sentences: TaggedWord[][] = [[]];
  tagged.split(' ').forEach((token, i) => {
    const m = STORY_TOKEN.exec(token);
    if (!m || !(m[3] in TAG_KINDS)) throw new Error(`Hide & Seek: can't read "${token}" in "${tagged}"`);
    if (m[1]) phrases.push({ prep: i, object: -1, tells: m[4] as Tells });
    if (m[5]) phrases[phrases.length - 1].object = i;
    if (sentences[sentences.length - 1].at(-1)?.after === '.') sentences.push([]);
    sentences[sentences.length - 1].push({ word: m[2], tag: m[3] as WordTag, after: m[6] });
  });
  const textOf = (words: TaggedWord[]) => words.map(w => w.word + w.after).join(' ');
  const told: LittleStory = { text: textOf(sentences.flat()), sentences, phrases };
  return asks.map(([asked, answer]) => {
    const phrase = phrases.find(p => sentences.flat()[p.prep].word.toLowerCase() === answer);
    if (!phrase) throw new Error(`Hide & Seek: no "${answer}" in "${told.text}"`);
    let from = 0;
    const words = sentences.find(s => phrase.prep < from + s.length || ((from += s.length), false))!;
    const sentence = { text: textOf(words), words, prep: phrase.prep - from, object: phrase.object - from, tells: phrase.tells };
    return { story: told, ask: { text: questionOf(asked) }, phrase, sentence };
  });
}

/** Level 6, for 3rd & 4th (the teacher, GAME-27). */
export const STORY_ASKS: readonly StoryAsk[] = [
  ...story('Mochi/n ran/v [across/prep:where the/art yard/n]. Mochi/n hid/v [behind/prep:where the/art barn/n] [until/prep:when dinner/n]. [After/prep:when dinner/n], Mochi/n slept/v [beside/prep:where the/art warm/adj stove/n].', ['where Mochi hid', 'behind'], ['where Mochi slept', 'beside']),
  ...story('[Before/prep:when breakfast/n], Mochi/n climbed/v [up/prep:where the/art old/adj ladder/n]. A/art brown/adj hen/n sat/v [on/prep:where the/art hay/n]. Mochi/n jumped/v [into/prep:where the/art soft/adj straw/n].', ['where Mochi climbed', 'up'], ['when Mochi climbed', 'before']),
  ...story('Mia/n packed/v lunch/n [for/prep:who her/pos brother/n]. They/pro walked/v [along/prep:where the/art river/n]. [At/prep:when noon/n], they/pro ate/v [under/prep:where a/art tall/adj tree/n].', ['where they ate', 'under'], ['when they ate', 'at']),
  ...story('The/art farmer/n dropped/v a/art key/n [near/prep:where the/art gate/n]. It/pro slid/v [beneath/prep:where a/art flat/adj stone/n]. [After/prep:when the/art storm/n], Mochi/n found/v it/pro [with/prep:who Clover/n].', ['where the key slid', 'beneath'], ['when Mochi found it', 'after']),
  ...story('Snow/n fell/v [during/prep:when the/art night/n]. [By/prep:when noon/n], Flurry/n rolled/v [down/prep:where the/art hill/n]. Mochi/n slid/v [onto/prep:where the/art frozen/adj pond/n].', ['when the snow fell', 'during'], ['where Mochi slid', 'onto']),
  ...story('Sam/n built/v a/art fort/n [in/prep:where the/art den/n]. Mochi/n crawled/v [through/prep:where the/art door/n]. They/pro played/v [inside/prep:where the/art fort/n] [until/prep:when bedtime/n].', ['where they played', 'inside'], ['when they played', 'until']),
  ...story('[On/prep:when Saturday/n], we/pro drove/v [to/prep:where the/art beach/n]. Gulls/n flew/v [over/prep:where the/art waves/n]. Dad/n napped/v [between/prep:where two/num umbrellas/n].', ['where Dad napped', 'between'], ['where the gulls flew', 'over']),
  ...story('A/art frog/n sat/v [on/prep:where a/art wet/adj log/n]. It/pro jumped/v [into/prep:where the/art pond/n] [before/prep:when sunset/n]. The/art frog/n swam/v [toward/prep:where its/pos friends/n].', ['when the frog jumped', 'before'], ['where the frog swam', 'toward']),
  ...story('Grandma/n baked/v a/art pie/n [for/prep:who Grandpa/n]. She/pro set/v it/pro [by/prep:where the/art window/n]. [During/prep:when lunch/n], a/art crow/n flew/v [toward/prep:where the/art pie/n].', ['where Grandma set the pie', 'by'], ['when the crow flew', 'during']),
  ...story('A/art letter/n came/v [from/prep:who Grandpa/n]. Mia/n opened/v it/pro [at/prep:where the/art table/n]. [After/prep:when school/n], she/pro put/v it/pro [inside/prep:where her/pos desk/n].', ['where Mia opened the letter', 'at'], ['where Mia put the letter', 'inside']),
  ...story('The/art cows/n stood/v [beneath/prep:where a/art big/adj oak/n]. Rain/n fell/v [on/prep:where the/art field/n]. [Until/prep:when noon/n], the/art farmer/n worked/v [inside/prep:where the/art barn/n].', ['where the cows stood', 'beneath'], ['when the farmer worked', 'until']),
  ...story('Mochi/n leaped/v [over/prep:where a/art puddle/n]. A/art duck/n swam/v [around/prep:where the/art pond/n]. [At/prep:when sunset/n], the/art duck/n rested/v [among/prep:where the/art reeds/n].', ['where the duck swam', 'around'], ['where the duck rested', 'among']),
  ...story('[On/prep:when Friday/n], the/art bus/n stopped/v [outside/prep:where the/art museum/n]. Our/pos teacher/n walked/v [through/prep:where the/art tall/adj doors/n]. The/art class/n sketched/v a/art whale/n [before/prep:when lunch/n].', ['where the bus stopped', 'outside'], ['when the class sketched a whale', 'before']),
  ...story('A/art squirrel/n raced/v [up/prep:where the/art trunk/n]. It/pro hid/v an/art acorn/n [in/prep:where a/art tiny/adj hole/n]. [During/prep:when the/art winter/n], the/art squirrel/n slept/v [near/prep:where its/pos acorns/n].', ['where the squirrel raced', 'up'], ['where the squirrel slept', 'near']),
  ...story('Sam/n leaned/v his/pos bike/n [against/prep:where the/art wall/n]. He/pro ran/v [down/prep:where the/art steps/n]. [By/prep:when noon/n], he/pro reached/v the/art creek/n [with/prep:who Mia/n].', ['where Sam leaned his bike', 'against'], ['who came along', 'with']),
  ...story('The/art moon/n rose/v [above/prep:where the/art hills/n]. An/art owl/n flew/v [from/prep:where its/pos nest/n]. It/pro hunted/v [across/prep:where the/art field/n] [until/prep:when sunrise/n].', ['where the owl hunted', 'across'], ['where the owl flew', 'from']),
  ...story('Mom/n hung/v a/art lantern/n [above/prep:where the/art porch/n]. Moths/n danced/v [around/prep:where the/art light/n]. [After/prep:when bedtime/n], Mochi/n watched/v [from/prep:where the/art window/n].', ['where the moths danced', 'around'], ['where Mom hung the lantern', 'above']),
  ...story('Juniper/n dropped/v a/art mitten/n [on/prep:where the/art trail/n]. Mochi/n looked/v [under/prep:where each/det bush/n]. [Before/prep:when supper/n], Mochi/n gave/v the/art mitten/n [to/prep:who Juniper/n].', ['where Mochi looked', 'under'], ['who got the mitten', 'to']),
  ...story('The/art train/n rolled/v [into/prep:where the/art station/n]. [At/prep:when noon/n], a/art conductor/n stepped/v [onto/prep:where the/art platform/n]. Mia/n waved/v [from/prep:where the/art window/n].', ['where the train rolled', 'into'], ['where Mia waved', 'from']),
  ...story('A/art spider/n spun/v a/art web/n [between/prep:where the/art posts/n]. Dew/n landed/v [on/prep:where the/art web/n] [before/prep:when dawn/n]. A/art fly/n buzzed/v [past/prep:where the/art porch/n].', ['where the spider spun a web', 'between'], ['where the fly buzzed', 'past']),
  ...story('[In/prep:when the/art morning/n], Dad/n planted/v seeds/n [along/prep:where the/art fence/n]. He/pro poured/v water/n [over/prep:where the/art soil/n]. Mochi/n dug/v [near/prep:where the/art seeds/n].', ['where Dad planted seeds', 'along'], ['when Dad planted seeds', 'in']),
  ...story('The/art kids/n paddled/v [toward/prep:where the/art island/n]. A/art turtle/n rested/v [on/prep:where a/art rock/n]. [During/prep:when the/art trip/n], a/art heron/n flew/v [above/prep:where the/art canoe/n].', ['where the kids paddled', 'toward'], ['where the heron flew', 'above']),
  ...story('Mochi/n found/v a/art box/n [in/prep:where the/art attic/n]. A/art mouse/n peeked/v [from/prep:where the/art box/n]. It/pro ran/v [beneath/prep:where the/art stairs/n] [at/prep:when midnight/n].', ['where Mochi found a box', 'in'], ['when the mouse ran', 'at']),
  ...story('Mia/n practiced/v the/art piano/n [until/prep:when supper/n]. Mochi/n sat/v [beside/prep:where Mia/n]. [After/prep:when the/art song/n], Mochi/n hopped/v [onto/prep:where the/art keys/n].', ['when Mia practiced the piano', 'until'], ['where Mochi hopped', 'onto']),
  ...story('The/art puppy/n chased/v a/art ball/n [down/prep:where the/art hall/n]. The/art ball/n rolled/v [behind/prep:where the/art couch/n]. [By/prep:when bedtime/n], the/art puppy/n slept/v [against/prep:where the/art pillow/n].', ['where the ball rolled', 'behind'], ['where the puppy slept', 'against']),
  ...story('A/art ship/n sailed/v [beyond/prep:where the/art harbor/n]. Clouds/n came/v [from/prep:where the/art north/n]. [Before/prep:when the/art storm/n], the/art crew/n hurried/v [below/prep:where the/art deck/n].', ['where the ship sailed', 'beyond'], ['where the crew hurried', 'below']),
  ...story('The/art hikers/n camped/v [near/prep:where a/art waterfall/n]. They/pro cooked/v beans/n [over/prep:where the/art fire/n]. [During/prep:when the/art night/n], a/art bear/n walked/v [past/prep:where the/art tents/n].', ['where the hikers camped', 'near'], ['where the bear walked', 'past']),
  ...story('Mochi/n followed/v a/art butterfly/n [through/prep:where the/art garden/n]. It/pro landed/v [among/prep:where the/art daisies/n]. [By/prep:when sunset/n], Mochi/n slept/v [under/prep:where the/art roses/n].', ['where the butterfly landed', 'among'], ['when Mochi slept', 'by']),
  ...story('The/art baker/n worked/v [in/prep:where the/art kitchen/n] [before/prep:when sunrise/n]. He/pro made/v muffins/n [for/prep:who the/art children/n]. They/pro ran/v [to/prep:where the/art bakery/n].', ['when the baker worked', 'before'], ['who got the muffins', 'for']),
  ...story('Sam/n flew/v a/art kite/n [over/prep:where the/art beach/n]. It/pro crashed/v [into/prep:where a/art tree/n]. Dad/n climbed/v [up/prep:where the/art ladder/n] [after/prep:when lunch/n].', ['where the kite crashed', 'into'], ['when Dad climbed the ladder', 'after']),
  ...story('Waffles/n swam/v [across/prep:where the/art lake/n]. Mochi/n waited/v [on/prep:where the/art dock/n] [until/prep:when noon/n]. They/pro shared/v a/art snack/n [beside/prep:where the/art boats/n].', ['where Waffles swam', 'across'], ['where they shared a snack', 'beside']),
  ...story('A/art rabbit/n dug/v a/art tunnel/n [under/prep:where the/art fence/n]. It/pro crept/v [between/prep:where the/art carrots/n]. [At/prep:when dawn/n], the/art farmer/n stood/v [outside/prep:where the/art garden/n].', ['where the rabbit crept', 'between'], ['where the farmer stood', 'outside']),
  ...story('The/art parade/n marched/v [down/prep:where the/art street/n]. [During/prep:when the/art parade/n], Mia/n stood/v [on/prep:where a/art bench/n]. A/art clown/n gave/v a/art balloon/n [to/prep:who Mia/n].', ['where the parade marched', 'down'], ['who got the balloon', 'to']),
  ...story('Clouds/n drifted/v [toward/prep:where the/art mountains/n]. Hail/n fell/v [in/prep:where the/art valley/n] [after/prep:when lunch/n]. The/art goats/n hurried/v [inside/prep:where the/art shed/n].', ['when the hail fell', 'after'], ['where the goats hurried', 'inside']),
  ...story('Grandpa/n told/v a/art story/n [about/prep:what a/art dragon/n]. The/art dragon/n lived/v [beyond/prep:where the/art sea/n]. [Until/prep:when midnight/n], the/art dragon/n danced/v [around/prep:where its/pos treasure/n].', ['where the dragon lived', 'beyond'], ['when the dragon danced', 'until']),
  ...story('Marigold/n rode/v a/art scooter/n [to/prep:where the/art library/n]. Marigold/n left/v it/pro [by/prep:where the/art door/n]. [Before/prep:when noon/n], Marigold/n met/v Clover/n [at/prep:where the/art fountain/n].', ['where Marigold left the scooter', 'by'], ['where Marigold met Clover', 'at']),
  ...story('The/art climbers/n camped/v [below/prep:where the/art cliff/n]. Ice/n hung/v [from/prep:where the/art rocks/n]. They/pro slept/v [in/prep:where their/pos tents/n] [until/prep:when sunrise/n].', ['where the climbers camped', 'below'], ['where the climbers slept', 'in']),
  ...story('Sprout/n made/v a/art picture/n [with/prep:what a/art sponge/n]. Glue/n dripped/v [onto/prep:where the/art floor/n]. [After/prep:when class/n], Sprout/n hung/v it/pro [on/prep:where the/art wall/n].', ['where the glue dripped', 'onto'], ['where Sprout hung the picture', 'on']),
  ...story('A/art seal/n slept/v [among/prep:where the/art rocks/n]. Waves/n splashed/v [against/prep:where the/art shore/n]. [In/prep:when the/art evening/n], the/art seal/n slid/v [into/prep:where the/art sea/n].', ['where the waves splashed', 'against'], ['when the seal slid', 'in']),
  ...story('Mia/n told/v a/art secret/n [to/prep:who Mochi/n]. They/pro tiptoed/v [past/prep:where the/art baby/n]. [On/prep:when Sunday/n], they/pro sat/v [near/prep:where the/art fireplace/n].', ['where they tiptoed', 'past'], ['when they sat', 'on']),
  ...story('A/art kitten/n crawled/v [under/prep:where the/art blanket/n]. [After/prep:when breakfast/n], it/pro hopped/v [onto/prep:where the/art bed/n]. Mia/n tickled/v its/pos paws/n [with/prep:what a/art feather/n].', ['where the kitten crawled', 'under'], ['when the kitten hopped', 'after']),
  ...story('The/art fox/n trotted/v [through/prep:where the/art snow/n]. It/pro sniffed/v [around/prep:where the/art old/adj barn/n]. [Before/prep:when dawn/n], the/art fox/n vanished/v [into/prep:where the/art woods/n].', ['where the fox trotted', 'through'], ['when the fox vanished', 'before']),
  ...story('Dad/n parked/v the/art van/n [beside/prep:where the/art lake/n]. We/pro ate/v sandwiches/n [on/prep:where the/art grass/n]. [Until/prep:when sunset/n], we/pro skipped/v stones/n [across/prep:where the/art water/n].', ['where Dad parked the van', 'beside'], ['where we skipped stones', 'across']),
  ...story('The/art monkey/n swung/v [from/prep:where a/art vine/n]. It/pro grabbed/v a/art banana/n [with/prep:what its/pos tail/n]. [During/prep:when the/art rain/n], the/art monkey/n napped/v [beneath/prep:where a/art leaf/n].', ['where the monkey napped', 'beneath'], ['when the monkey napped', 'during']),
  ...story('Our/pos class/n walked/v [to/prep:where the/art park/n]. We/pro found/v leaves/n [near/prep:where the/art fountain/n]. [After/prep:when recess/n], we/pro glued/v them/pro [onto/prep:where blue/adj paper/n].', ['where we found the leaves', 'near'], ['where we glued the leaves', 'onto']),
  ...story('A/art bee/n buzzed/v [above/prep:where the/art tulips/n]. It/pro landed/v [on/prep:where a/art red/adj petal/n]. [By/prep:when noon/n], the/art bee/n flew/v [toward/prep:where its/pos hive/n].', ['where the bee buzzed', 'above'], ['where the bee flew', 'toward']),
  ...story('The/art pirate/n sailed/v [around/prep:where the/art island/n]. He/pro buried/v gold/adj [beneath/prep:where a/art tall/adj tree/n]. [At/prep:when midnight/n], the/art pirate/n rowed/v [to/prep:where his/pos ship/n].', ['where the pirate buried gold', 'beneath'], ['when the pirate rowed', 'at']),
  ...story('Sam/n spilled/v juice/n [on/prep:where the/art rug/n]. He/pro wiped/v it/pro [with/prep:what a/art towel/n]. [Before/prep:when dinner/n], Sam/n hid/v the/art towel/n [behind/prep:where the/art door/n].', ['where Sam spilled the juice', 'on'], ['where Sam hid the towel', 'behind']),
  ...story('The/art zebra/n grazed/v [near/prep:where the/art river/n]. A/art lion/n crept/v [through/prep:where the/art tall/adj grass/n]. [At/prep:when noon/n], the/art zebra/n raced/v [over/prep:where the/art hill/n].', ['where the lion crept', 'through'], ['where the zebra raced', 'over']),
  ...story('Mia/n mailed/v a/art card/n [to/prep:who her/pos aunt/n]. She/pro walked/v [past/prep:where the/art bakery/n]. [On/prep:when Monday/n], her/pos aunt/n opened/v it/pro [in/prep:where the/art kitchen/n].', ['who got the card', 'to'], ['when her aunt opened the card', 'on']),
  ...story('The/art rocket/n zoomed/v [above/prep:where the/art clouds/n]. It/pro flew/v [past/prep:where the/art moon/n]. [After/prep:when a/art week/n], it/pro landed/v [in/prep:where the/art ocean/n].', ['where the rocket flew', 'past'], ['when the rocket landed', 'after']),
  ...story('A/art crab/n scuttled/v [along/prep:where the/art shore/n]. It/pro slipped/v [between/prep:where two/num rocks/n]. [During/prep:when the/art storm/n], the/art crab/n hid/v [under/prep:where the/art sand/n].', ['where the crab slipped', 'between'], ['where the crab hid', 'under']),
  ...story('Grandpa/n carved/v a/art whistle/n [for/prep:who Sam/n]. Sam/n played/v it/pro [outside/prep:where the/art cabin/n]. [By/prep:when evening/n], birds/n gathered/v [around/prep:where the/art cabin/n].', ['who got the whistle', 'for'], ['where the birds gathered', 'around']),
  ...story('The/art elephant/n splashed/v [in/prep:where the/art mud/n]. Her/pos baby/n waited/v [behind/prep:where a/art bush/n]. [At/prep:when sunset/n], they/pro marched/v [toward/prep:where the/art hills/n].', ['where the baby waited', 'behind'], ['when they marched', 'at']),
  ...story('Marigold/n hung/v a/art flag/n [from/prep:where the/art roof/n]. Wind/n blew/v [against/prep:where the/art flag/n]. [Before/prep:when lunch/n], the/art flag/n dropped/v [into/prep:where the/art garden/n].', ['where the wind blew', 'against'], ['where the flag dropped', 'into']),
  ...story('Waffles/n chewed/v a/art bone/n [under/prep:where the/art table/n]. A/art cat/n leaped/v [over/prep:where the/art chair/n]. [Until/prep:when bedtime/n], Waffles/n barked/v [from/prep:where the/art stairs/n].', ['where the cat leaped', 'over'], ['when Waffles barked', 'until']),
  ...story('The/art nurse/n walked/v [down/prep:where the/art hall/n]. She/pro carried/v soup/n [to/prep:who a/art sick/adj boy/n]. [During/prep:when the/art night/n], she/pro sat/v [beside/prep:where his/pos bed/n].', ['who got the soup', 'to'], ['where the nurse sat', 'beside']),
  ...story('A/art snail/n climbed/v [up/prep:where the/art wet/adj wall/n]. It/pro rested/v [below/prep:where a/art leaf/n]. [In/prep:when the/art morning/n], it/pro slid/v [across/prep:where the/art path/n].', ['where the snail rested', 'below'], ['where the snail slid', 'across']),
  ...story('We/pro picked/v apples/n [from/prep:where the/art lowest/adj branch/n]. Mom/n stirred/v them/pro [in/prep:where a/art big/adj pot/n]. [After/prep:when supper/n], we/pro ate/v pie/n [with/prep:who our/pos neighbors/n].', ['where Mom stirred the apples', 'in'], ['when we ate the pie', 'after']),
  ...story('The/art deer/n stepped/v [into/prep:where the/art stream/n]. It/pro drank/v [near/prep:where the/art bank/n]. [Until/prep:when nightfall/n], the/art deer/n stayed/v [among/prep:where the/art trees/n].', ['where the deer drank', 'near'], ['when the deer stayed', 'until']),
  ...story('Juniper/n painted/v a/art sign/n [with/prep:what a/art tiny/adj sponge/n]. She/pro nailed/v it/pro [to/prep:where the/art gate/n]. [On/prep:when Saturday/n], people/n rushed/v [through/prep:where the/art gate/n].', ['where Juniper nailed the sign', 'to'], ['where the people rushed', 'through']),
  ...story('The/art wolf/n howled/v [from/prep:where the/art cliff/n]. Its/pos pups/n slept/v [inside/prep:where the/art den/n]. [Before/prep:when sunrise/n], the/art wolf/n walked/v [along/prep:where the/art ridge/n].', ['where the pups slept', 'inside'], ['when the wolf walked', 'before']),
  ...story('A/art robot/n rolled/v [across/prep:where the/art classroom/n]. It/pro crashed/v [into/prep:where a/art desk/n]. [After/prep:when class/n], our/pos teacher/n fixed/v it/pro [with/prep:what a/art wrench/n].', ['where the robot rolled', 'across'], ['when our teacher fixed the robot', 'after']),
  ...story('The/art swan/n glided/v [over/prep:where the/art quiet/adj lake/n]. Its/pos babies/n paddled/v [behind/prep:where their/pos mother/n]. [At/prep:when dusk/n], they/pro rested/v [on/prep:where the/art bank/n].', ['where the swan glided', 'over'], ['where the babies paddled', 'behind']),
  ...story('Clover/n planted/v beans/n [beside/prep:where the/art shed/n]. Vines/n grew/v [up/prep:where the/art tall/adj poles/n]. [During/prep:when the/art summer/n], Clover/n picked/v beans/n [with/prep:who Mochi/n].', ['where the vines grew', 'up'], ['when Clover picked the beans', 'during']),
  ...story('The/art skater/n spun/v [around/prep:where the/art rink/n]. She/pro tripped/v [over/prep:where a/art stick/n]. [Before/prep:when the/art show/n], she/pro practiced/v [with/prep:who her/pos coach/n].', ['where the skater spun', 'around'], ['where the skater tripped', 'over']),
  ...story('A/art raccoon/n climbed/v [into/prep:where the/art bin/n]. It/pro tossed/v a/art jar/n [onto/prep:where the/art driveway/n]. [At/prep:when midnight/n], Dad/n shouted/v [from/prep:where the/art porch/n].', ['where the raccoon tossed a jar', 'onto'], ['when Dad shouted', 'at']),
  ...story('The/art coach/n stood/v [behind/prep:where the/art bench/n]. Mia/n kicked/v the/art ball/n [toward/prep:where the/art net/n]. [Until/prep:when the/art whistle/n], fans/n cheered/v [in/prep:where the/art bleachers/n].', ['where Mia kicked the ball', 'toward'], ['when the fans cheered', 'until']),
  ...story('A/art whale/n swam/v [below/prep:where the/art boat/n]. It/pro splashed/v water/n [against/prep:where the/art side/n]. [By/prep:when sunset/n], the/art boat/n returned/v [to/prep:where the/art dock/n].', ['where the whale swam', 'below'], ['when the boat returned', 'by']),
  ...story('Sam/n built/v a/art castle/n [near/prep:where the/art waves/n]. He/pro decorated/v it/pro [with/prep:what shells/n]. [After/prep:when lunch/n], water/n rushed/v [over/prep:where the/art castle/n].', ['where Sam built the castle', 'near'], ['where the water rushed', 'over']),
  ...story('The/art mouse/n ran/v [between/prep:where the/art chairs/n]. It/pro nibbled/v cheese/n [beneath/prep:where the/art table/n]. [During/prep:when breakfast/n], the/art cat/n watched/v [from/prep:where the/art shelf/n].', ['where the mouse nibbled cheese', 'beneath'], ['where the cat watched', 'from']),
  ...story('Grandma/n knitted/v a/art scarf/n [for/prep:who Flurry/n]. Flurry/n wore/v it/pro [on/prep:where the/art ice/n]. [In/prep:when the/art winter/n], Flurry/n skated/v [past/prep:where the/art igloo/n].', ['who got the scarf', 'for'], ['where Flurry skated', 'past']),
  ...story('The/art explorer/n crawled/v [inside/prep:where a/art cave/n]. Bats/n flew/v [above/prep:where her/pos hat/n]. [Before/prep:when noon/n], she/pro found/v a/art map/n [under/prep:where a/art rock/n].', ['where the bats flew', 'above'], ['where the explorer found a map', 'under']),
  ...story('Our/pos neighbors/n sailed/v [to/prep:where a/art quiet/adj island/n]. They/pro camped/v [among/prep:where the/art trees/n]. [Until/prep:when Sunday/n], they/pro cooked/v fish/n [over/prep:where a/art fire/n].', ['where our neighbors camped', 'among'], ['when our neighbors cooked fish', 'until']),
  ...story('A/art goose/n waddled/v [down/prep:where the/art driveway/n]. It/pro pecked/v corn/n [from/prep:where the/art bucket/n]. [At/prep:when dawn/n], the/art goose/n marched/v [around/prep:where the/art tractor/n].', ['where the goose waddled', 'down'], ['when the goose marched', 'at']),
  ...story('The/art dancer/n leaped/v [across/prep:where the/art stage/n]. Her/pos shoe/n flew/v [into/prep:where the/art crowd/n]. [After/prep:when lunch/n], a/art boy/n returned/v it/pro [to/prep:who the/art dancer/n].', ['where the shoe flew', 'into'], ['who got the shoe', 'to']),
  ...story('Mochi/n climbed/v [onto/prep:where the/art roof/n]. Clover/n waited/v [below/prep:where the/art ladder/n]. [By/prep:when supper/n], Mochi/n slid/v [down/prep:where the/art ladder/n].', ['where Clover waited', 'below'], ['when Mochi slid', 'by']),
  ...story('A/art parrot/n perched/v [on/prep:where the/art mast/n]. The/art captain/n steered/v [toward/prep:where the/art shore/n]. [During/prep:when the/art voyage/n], the/art parrot/n sang/v [about/prep:what the/art sea/n].', ['where the captain steered', 'toward'], ['when the parrot sang', 'during']),
  ...story('The/art chef/n chopped/v carrots/n [at/prep:where the/art counter/n]. He/pro tossed/v them/pro [in/prep:where a/art hot/adj pan/n]. [Before/prep:when dinner/n], the/art chef/n baked/v bread/n [for/prep:who his/pos guests/n].', ['where the chef chopped the carrots', 'at'], ['who got the bread', 'for']),
  ...story('The/art owl/n perched/v [above/prep:where the/art door/n]. A/art mouse/n scurried/v [along/prep:where the/art wall/n]. [Until/prep:when midnight/n], the/art owl/n stared/v [through/prep:where the/art window/n].', ['where the mouse scurried', 'along'], ['where the owl stared', 'through']),
  ...story('Mia/n skated/v [past/prep:where the/art school/n]. Her/pos brother/n followed/v [on/prep:where his/pos bike/n]. [After/prep:when an/art hour/n], they/pro stopped/v [beside/prep:where the/art fountain/n].', ['where Mia skated', 'past'], ['where they stopped', 'beside']),
  ...story('A/art beaver/n dragged/v a/art branch/n [through/prep:where the/art stream/n]. It/pro pushed/v the/art branch/n [against/prep:where the/art dam/n]. [In/prep:when the/art evening/n], the/art beaver/n slept/v [inside/prep:where its/pos lodge/n].', ['where the beaver pushed the branch', 'against'], ['when the beaver slept', 'in']),
  ...story('The/art plane/n rose/v [over/prep:where the/art city/n]. Mia/n stared/v [from/prep:where her/pos seat/n]. [Before/prep:when bedtime/n], the/art plane/n landed/v [near/prep:where the/art mountains/n].', ['where the plane rose', 'over'], ['when the plane landed', 'before']),
  ...story('Sprout/n hopped/v [between/prep:where the/art puddles/n]. A/art worm/n wiggled/v [under/prep:where a/art leaf/n]. [During/prep:when the/art storm/n], Sprout/n rested/v [in/prep:where a/art hollow/adj log/n].', ['where Sprout hopped', 'between'], ['where Sprout rested', 'in']),
  ...story('The/art farmer/n drove/v [around/prep:where the/art field/n]. Corn/n spilled/v [from/prep:where the/art wagon/n]. [By/prep:when noon/n], birds/n feasted/v [along/prep:where the/art road/n].', ['where the corn spilled', 'from'], ['where the birds feasted', 'along']),
  ...story('A/art snake/n slithered/v [into/prep:where the/art tall/adj weeds/n]. A/art toad/n leaped/v [onto/prep:where a/art stump/n]. [Until/prep:when dusk/n], the/art toad/n stayed/v [outside/prep:where its/pos hole/n].', ['where the snake slithered', 'into'], ['when the toad stayed', 'until']),
  ...story('Sam/n wrote/v a/art poem/n [about/prep:what his/pos dog/n]. He/pro taped/v it/pro [to/prep:where the/art fridge/n]. [On/prep:when Friday/n], Sam/n shared/v the/art poem/n [with/prep:who the/art class/n].', ['where Sam taped the poem', 'to'], ['when Sam shared the poem', 'on']),
  ...story('The/art gardener/n knelt/v [among/prep:where the/art lilies/n]. She/pro pulled/v weeds/n [with/prep:what a/art small/adj fork/n]. [At/prep:when noon/n], the/art gardener/n rested/v [under/prep:where the/art willow/n].', ['where the gardener knelt', 'among'], ['where the gardener rested', 'under']),
  ...story('A/art balloon/n floated/v [up/prep:where the/art chimney/n]. It/pro drifted/v [beyond/prep:where the/art rooftops/n]. [After/prep:when sunset/n], it/pro popped/v [against/prep:where a/art branch/n].', ['where the balloon drifted', 'beyond'], ['when the balloon popped', 'after']),
  ...story('The/art sheep/n wandered/v [behind/prep:where the/art barn/n]. The/art dog/n ran/v [across/prep:where the/art meadow/n]. [Before/prep:when supper/n], the/art dog/n chased/v them/pro [into/prep:where the/art pen/n].', ['where the sheep wandered', 'behind'], ['where the dog chased the sheep', 'into']),
  ...story('Mom/n painted/v the/art fence/n [with/prep:what a/art wide/adj roller/n]. Mochi/n walked/v [along/prep:where the/art fence/n]. [By/prep:when lunch/n], Mochi/n left/v prints/n [on/prep:where the/art steps/n].', ['where Mochi walked', 'along'], ['where Mochi left prints', 'on']),
  ...story('The/art detective/n looked/v [inside/prep:where the/art drawer/n]. He/pro found/v a/art note/n [beneath/prep:where the/art papers/n]. [During/prep:when the/art night/n], he/pro followed/v footprints/n [to/prep:where the/art cellar/n].', ['where the detective found a note', 'beneath'], ['when the detective followed the footprints', 'during']),
  ...story('A/art storm/n rolled/v [over/prep:where the/art harbor/n]. Boats/n bumped/v [against/prep:where the/art dock/n]. [Until/prep:when morning/n], sailors/n waited/v [below/prep:where the/art deck/n].', ['where the boats bumped', 'against'], ['where the sailors waited', 'below']),
  ...story('The/art twins/n dug/v a/art hole/n [near/prep:where the/art oak/n]. They/pro put/v a/art box/n [in/prep:where the/art hole/n]. [After/prep:when a/art year/n], they/pro opened/v it/pro [with/prep:who their/pos friends/n].', ['where the twins put the box', 'in'], ['when the twins opened the box', 'after']),
  ...story('An/art otter/n floated/v [on/prep:where its/pos back/n]. It/pro cracked/v a/art clam/n [with/prep:what a/art rock/n]. [At/prep:when sunset/n], the/art otter/n swam/v [around/prep:where the/art bay/n].', ['where the otter swam', 'around'], ['when the otter swam', 'at']),
  ...story('The/art knight/n rode/v [through/prep:where the/art dark/adj forest/n]. He/pro stopped/v [outside/prep:where the/art castle/n]. [Before/prep:when midnight/n], the/art queen/n greeted/v him/pro [from/prep:where the/art tower/n].', ['where the knight stopped', 'outside'], ['where the queen greeted the knight', 'from']),
  ...story('Waffles/n ran/v [down/prep:where the/art beach/n]. He/pro buried/v a/art stick/n [under/prep:where the/art sand/n]. [During/prep:when lunch/n], a/art gull/n hopped/v [toward/prep:where our/pos basket/n].', ['where Waffles buried the stick', 'under'], ['where the gull hopped', 'toward']),
  ...story('The/art magician/n reached/v [into/prep:where his/pos hat/n]. A/art rabbit/n leaped/v [onto/prep:where the/art table/n]. [Until/prep:when the/art end/n], the/art rabbit/n hid/v [behind/prep:where the/art curtain/n].', ['where the rabbit leaped', 'onto'], ['when the rabbit hid', 'until']),
  ...story('Ants/n marched/v [across/prep:where the/art blanket/n]. They/pro carried/v crumbs/n [past/prep:where the/art basket/n]. [By/prep:when dusk/n], the/art ants/n disappeared/v [into/prep:where the/art ground/n].', ['where the ants marched', 'across'], ['when the ants disappeared', 'by']),
  ...story('The/art puppet/n sat/v [on/prep:where a/art wooden/adj stool/n]. Grandpa/n fixed/v its/pos arm/n [with/prep:what glue/n]. [After/prep:when supper/n], the/art puppet/n danced/v [beside/prep:where the/art piano/n].', ['where the puppet sat', 'on'], ['when the puppet danced', 'after']),
  ...story('Our/pos bus/n climbed/v [up/prep:where the/art steep/adj hill/n]. It/pro stopped/v [between/prep:where two/num farms/n]. [At/prep:when noon/n], we/pro watched/v cows/n [from/prep:where the/art window/n].', ['where our bus climbed', 'up'], ['where our bus stopped', 'between']),
  ...story('A/art bat/n slept/v [in/prep:where the/art tower/n]. [After/prep:when sunset/n], it/pro swooped/v [over/prep:where the/art pond/n]. Bugs/n scattered/v [among/prep:where the/art reeds/n].', ['where the bat swooped', 'over'], ['where the bugs scattered', 'among']),
  ...story('Mia/n wrapped/v a/art gift/n [for/prep:who her/pos teacher/n]. She/pro carried/v it/pro [through/prep:where the/art rain/n]. [Before/prep:when class/n], she/pro placed/v it/pro [on/prep:where the/art desk/n].', ['who got the gift', 'for'], ['when Mia placed the gift', 'before']),
  ...story('The/art turtle/n crawled/v [toward/prep:where the/art pond/n]. A/art fish/n jumped/v [beside/prep:where a/art lily/n]. [In/prep:when the/art afternoon/n], the/art turtle/n rested/v [against/prep:where a/art warm/adj log/n].', ['where the fish jumped', 'beside'], ['when the turtle rested', 'in']),
  ...story('Firefighters/n climbed/v [up/prep:where the/art ladder/n]. They/pro sprayed/v water/n [onto/prep:where the/art roof/n]. [By/prep:when midnight/n], the/art truck/n returned/v [to/prep:where the/art station/n].', ['where the firefighters sprayed water', 'onto'], ['where the truck returned', 'to']),
  ...story('A/art peacock/n strutted/v [around/prep:where the/art zoo/n]. A/art child/n pointed/v [from/prep:where the/art gate/n]. [During/prep:when lunch/n], the/art peacock/n dropped/v a/art feather/n [near/prep:where us/pro].', ['where the peacock strutted', 'around'], ['where the peacock dropped a feather', 'near']),
  ...story('Clover/n slipped/v [on/prep:where the/art wet/adj floor/n]. Soap/n spilled/v [down/prep:where the/art stairs/n]. [Until/prep:when supper/n], Clover/n cleaned/v [with/prep:what a/art mop/n].', ['where the soap spilled', 'down'], ['when Clover cleaned', 'until']),
  ...story('The/art astronaut/n floated/v [inside/prep:where the/art ship/n]. She/pro gazed/v [beyond/prep:where the/art moon/n]. [On/prep:when Tuesday/n], she/pro sent/v a/art message/n [to/prep:who her/pos son/n].', ['where the astronaut gazed', 'beyond'], ['who got the message', 'to']),
  ...story('A/art horse/n galloped/v [along/prep:where the/art fence/n]. It/pro jumped/v [over/prep:where a/art low/adj gate/n]. [At/prep:when dawn/n], the/art rider/n found/v it/pro [in/prep:where the/art orchard/n].', ['where the horse galloped', 'along'], ['when the rider found the horse', 'at']),
  ...story('The/art river/n rushed/v [past/prep:where the/art mill/n]. Fish/n leaped/v [above/prep:where the/art waves/n]. [During/prep:when the/art spring/n], bears/n waited/v [at/prep:where the/art bridge/n].', ['where the fish leaped', 'above'], ['where the bears waited', 'at']),
  ...story('Sam/n threw/v his/pos hat/n [into/prep:where the/art air/n]. It/pro landed/v [below/prep:where the/art bridge/n]. [Before/prep:when lunch/n], Sam/n grabbed/v it/pro [with/prep:what a/art long/adj stick/n].', ['where the hat landed', 'below'], ['when Sam grabbed the hat', 'before']),
  ...story('The/art cub/n tumbled/v [down/prep:where the/art bank/n]. Its/pos mother/n stood/v [between/prep:where the/art rocks/n]. [After/prep:when a/art nap/n], the/art cub/n splashed/v [through/prep:where the/art creek/n].', ['where the cub tumbled', 'down'], ['when the cub splashed', 'after']),
  ...story('A/art painter/n leaned/v her/pos ladder/n [against/prep:where the/art house/n]. She/pro painted/v [under/prep:where the/art windows/n]. [On/prep:when Thursday/n], she/pro cleaned/v her/pos brushes/n [outside/prep:where the/art garage/n].', ['where the painter leaned her ladder', 'against'], ['when the painter cleaned her brushes', 'on']),
  ...story('The/art penguin/n slid/v [across/prep:where the/art ice/n]. A/art seal/n popped/v [from/prep:where a/art hole/n]. [Until/prep:when noon/n], they/pro played/v [among/prep:where the/art icebergs/n].', ['where the seal popped', 'from'], ['where they played', 'among']),
  ...story('Juniper/n wandered/v [beyond/prep:where the/art village/n]. She/pro picked/v berries/n [along/prep:where the/art trail/n]. [By/prep:when evening/n], Juniper/n shared/v the/art berries/n [with/prep:who Sprout/n].', ['where Juniper wandered', 'beyond'], ['when Juniper shared the berries', 'by']),
  ...story('The/art clock/n fell/v [behind/prep:where the/art sofa/n]. Dad/n reached/v [beneath/prep:where the/art cushions/n]. [At/prep:when bedtime/n], the/art clock/n chimed/v [from/prep:where the/art floor/n].', ['where the clock fell', 'behind'], ['when the clock chimed', 'at']),
  ...story('A/art camel/n walked/v [over/prep:where the/art dunes/n]. Its/pos rider/n slept/v [on/prep:where its/pos back/n]. [After/prep:when sunrise/n], they/pro drank/v [beside/prep:where a/art deep/adj pool/n].', ['where the camel walked', 'over'], ['when they drank', 'after']),
  ...story('The/art mechanic/n slid/v [under/prep:where the/art truck/n]. He/pro tightened/v a/art bolt/n [with/prep:what a/art wrench/n]. [During/prep:when lunch/n], he/pro parked/v the/art truck/n [outside/prep:where the/art shop/n].', ['where the mechanic slid', 'under'], ['where the mechanic parked the truck', 'outside']),
  ...story('Flurry/n built/v an/art igloo/n [near/prep:where the/art shore/n]. Snow/n blew/v [into/prep:where the/art igloo/n]. [In/prep:when the/art morning/n], Flurry/n crawled/v [through/prep:where the/art doorway/n].', ['where the snow blew', 'into'], ['where Flurry crawled', 'through']),
  ...story('The/art crowd/n gathered/v [around/prep:where the/art stage/n]. A/art singer/n stepped/v [toward/prep:where the/art microphone/n]. [Until/prep:when midnight/n], the/art band/n played/v songs/n [for/prep:who the/art crowd/n].', ['where the singer stepped', 'toward'], ['when the band played songs', 'until'])
];
