// Comma Train's sentences (GAME-13a, GAME-13b): commas in a list, for 3rd & 4th.
//
// Each sentence is written as it's right, with its list's items in
// [brackets]: 'We buy [apples], [bread], and [milk].' The brackets are how the
// game knows where the commas go (after every item but the last), what each
// train car carries, and what a sentence's "why" says; Luna says the sentence
// without them, commas and all, so her pauses fall where the commas are.
// Every list of three or more is written with the comma before "and" (or
// "or"): the start screen's switch says whether a child must put it in
// (GAME.md, "Decided (Alex, 2026-12-08)").
//
// Three kinds, each a pool of its own, and a level mixes them (rounds.ts):
// - WORD_LISTS: three to five things, each one word, or "a", "an" or "the"
//   and a word;
// - LONGER_LISTS: three or four things, at least one of them longer than
//   that ("a ham sandwich", "brush my teeth");
// - TWO_THINGS: only two things joined by "and" or "or", so no comma at all.
//
// The rules, held by .claude/skills/know-how/commas-check.mjs: at least 24
// word lists, 20 longer lists and 10 of two things; 4 to 14 words; a capital
// first, one end mark, no other marks but the list's commas; no "read",
// which the voice can say as "red" (BUG-22); everyday words, our own.
//
// Varied, so a round isn't eight of the same shape (Alex, 2026-12-11: "many
// of these level 2 at least are very similar of just 3 items in a list"):
// no more than half of a pool is three things ending the sentence; the rest
// are lists of four or five, lists that start the sentence ("Cows, pigs, and
// goats live on the farm.") or sit in its middle, lists joined by "or", and
// questions. A list that starts a sentence names a name ("Mom, Dad, and I")
// or a thing the why can say without its capital (commaRules.ts, NAMES).

/** A sentence with a list in it. */
export interface CommaSentence {
  id: string;
  /** what it's about, drawn beside it: never its words */
  emoji: string;
  /** the sentence as it's right, its list's items in [brackets] */
  marked: string;
}

export type ListKind = 'words' | 'longer' | 'two';

export const WORD_LISTS: CommaSentence[] = [
  { id: 'buy-apples', emoji: '🛒', marked: 'We buy [apples], [bread], and [milk] at the store.' },
  { id: 'pip-orders', emoji: '🍳', marked: 'Pip orders [toast], [eggs], and [juice].' },
  { id: 'cafe-drinks', emoji: '☕', marked: 'The café has [tea], [cocoa], [milk], and [lemonade].' },
  { id: 'luna-likes', emoji: '🧁', marked: 'Luna likes [muffins], [cookies], and [pie].' },
  { id: 'pip-has', emoji: '🎩', marked: 'Pip has [a pen], [a cup], and [a hat].' },
  { id: 'wash-cups', emoji: '🧽', marked: 'I wash [cups], [plates], [bowls], and [spoons].' },
  { id: 'see-bees', emoji: '🐝', marked: '[Bees], [birds], and [butterflies] fly in the garden.' },
  { id: 'pip-mixes', emoji: '🎨', marked: 'Pip mixes [red], [blue], and [yellow].' },
  { id: 'mom-packs', emoji: '🥪', marked: 'Mom packs [a sandwich], [an apple], and [a cookie].' },
  { id: 'class-pets', emoji: '🐸', marked: 'Our class has [fish], [frogs], and [snails].' },
  { id: 'tables-need', emoji: '🍴', marked: 'The tables need [forks], [cups], and [napkins].' },
  { id: 'pip-wears', emoji: '👢', marked: 'Should Pip wear [boots], [sneakers], or [sandals]?' },
  { id: 'kids-run', emoji: '🛝', marked: 'Kids [run], [jump], and [slide] at the park.' },
  { id: 'we-need', emoji: '🥚', marked: 'We need [eggs], [flour], [sugar], and [butter].' },
  { id: 'zoo-animals', emoji: '🦁', marked: 'We see [lions], [bears], and [zebras] at the zoo.' },
  { id: 'dad-eats', emoji: '🥣', marked: 'Dad eats [cereal], [fruit], or [yogurt] for breakfast.' },
  { id: 'luna-adds', emoji: '🧀', marked: 'Luna puts [cheese], [ham], [lettuce], and [tomato] on her sandwich.' },
  { id: 'pip-likes', emoji: '🏫', marked: "[Math], [art], and [music] are Pip's favorite classes." },
  { id: 'find-shells', emoji: '🐚', marked: 'We find [shells], [rocks], [crabs], and [starfish] at the beach.' },
  { id: 'kids-want', emoji: '🍿', marked: 'Do you want [popcorn], [grapes], or [crackers]?' },
  { id: 'box-holds', emoji: '🧸', marked: 'The box holds [blocks], [cars], and [dolls].' },
  { id: 'we-sweep', emoji: '🧹', marked: 'We [sweep], [dust], and [mop].' },
  { id: 'pip-packs', emoji: '🎒', marked: 'Pip packs [a pencil], [a ruler], [a book], and [a snack].' },
  { id: 'want-soup', emoji: '🍲', marked: 'For lunch I can have [soup], [a salad], or [a muffin].' },
  { id: 'cafe-sells', emoji: '🍪', marked: 'The café sells [cookies], [cakes], [pies], and [bread].' },
  { id: 'farm-has', emoji: '🐄', marked: '[Cows], [pigs], and [goats] live on the farm.' },
  { id: 'pip-draws', emoji: '🏠', marked: 'Pip draws [a sun], [a tree], and [a house].' },
  { id: 'we-pick', emoji: '🍇', marked: 'We pick [plums], [pears], [grapes], and [berries].' },
  { id: 'luna-bakes', emoji: '🥧', marked: 'Luna bakes [pies], [rolls], [cakes], [cookies], and [muffins].' },
  { id: 'need-soap', emoji: '🧼', marked: 'I need [soap], [water], and [a towel].' },
  { id: 'pip-finds', emoji: '🐞', marked: 'Pip finds [ants], [worms], and [beetles] under a rock.' },
  { id: 'friends-order', emoji: '🥛', marked: 'Two friends order [milk], [tea], and [cocoa].' },
  { id: 'we-have', emoji: '🎈', marked: 'We have [cake], [balloons], [hats], and [games].' },
  { id: 'band-plays', emoji: '🥁', marked: 'The band plays [drums], [bells], and [horns].' },
  { id: 'teacher-has', emoji: '✂️', marked: 'Our teacher has [markers], [glue], [tape], [paper], and [scissors].' },
  { id: 'dog-can', emoji: '🐕', marked: 'My dog can [sit], [roll], and [shake].' },
  { id: 'dad-cooks', emoji: '🥕', marked: 'Dad cooks [carrots], [beans], [corn], and [peas].' },
  { id: 'pond-has', emoji: '🦆', marked: 'The pond has [ducks], [frogs], and [fish].' },
  { id: 'kids-play', emoji: '🥎', marked: 'At recess we play [tag], [soccer], or [catch].' },
  { id: 'we-wear', emoji: '🧣', marked: 'In winter we wear [hats], [scarves], [mittens], and [boots].' },
  { id: 'pip-wipes', emoji: '🪣', marked: 'Pip wipes [the tables], [the chairs], and [the counter].' },
  { id: 'see-shapes', emoji: '🔺', marked: 'I can draw [circles], [squares], [triangles], [stars], and [hearts].' },
  { id: 'we-grow', emoji: '🌻', marked: 'We grow [beans], [peppers], [squash], and [sunflowers].' },
  { id: 'every-morning', emoji: '🌅', marked: 'Every morning I [wash], [dress], and [eat].' },
  { id: 'at-night', emoji: '⭐', marked: 'At night we see [stars], [clouds], and [the moon].' },
  { id: 'kitten-is', emoji: '🐱', marked: 'The kitten is [soft], [warm], and [sleepy].' },
  { id: 'new-coat', emoji: '🧥', marked: 'My new coat is [big], [warm], and [blue].' },
  { id: 'mom-dad-i', emoji: '🚶', marked: '[Mom], [Dad], and [I] walk to the park.' },
  { id: 'find-a-cup', emoji: '🥄', marked: 'Can you find [a cup], [a spoon], [a fork], and [a plate]?' },
  { id: 'hat-color', emoji: '🧢', marked: 'Is your hat [red], [blue], or [green]?' },
  { id: 'fall-leaves', emoji: '🍂', marked: '[Red], [yellow], and [orange] leaves fall off the trees.' },
  { id: 'we-clap', emoji: '🎵', marked: 'We [clap], [stomp], [spin], and [jump] to the music.' }
];

export const LONGER_LISTS: CommaSentence[] = [
  { id: 'we-pack', emoji: '🧦', marked: 'We pack [warm socks], [a wool hat], [two mittens], and [a scarf].' },
  { id: 'for-lunch', emoji: '🥙', marked: 'For lunch I have [a ham sandwich], [green grapes], and [cold milk].' },
  { id: 'at-the-beach', emoji: '🏖️', marked: 'At the beach we [build castles], [look for shells], and [swim in the waves].' },
  { id: 'sister-likes', emoji: '🍰', marked: 'My sister likes [chocolate cake], [strawberry ice cream], [apple pie], and [cookies].' },
  { id: 'bus-stops', emoji: '🚌', marked: 'The bus stops at [the school], [the library], and [the fire station] each day.' },
  { id: 'in-the-morning', emoji: '🪥', marked: 'In the morning I [brush my teeth], [eat breakfast], and [get dressed].' },
  { id: 'garden-has', emoji: '🍅', marked: 'Our garden has [red tomatoes], [tall sunflowers], and [sweet peppers].' },
  { id: 'we-can', emoji: '🎤', marked: 'We can [paint a picture], [play a game], or [sing a song].' },
  { id: 'art-box', emoji: '🖍️', marked: 'The art box has [thick markers], [colored pencils], and [glue sticks].' },
  { id: 'grandpa', emoji: '👴', marked: 'Grandpa [feeds the ducks], [walks the dog], and [waters the plants] every day.' },
  { id: 'at-the-farm', emoji: '🐑', marked: 'At the farm we see [brown cows], [fluffy sheep], and [noisy goats].' },
  { id: 'before-bed', emoji: '🛁', marked: 'Before bed I [take a bath], [put on pajamas], and [say good night].' },
  { id: 'party-has', emoji: '🎂', marked: 'The party has [a big cake], [paper hats], and [silly games].' },
  { id: 'picnic', emoji: '🧺', marked: 'Mom packs [peanut butter sandwiches], [apple slices], and [lemon water].' },
  { id: 'school-bag', emoji: '📁', marked: '[A red folder], [two pencils], and [a lunch box] go in my school bag.' },
  { id: 'rainy-days', emoji: '🌧️', marked: 'On rainy days we [play board games], [bake cookies], or [build a blanket fort].' },
  { id: 'in-the-pond', emoji: '🐢', marked: 'I see [little fish], [green frogs], and [a big turtle] in the pond.' },
  { id: 'after-dinner', emoji: '🍽️', marked: 'After dinner we [clear the table], [wash the dishes], and [sweep the floor].' },
  { id: 'at-the-park', emoji: '🚲', marked: 'At the park we [ride our bikes], [fly a kite], and [feed the birds].' },
  { id: 'fruit-cup', emoji: '🍓', marked: 'The fruit cup has [sweet strawberries], [juicy oranges], [ripe bananas], and [green grapes].' },
  { id: 'art-class', emoji: '🏺', marked: 'In art class we [cut paper], [mix paint], [draw faces], and [make clay pots].' },
  { id: 'snow-days', emoji: '⛄', marked: 'On snow days we [build a snowman], [drink hot cocoa], or [go sledding].' },
  { id: 'my-family', emoji: '💃', marked: '[My mom], [my dad], and [my little sister] watch me dance.' },
  { id: 'drinks-ask', emoji: '🥤', marked: 'Would you like [apple juice], [warm milk], or [cold water]?' },
  { id: 'big-dogs', emoji: '🐾', marked: '[Big dogs], [small cats], and [tiny fish] can all be good pets.' },
  { id: 'wash-hands', emoji: '🫧', marked: '[Warm water], [lots of soap], and [a clean towel] keep hands clean.' }
];

export const TWO_THINGS: CommaSentence[] = [
  { id: 'play-tag', emoji: '⚽', marked: 'We play [tag] and [soccer] at recess.' },
  { id: 'like-apples', emoji: '🍐', marked: 'I like [apples] and [pears].' },
  { id: 'mom-bakes', emoji: '🍞', marked: 'Mom bakes [bread] or [muffins] on Sunday.' },
  { id: 'puppy-is', emoji: '🐶', marked: 'The puppy is [soft] and [sleepy].' },
  { id: 'walk-to', emoji: '🏊', marked: 'We can walk [to the park] or [to the pool].' },
  { id: 'sam-brings', emoji: '🪁', marked: 'Sam brings [a ball] and [a kite].' },
  { id: 'cat-sleeps', emoji: '🐈', marked: 'My cat sleeps [on the bed] and [by the window].' },
  { id: 'we-write', emoji: '📝', marked: 'We write [a poem] and [a story] today.' },
  { id: 'want-juice', emoji: '🧃', marked: 'Do you want [juice] or [water]?' },
  { id: 'dad-fixes', emoji: '🔧', marked: 'Dad fixes [the door] and [the sink].' },
  { id: 'sky-is', emoji: '☁️', marked: 'The sky is [gray] and [cloudy].' },
  { id: 'sister-plays', emoji: '🎹', marked: 'My sister plays [the piano] and [the drums].' }
];

/** Each kind's pool, for a level’s mix (rounds.ts) and the checks. */
export const LISTS: Record<ListKind, CommaSentence[]> = { words: WORD_LISTS, longer: LONGER_LISTS, two: TWO_THINGS };
