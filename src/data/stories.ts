import type { MiniStory } from '@/apps/reading/engine/content';

/**
 * More of Story Corner's stories (CUR-30; the teacher, 2026-12-21: "WAY more
 * stories so we almost never cycle through the same ones"), added to
 * MINI_STORIES in engine/content.ts, where their rules are. `story-check.mjs`
 * holds every one to them. None says what Luna is (no flying, no hooting),
 * so they hold whichever character she becomes.
 */
export const MORE_STORIES: MiniStory[] = [
  // ---- tier 1 ----
  {
    id: 'story-red-kite',
    title: 'Up Goes the Kite',
    emoji: '🪁',
    tier: 1,
    lines: [
      'Sam had a kite.',
      'He ran and ran.',
      'Up it went, over the trees!'
    ],
    question: 'What made the kite go up?',
    answers: [
      { text: 'Sam ran fast with it', correct: true },
      { text: 'A bird took it', correct: false },
      { text: 'Mom held it', correct: false }
    ]
  },
  {
    id: 'story-big-fish',
    title: 'The Big Fish',
    emoji: '🐟',
    tier: 1,
    lines: [
      'Ben sat on the dock.',
      'He felt a tug.',
      'He had a big fish!'
    ],
    question: 'What did the tug tell Ben?',
    answers: [
      { text: 'A fish was on his line', correct: true },
      { text: 'It was time to go', correct: false },
      { text: 'Rain was near', correct: false }
    ]
  },
  {
    id: 'story-cold-hands',
    title: 'Cold Hands',
    emoji: '🧤',
    tier: 1,
    lines: [
      'Mia went out in the snow.',
      'Her hands got cold.',
      'Dad gave her mittens.'
    ],
    question: 'How did Dad help Mia?',
    answers: [
      { text: 'He gave her something warm to wear', correct: true },
      { text: 'He made a snowman', correct: false },
      { text: 'He took her to school', correct: false }
    ]
  },
  {
    id: 'story-red-bus',
    title: 'The Bus Ride',
    emoji: '🚌',
    tier: 1,
    lines: [
      'The bus came to the stop.',
      'Kim got on and sat down.',
      'She waved to Mom.'
    ],
    question: 'Where was Mom?',
    answers: [
      { text: 'Still at the bus stop', correct: true },
      { text: 'Next to Kim on her seat', correct: false },
      { text: 'Driving the bus', correct: false }
    ]
  },
  {
    id: 'story-nap-time',
    title: 'Time for a Nap',
    emoji: '😴',
    tier: 1,
    lines: [
      'Leo ran and played all day.',
      'He sat on the rug.',
      'Soon his eyes shut.'
    ],
    question: 'Why did Leo’s eyes shut?',
    answers: [
      { text: 'He was very tired', correct: true },
      { text: 'He was sad', correct: false },
      { text: 'The sun was hot', correct: false }
    ]
  },
  {
    id: 'story-lost-tooth',
    title: 'The Loose Tooth',
    emoji: '🦷',
    tier: 1,
    lines: [
      'Ana had a loose tooth.',
      'She bit into an apple.',
      'Out it came!'
    ],
    question: 'What came out?',
    answers: [
      { text: 'Ana’s tooth', correct: true },
      { text: 'A seed', correct: false },
      { text: 'A little worm', correct: false }
    ]
  },
  {
    id: 'story-egg-chick',
    title: 'Tap, Tap, Tap',
    emoji: '🥚',
    tier: 1,
    lines: [
      'The egg sat in the nest.',
      'Tap, tap, tap!',
      'Out came a little chick.'
    ],
    question: 'What made the tapping?',
    answers: [
      { text: 'A chick inside the shell', correct: true },
      { text: 'Rain on the roof', correct: false },
      { text: 'A boy with a drum', correct: false }
    ]
  },
  {
    id: 'story-pig-mud',
    title: 'Pig in the Mud',
    emoji: '🐷',
    tier: 1,
    lines: [
      'The sun was hot.',
      'Pig sat in the wet mud.',
      'Now Pig is cool.'
    ],
    question: 'Why did Pig sit in the mud?',
    answers: [
      { text: 'To cool off', correct: true },
      { text: 'To find some food', correct: false },
      { text: 'To hide from a cat', correct: false }
    ]
  },
  {
    id: 'story-bee-flower',
    title: 'The Busy Bee',
    emoji: '🐝',
    tier: 1,
    lines: [
      'A bee sat on a flower.',
      'Then it went to the next one.',
      'Buzz! It went home.'
    ],
    question: 'What did the bee visit?',
    answers: [
      { text: 'More than one flower', correct: true },
      { text: 'A big red barn', correct: false },
      { text: 'A cup of tea', correct: false }
    ]
  },
  {
    id: 'story-new-shoes',
    title: 'Fast New Shoes',
    emoji: '👟',
    tier: 1,
    lines: [
      'Rosa got new shoes.',
      'She ran in the yard.',
      '“I am so fast!” she said.'
    ],
    question: 'How did Rosa feel?',
    answers: [
      { text: 'Happy with her shoes', correct: true },
      { text: 'Mad at her dad', correct: false },
      { text: 'Scared of the yard', correct: false }
    ]
  },
  {
    id: 'story-duck-pond',
    title: 'Duck Wants a Swim',
    emoji: '🦆',
    tier: 1,
    lines: [
      'Duck went up the hill.',
      'He went down the hill.',
      'Splash! He got to the pond.'
    ],
    question: 'What did Duck do at the end?',
    answers: [
      { text: 'He jumped in the water', correct: true },
      { text: 'He sat on the hill', correct: false },
      { text: 'He ate some corn', correct: false }
    ]
  },
  {
    id: 'story-dark-room',
    title: 'The Dark Room',
    emoji: '🔦',
    tier: 1,
    lines: [
      'The lights went out.',
      'Omar got his flashlight.',
      'Click! Now he can see.'
    ],
    question: 'How can Omar see now?',
    answers: [
      { text: 'He turned on his own light', correct: true },
      { text: 'The sun came up', correct: false },
      { text: 'He lit a fire', correct: false }
    ]
  },
  {
    id: 'story-sick-day',
    title: 'Kim Is Sick',
    emoji: '🤒',
    tier: 1,
    lines: [
      'Kim is hot and sick.',
      'She is in bed.',
      'Mom gives her soup.'
    ],
    question: 'Why is Kim in bed?',
    answers: [
      { text: 'She does not feel well', correct: true },
      { text: 'She is hiding', correct: false },
      { text: 'It is dark out', correct: false }
    ]
  },
  {
    id: 'story-train-ride',
    title: 'All Aboard',
    emoji: '🚂',
    tier: 1,
    lines: [
      'The train is long.',
      'Leo sits by the window.',
      'He sees cows and a barn.'
    ],
    question: 'Where is the train going past?',
    answers: [
      { text: 'A farm', correct: true },
      { text: 'The sea', correct: false },
      { text: 'A big store', correct: false }
    ]
  },
  {
    id: 'story-lost-key',
    title: 'Where Is the Key?',
    emoji: '🔑',
    tier: 1,
    lines: [
      'Dad can not find his key.',
      'He looks in his bag.',
      'It is in his hand!'
    ],
    question: 'Why is this story funny?',
    answers: [
      { text: 'Dad had the key all along', correct: true },
      { text: 'Dad has a red bag', correct: false },
      { text: 'The key can talk', correct: false }
    ]
  },
  {
    id: 'story-milk-spill',
    title: 'Milk on the Floor',
    emoji: '🥛',
    tier: 1,
    lines: [
      'Ben bumped his cup.',
      'Milk went on the floor.',
      'The cat licked it up.'
    ],
    question: 'Who cleaned up the milk?',
    answers: [
      { text: 'The cat', correct: true },
      { text: 'Ben’s mom', correct: false },
      { text: 'No one did', correct: false }
    ]
  },
  {
    id: 'story-bird-song',
    title: 'A Song at My Window',
    emoji: '🪟',
    tier: 1,
    lines: [
      'A bird sat by my window.',
      'It sang and sang.',
      'I got up with a smile.'
    ],
    question: 'What woke the child up?',
    answers: [
      { text: 'A bird’s singing', correct: true },
      { text: 'A loud truck', correct: false },
      { text: 'A cold wind', correct: false }
    ]
  },
  {
    id: 'story-cake-day',
    title: 'Six Candles',
    emoji: '🎂',
    tier: 1,
    lines: [
      'Mia has a cake.',
      'It has six candles.',
      'She shuts her eyes and blows.'
    ],
    question: 'How old is Mia today?',
    answers: [
      { text: 'Six', correct: true },
      { text: 'Three', correct: false },
      { text: 'Ten', correct: false }
    ]
  },
  {
    id: 'story-sand-castle',
    title: 'At the Beach',
    emoji: '🏖️',
    tier: 1,
    lines: [
      'Sam made a sand house.',
      'A big wave came.',
      'Now the sand is flat.'
    ],
    question: 'What happened to the sand house?',
    answers: [
      { text: 'The water knocked it down', correct: true },
      { text: 'Sam stepped on it', correct: false },
      { text: 'A crab lives there now', correct: false }
    ]
  },
  {
    id: 'story-bunny-hop',
    title: 'Bunny and the Carrot',
    emoji: '🐰',
    tier: 1,
    lines: [
      'Bunny saw a carrot.',
      'Hop, hop, hop!',
      'Crunch! It was gone.'
    ],
    question: 'Where did the carrot go?',
    answers: [
      { text: 'Into Bunny’s tummy', correct: true },
      { text: 'Back in the ground', correct: false },
      { text: 'Into a truck', correct: false }
    ]
  },
  {
    id: 'story-red-light',
    title: 'Stop and Go',
    emoji: '🚦',
    tier: 1,
    lines: [
      'The light is red.',
      'The cars stop.',
      'Now it is green, and they go.'
    ],
    question: 'What makes the cars go?',
    answers: [
      { text: 'A green light', correct: true },
      { text: 'A loud bell', correct: false },
      { text: 'A red hat', correct: false }
    ]
  },
  {
    id: 'story-book-bed',
    title: 'One More Book',
    emoji: '📖',
    tier: 1,
    lines: [
      'Luna shared a book with Pip.',
      '“One more!” said Pip.',
      'So she got the next one.'
    ],
    question: 'Why did Luna get the next book?',
    answers: [
      { text: 'Pip wanted to hear more', correct: true },
      { text: 'The first one was wet', correct: false },
      { text: 'Pip was asleep', correct: false }
    ]
  },
  {
    id: 'story-warm-coat',
    title: 'Too Hot for a Coat',
    emoji: '🧥',
    tier: 1,
    lines: [
      'Pip had on his big coat.',
      'The sun came out.',
      'He took the coat off.'
    ],
    question: 'Why did Pip take it off?',
    answers: [
      { text: 'He got too warm', correct: true },
      { text: 'He lost it', correct: false },
      { text: 'It had a hole', correct: false }
    ]
  },
  {
    id: 'story-bus-seat',
    title: 'A Seat for Luna',
    emoji: '🪑',
    tier: 1,
    lines: [
      'Luna came to sit.',
      'All the chairs were full.',
      'Pip said, “Sit here with me!”'
    ],
    question: 'What did Pip do for Luna?',
    answers: [
      { text: 'He shared his chair', correct: true },
      { text: 'He went home', correct: false },
      { text: 'He took her book', correct: false }
    ]
  },
  {
    id: 'story-big-box',
    title: 'What Is in the Box?',
    emoji: '📦',
    tier: 1,
    lines: [
      'A big box came.',
      'Pip put his ear to it.',
      'It said, “Meow!”'
    ],
    question: 'What is in the box?',
    answers: [
      { text: 'A cat', correct: true },
      { text: 'A dog', correct: false },
      { text: 'A clock', correct: false }
    ]
  },
  {
    id: 'story-jam-hands',
    title: 'Sticky Hands',
    emoji: '🍓',
    tier: 1,
    lines: [
      'Pip ate jam on toast.',
      'Now his hands are sticky.',
      'He runs to the sink.'
    ],
    question: 'What will Pip do at the sink?',
    answers: [
      { text: 'Wash his hands', correct: true },
      { text: 'Make more toast', correct: false },
      { text: 'Brush the cat', correct: false }
    ]
  },
  {
    id: 'story-moon-night',
    title: 'Good Night, Moon',
    emoji: '🌙',
    tier: 1,
    lines: [
      'Pip can not sleep.',
      'He looks up at the moon.',
      'It is big and bright.'
    ],
    question: 'When does this story happen?',
    answers: [
      { text: 'At night', correct: true },
      { text: 'At lunch', correct: false },
      { text: 'In the morning', correct: false }
    ]
  },
  {
    id: 'story-red-boot',
    title: 'One Boot',
    emoji: '👢',
    tier: 1,
    lines: [
      'Pip has on one boot.',
      'The dog has the other.',
      '“Come back!” said Pip.'
    ],
    question: 'Who took a boot?',
    answers: [
      { text: 'The dog', correct: true },
      { text: 'Luna', correct: false },
      { text: 'A red hen', correct: false }
    ]
  },
  {
    id: 'story-goat-hat',
    title: 'The Goat’s Snack',
    emoji: '🐐',
    tier: 1,
    lines: [
      'A goat saw a straw hat.',
      'It took a bite.',
      '“My hat!” said the man.'
    ],
    question: 'What did the goat think the hat was?',
    answers: [
      { text: 'Food', correct: true },
      { text: 'A bed', correct: false },
      { text: 'A toy', correct: false }
    ]
  },
  {
    id: 'story-plant-water',
    title: 'The Dry Plant',
    emoji: '🪴',
    tier: 1,
    lines: [
      'The plant was dry and sad.',
      'Rosa gave it a drink.',
      'Now it stands up tall.'
    ],
    question: 'What did the plant need?',
    answers: [
      { text: 'Water', correct: true },
      { text: 'A new pot', correct: false },
      { text: 'A song', correct: false }
    ]
  },
  {
    id: 'story-wet-paint',
    title: 'Do Not Touch!',
    emoji: '🎨',
    tier: 1,
    lines: [
      'The bench had wet paint.',
      'Leo sat on it.',
      'Now his pants are green.'
    ],
    question: 'What color was the paint?',
    answers: [
      { text: 'Green', correct: true },
      { text: 'Red', correct: false },
      { text: 'Blue', correct: false }
    ]
  },
  {
    id: 'story-ice-slip',
    title: 'On the Ice',
    emoji: '⛸️',
    tier: 1,
    lines: [
      'Ana put on her skates.',
      'She slid and fell.',
      'Dad held her hand.'
    ],
    question: 'Why did Dad hold her hand?',
    answers: [
      { text: 'To help her stay up', correct: true },
      { text: 'To take her skates', correct: false },
      { text: 'To say goodbye', correct: false }
    ]
  },
  {
    id: 'story-corn-pop',
    title: 'Pop, Pop, Pop',
    emoji: '🍿',
    tier: 1,
    lines: [
      'Dad put corn in a hot pot.',
      'Pop, pop, pop!',
      'Now we can watch the show.'
    ],
    question: 'What did Dad make?',
    answers: [
      { text: 'A snack', correct: true },
      { text: 'A song', correct: false },
      { text: 'A hat', correct: false }
    ]
  },
  {
    id: 'story-ant-hill',
    title: 'The Strong Ant',
    emoji: '🐜',
    tier: 1,
    lines: [
      'An ant found a crumb.',
      'It was a big one.',
      'He took it all the way home.'
    ],
    question: 'What is the ant like?',
    answers: [
      { text: 'Strong', correct: true },
      { text: 'Lazy', correct: false },
      { text: 'Mean', correct: false }
    ]
  },
  {
    id: 'story-zoo-monkey',
    title: 'The Funny Monkey',
    emoji: '🐒',
    tier: 1,
    lines: [
      'Sam stuck out his tongue.',
      'The monkey did it too.',
      'They both had fun.'
    ],
    question: 'What did the monkey do?',
    answers: [
      { text: 'It copied Sam', correct: true },
      { text: 'It ran from Sam', correct: false },
      { text: 'It took his snack', correct: false }
    ]
  },
  {
    id: 'story-phone-ring',
    title: 'Ring, Ring!',
    emoji: '☎️',
    tier: 1,
    lines: [
      'Ring, ring! went the phone.',
      'It was Grandma.',
      '“I will come at six!” she said.'
    ],
    question: 'What will Grandma do?',
    answers: [
      { text: 'Visit', correct: true },
      { text: 'Cook an egg', correct: false },
      { text: 'Sell her phone', correct: false }
    ]
  },
  {
    id: 'story-mop-floor',
    title: 'Clean It Up',
    emoji: '🫧',
    tier: 1,
    lines: [
      'Pip got mud on the floor.',
      'He got a mop and suds.',
      'Now the floor shines.'
    ],
    question: 'What did Pip do about the mud?',
    answers: [
      { text: 'He washed it away', correct: true },
      { text: 'He hid it', correct: false },
      { text: 'He told a lie', correct: false }
    ]
  },
  {
    id: 'story-wake-dad',
    title: 'Dad Is Late',
    emoji: '⏰',
    tier: 1,
    lines: [
      'Beep! went the clock.',
      'Dad did not get up.',
      'Mia jumped on the bed!'
    ],
    question: 'Why did Mia jump on the bed?',
    answers: [
      { text: 'To wake Dad', correct: true },
      { text: 'To find her sock', correct: false },
      { text: 'To fix the clock', correct: false }
    ]
  },
  {
    id: 'story-hen-eggs',
    title: 'Eggs for Us',
    emoji: '🐔',
    tier: 1,
    lines: [
      'The hen sat in the hay.',
      'Kim put out her hand.',
      'She got two warm eggs.'
    ],
    question: 'How many eggs did Kim get?',
    answers: [
      { text: 'Two', correct: true },
      { text: 'Ten', correct: false },
      { text: 'None', correct: false }
    ]
  },
  {
    id: 'story-team-ball',
    title: 'Kick It!',
    emoji: '⚽',
    tier: 1,
    lines: [
      'Omar kicked the ball.',
      'It went in the net.',
      'All his friends yelled, “Yes!”'
    ],
    question: 'Why did his friends yell?',
    answers: [
      { text: 'Omar scored', correct: true },
      { text: 'Omar fell', correct: false },
      { text: 'It was time to go', correct: false }
    ]
  },
  // ---- tier 2 ----
  {
    id: 'story-new-puppy',
    title: 'The First Night',
    emoji: '🐶',
    tier: 2,
    lines: [
      'Rosa’s new puppy cried in the dark.',
      'She put his bed next to hers.',
      'She sang softly, and he fell asleep.'
    ],
    question: 'How did Rosa help her puppy?',
    answers: [
      { text: 'She stayed close and sang', correct: true },
      { text: 'She gave him a bone', correct: false },
      { text: 'She took him outside', correct: false }
    ]
  },
  {
    id: 'story-lunch-swap',
    title: 'The Lunch Swap',
    emoji: '🥪',
    tier: 2,
    lines: [
      'Sam opened his lunch and made a face.',
      'Mia had cheese, and she wanted jam.',
      'They traded, and they both smiled.'
    ],
    question: 'Why were they both happy?',
    answers: [
      { text: 'Each got the lunch they liked', correct: true },
      { text: 'They had no lunch at all', correct: false },
      { text: 'They ate with the teacher', correct: false }
    ]
  },
  {
    id: 'story-library-card',
    title: 'Ana’s First Card',
    emoji: '📚',
    tier: 2,
    lines: [
      'Ana got her own library card today.',
      'She picked out three books about sharks.',
      'She opened one on the way home.'
    ],
    question: 'What does Ana like to read about?',
    answers: [
      { text: 'Sea animals', correct: true },
      { text: 'Trains', correct: false },
      { text: 'Cooking', correct: false }
    ]
  },
  {
    id: 'story-stuck-cat',
    title: 'Up in the Tree',
    emoji: '🐈',
    tier: 2,
    lines: [
      'The cat ran up the tall tree.',
      'She looked down and cried.',
      'A firefighter climbed up with a ladder.'
    ],
    question: 'What will the firefighter do next?',
    answers: [
      { text: 'Bring the cat down', correct: true },
      { text: 'Put out a fire', correct: false },
      { text: 'Cut the tree', correct: false }
    ]
  },
  {
    id: 'story-grandpa-fish',
    title: 'Fishing with Grandpa',
    emoji: '🎣',
    tier: 2,
    lines: [
      'Leo and Grandpa sat still for an hour.',
      'No fish came at all.',
      '“I still had the best day,” said Leo.'
    ],
    question: 'Why was it the best day?',
    answers: [
      { text: 'He was with Grandpa', correct: true },
      { text: 'He got ten fish', correct: false },
      { text: 'He went for a swim', correct: false }
    ]
  },
  {
    id: 'story-snow-fort',
    title: 'The Snowman’s Nose',
    emoji: '⛄',
    tier: 2,
    lines: [
      'Kim and Ben made a round snowman.',
      'They had no carrot for his nose.',
      'Ben found a pointy stick, and it was just right.'
    ],
    question: 'What did they use the stick for?',
    answers: [
      { text: 'The snowman’s nose', correct: true },
      { text: 'A fire', correct: false },
      { text: 'A dog’s toy', correct: false }
    ]
  },
  {
    id: 'story-loud-storm',
    title: 'The Loud Storm',
    emoji: '⛈️',
    tier: 2,
    lines: [
      'Boom! The thunder shook the house.',
      'Omar hid under his blanket.',
      'Dad came in and told him a funny story.'
    ],
    question: 'Why did Dad tell a story?',
    answers: [
      { text: 'To make Omar feel safe', correct: true },
      { text: 'To wake Omar up', correct: false },
      { text: 'To stop the rain', correct: false }
    ]
  },
  {
    id: 'story-race-friend',
    title: 'The Race',
    emoji: '🏃',
    tier: 2,
    lines: [
      'Mia was winning the race.',
      'Then Kim tripped and fell.',
      'Mia stopped and ran back to help her.'
    ],
    question: 'What does Mia care about most?',
    answers: [
      { text: 'Her friend', correct: true },
      { text: 'Winning', correct: false },
      { text: 'Her shoes', correct: false }
    ]
  },
  {
    id: 'story-bread-smell',
    title: 'What Is That Smell?',
    emoji: '🍞',
    tier: 2,
    lines: [
      'A warm smell filled the house.',
      'Pip ran down to the kitchen.',
      'Luna took a loaf from the oven.'
    ],
    question: 'What did Pip smell?',
    answers: [
      { text: 'Fresh bread', correct: true },
      { text: 'Wet paint', correct: false },
      { text: 'Smoke from a fire', correct: false }
    ]
  },
  {
    id: 'story-frog-jar',
    title: 'Let Him Go',
    emoji: '🐸',
    tier: 2,
    lines: [
      'Sam put a little frog in a jar.',
      'The frog sat still and looked sad.',
      'Sam took him back to the pond.'
    ],
    question: 'Why did Sam take the frog back?',
    answers: [
      { text: 'He wanted the frog to be happy', correct: true },
      { text: 'The jar broke', correct: false },
      { text: 'His mom wanted the frog', correct: false }
    ]
  },
  {
    id: 'story-puzzle-piece',
    title: 'The Last Piece',
    emoji: '🧩',
    tier: 2,
    lines: [
      'Rosa’s puzzle was almost done.',
      'One piece was missing.',
      'Then her baby brother opened his hand.'
    ],
    question: 'Where was the last piece?',
    answers: [
      { text: 'With her brother', correct: true },
      { text: 'Under the rug', correct: false },
      { text: 'Still in the box', correct: false }
    ]
  },
  {
    id: 'story-shy-singer',
    title: 'Leo’s Song',
    emoji: '🎤',
    tier: 2,
    lines: [
      'Leo’s legs shook as he stood up to sing.',
      'He found his mom in the crowd.',
      'She smiled, and he sang out loud.'
    ],
    question: 'What helped Leo sing?',
    answers: [
      { text: 'Seeing his mom', correct: true },
      { text: 'A glass of water', correct: false },
      { text: 'A new song', correct: false }
    ]
  },
  {
    id: 'story-garden-worm',
    title: 'The Helpful Worm',
    emoji: '🪱',
    tier: 2,
    lines: [
      '“Yuck, a worm!” said Pip.',
      '“Worms are good for our garden,” said Luna.',
      'Pip put it back in the soil with care.'
    ],
    question: 'How did Pip change?',
    answers: [
      { text: 'He began to like the worm', correct: true },
      { text: 'He got mad at Luna', correct: false },
      { text: 'He quit the garden', correct: false }
    ]
  },
  {
    id: 'story-broken-cup',
    title: 'The Broken Cup',
    emoji: '☕',
    tier: 2,
    lines: [
      'Ana dropped Mom’s best cup.',
      'She could hide it, but she told the truth.',
      'Mom hugged her and got the broom.'
    ],
    question: 'How was Ana honest?',
    answers: [
      { text: 'She said what she did', correct: true },
      { text: 'She hid the cup', correct: false },
      { text: 'She blamed the cat', correct: false }
    ]
  },
  {
    id: 'story-sun-tea',
    title: 'The Lemonade Stand',
    emoji: '🍋',
    tier: 2,
    lines: [
      'It was the hottest day of the summer.',
      'Ben sold cold lemonade on his street.',
      'By noon, his jug was empty.'
    ],
    question: 'Why did he sell it all?',
    answers: [
      { text: 'People were hot and thirsty', correct: true },
      { text: 'He gave it to the dog', correct: false },
      { text: 'It spilled', correct: false }
    ]
  },
  {
    id: 'story-bus-help',
    title: 'A Kind Boy',
    emoji: '👵',
    tier: 2,
    lines: [
      'The bus was full, and an old woman got on.',
      'Omar stood up from his seat.',
      '“Please sit here,” he said.'
    ],
    question: 'What did Omar give up?',
    answers: [
      { text: 'His seat', correct: true },
      { text: 'His bus ticket', correct: false },
      { text: 'His lunch', correct: false }
    ]
  },
  {
    id: 'story-night-sound',
    title: 'Who Is There?',
    emoji: '🌙',
    tier: 2,
    lines: [
      'Kim heard a strange sound in the night.',
      '“Whoo, whoo!” it went.',
      'She looked out and saw two big eyes in the tree.'
    ],
    question: 'What made the sound?',
    answers: [
      { text: 'An owl', correct: true },
      { text: 'A train', correct: false },
      { text: 'Her brother', correct: false }
    ]
  },
  {
    id: 'story-paint-sun',
    title: 'The Yellow Crayon',
    emoji: '🖍️',
    tier: 2,
    lines: [
      'Pip wanted to draw the sun.',
      'His yellow crayon was too short to hold.',
      'Luna gave him hers.'
    ],
    question: 'Why did Pip need Luna’s crayon?',
    answers: [
      { text: 'His was all used up', correct: true },
      { text: 'He lost his paper', correct: false },
      { text: 'He hates yellow', correct: false }
    ]
  },
  {
    id: 'story-big-sister',
    title: 'Big Sister Mia',
    emoji: '👶',
    tier: 2,
    lines: [
      'The baby would not stop crying.',
      'Mia made a silly face at him.',
      'The baby laughed and laughed.'
    ],
    question: 'What stopped the baby’s crying?',
    answers: [
      { text: 'Mia made him laugh', correct: true },
      { text: 'He ate his lunch', correct: false },
      { text: 'Dad turned on the TV', correct: false }
    ]
  },
  {
    id: 'story-lost-mall',
    title: 'Lost in the Store',
    emoji: '🏬',
    tier: 2,
    lines: [
      'Sam could not see his dad in the big store.',
      'He told a worker his name.',
      'Soon he heard Dad call for him.'
    ],
    question: 'What was the smart thing Sam did?',
    answers: [
      { text: 'He asked for help', correct: true },
      { text: 'He ran outside', correct: false },
      { text: 'He hid behind the coats', correct: false }
    ]
  },
  {
    id: 'story-flat-tire',
    title: 'The Flat Tire',
    emoji: '🚲',
    tier: 2,
    lines: [
      'Rosa’s bike tire was flat.',
      'Her uncle showed her how to fix it.',
      'The next time, she did it by herself.'
    ],
    question: 'What did Rosa learn?',
    answers: [
      { text: 'To take care of her own bike', correct: true },
      { text: 'How to drive a car', correct: false },
      { text: 'How to swim', correct: false }
    ]
  },
  {
    id: 'story-two-mittens',
    title: 'Not a Match',
    emoji: '🧤',
    tier: 2,
    lines: [
      'Leo had one red mitten and one blue one.',
      '“They do not match!” said his sister.',
      '“But my hands are warm,” said Leo.'
    ],
    question: 'What does Leo think?',
    answers: [
      { text: 'Warm is what matters', correct: true },
      { text: 'He needs new boots', correct: false },
      { text: 'Red is a bad color', correct: false }
    ]
  },
  {
    id: 'story-squirrel-nut',
    title: 'Getting Ready',
    emoji: '🐿️',
    tier: 2,
    lines: [
      'All fall, Squirrel hid nuts in the ground.',
      'Then the snow came down.',
      'Squirrel dug up a nut and ate it.'
    ],
    question: 'Why did Squirrel hide the nuts?',
    answers: [
      { text: 'To have food in winter', correct: true },
      { text: 'To trick the birds', correct: false },
      { text: 'To grow a tree', correct: false }
    ]
  },
  {
    id: 'story-camp-tent',
    title: 'Camping in the Yard',
    emoji: '⛺',
    tier: 2,
    lines: [
      'Ben and Kim put up a tent in the yard.',
      'They heard a growl outside!',
      'It was only Ben’s dog, and he wanted to come in.'
    ],
    question: 'What was growling?',
    answers: [
      { text: 'A pet', correct: true },
      { text: 'A bear', correct: false },
      { text: 'The wind', correct: false }
    ]
  },
  {
    id: 'story-pen-pal',
    title: 'A Letter from Far Away',
    emoji: '✉️',
    tier: 2,
    lines: [
      'Ana wrote a letter to her cousin across the sea.',
      'She waited and waited.',
      'Today there was a letter with her name on it!'
    ],
    question: 'Who sent Ana the letter?',
    answers: [
      { text: 'Her cousin', correct: true },
      { text: 'Her teacher', correct: false },
      { text: 'The bus driver', correct: false }
    ]
  },
  {
    id: 'story-pancake-flip',
    title: 'Flip!',
    emoji: '🥞',
    tier: 2,
    lines: [
      'Dad tossed the pancake high in the air.',
      'It did not come down.',
      '“Look up, Dad!” said Mia.'
    ],
    question: 'Where was the pancake?',
    answers: [
      { text: 'On the ceiling', correct: true },
      { text: 'On Mia’s plate', correct: false },
      { text: 'In the pan', correct: false }
    ]
  },
  // ---- tier 3 ----
  {
    id: 'story-class-garden',
    title: 'The Class Garden',
    emoji: '🍅',
    tier: 3,
    lines: [
      'Our class planted tomatoes behind the school in the spring.',
      'We pulled the weeds and took turns with the hose, even on hot days.',
      'In the fall, the cook used our tomatoes to make sauce for everyone.'
    ],
    question: 'What did all that work lead to?',
    answers: [
      { text: 'Food the whole school could share', correct: true },
      { text: 'A new school building', correct: false },
      { text: 'A prize from the mayor', correct: false }
    ]
  },
  {
    id: 'story-new-language',
    title: 'A New Word Every Day',
    emoji: '👋',
    tier: 3,
    lines: [
      'When Omar came to our school, he did not know much English.',
      'Each day at lunch, I taught him one word and he taught me one in Arabic.',
      'Now we can tell each other jokes in both.'
    ],
    question: 'How did the two boys help each other?',
    answers: [
      { text: 'Each one was a teacher', correct: true },
      { text: 'They did the same homework', correct: false },
      { text: 'They traded their lunches', correct: false }
    ]
  },
  {
    id: 'story-power-out',
    title: 'The Night the Lights Went Out',
    emoji: '🕯️',
    tier: 3,
    lines: [
      'A storm knocked out the power, so there was no TV and no tablet.',
      'Mom lit candles, and we played cards on the rug until bedtime.',
      'When the lights came back on, we asked if we could turn them off again.'
    ],
    question: 'Why did they want the lights off again?',
    answers: [
      { text: 'They had enjoyed the evening', correct: true },
      { text: 'They were afraid of the TV', correct: false },
      { text: 'They wanted to save the candles', correct: false }
    ]
  },
  {
    id: 'story-library-fine',
    title: 'The Late Book',
    emoji: '📕',
    tier: 3,
    lines: [
      'Rosa found a library book under her bed, and it was three weeks late.',
      'She was afraid the librarian would be angry, but she took it back anyway.',
      '“Thank you for being honest,” he said, and he helped her pick a new one.'
    ],
    question: 'What was brave about Rosa?',
    answers: [
      { text: 'She went even though she was nervous', correct: true },
      { text: 'She met a big dog', correct: false },
      { text: 'She slept without a light', correct: false }
    ]
  },
  {
    id: 'story-old-dog',
    title: 'The Oldest Dog',
    emoji: '🐕',
    tier: 3,
    lines: [
      'At the shelter, everyone stopped to pet the playful puppies.',
      'Ben walked past them to a gray old dog who sat alone in the corner.',
      '“You look like you need a friend,” he said, and he took him home.'
    ],
    question: 'Why did Ben choose the old dog?',
    answers: [
      { text: 'No one else was giving him attention', correct: true },
      { text: 'Puppies cost too much', correct: false },
      { text: 'He could do the most tricks', correct: false }
    ]
  },
  {
    id: 'story-sun-shadow',
    title: 'The Shadow Game',
    emoji: '☀️',
    tier: 3,
    lines: [
      'In the morning, Leo’s shadow was longer than his dad.',
      'At lunch he looked for it again, and it was a tiny puddle by his feet.',
      '“Wait until the end of the day,” said Dad, “and it will grow back.”'
    ],
    question: 'What will Leo see that evening?',
    answers: [
      { text: 'A long shadow', correct: true },
      { text: 'No shadow at all', correct: false },
      { text: 'Two shadows', correct: false }
    ]
  },
  {
    id: 'story-soccer-goalie',
    title: 'Kim in the Goal',
    emoji: '🥅',
    tier: 3,
    lines: [
      'Kim let in three goals in her first game, and she wanted to quit.',
      'Her coach stayed late and helped her practice every day that week.',
      'In the next game, only one ball got past her.'
    ],
    question: 'How do we know the practice worked?',
    answers: [
      { text: 'She stopped more shots', correct: true },
      { text: 'She quit the team', correct: false },
      { text: 'Her coach went home early', correct: false }
    ]
  },
  {
    id: 'story-bird-feeder',
    title: 'Lunch for the Birds',
    emoji: '🐦',
    tier: 3,
    lines: [
      'Mia hung a feeder outside, but the squirrels ate all the seeds.',
      'She put a slippery pole under it, and they slid right back down.',
      'Now the birds eat in peace, and the squirrels just stare.'
    ],
    question: 'What problem did the pole solve?',
    answers: [
      { text: 'The squirrels could not climb up', correct: true },
      { text: 'The birds could not fly', correct: false },
      { text: 'The seeds were too wet', correct: false }
    ]
  },
  {
    id: 'story-grandma-quilt',
    title: 'Grandma’s Quilt',
    emoji: '🧵',
    tier: 3,
    lines: [
      'Grandma’s quilt is made of many small squares of cloth.',
      'One is from Dad’s baby blanket, and one is from my first shirt.',
      'When I sleep under it, it feels like the whole family is there.'
    ],
    question: 'Why is the quilt so special?',
    answers: [
      { text: 'Each square holds a memory', correct: true },
      { text: 'It came from a fancy store', correct: false },
      { text: 'It is the biggest one in town', correct: false }
    ]
  },
  {
    id: 'story-wrong-bus',
    title: 'The Wrong Bus',
    emoji: '🚌',
    tier: 3,
    lines: [
      'Sam was busy with his game and got on the wrong bus.',
      'When he looked up, he did not know any of the streets.',
      'The driver called his mom, and now Sam always checks the number first.'
    ],
    question: 'What lesson did Sam learn?',
    answers: [
      { text: 'To pay attention', correct: true },
      { text: 'To walk to school', correct: false },
      { text: 'To never talk to drivers', correct: false }
    ]
  },
  {
    id: 'story-recycle-robot',
    title: 'The Junk Robot',
    emoji: '🤖',
    tier: 3,
    lines: [
      'Ana kept old boxes, bottle caps and a broken clock under her desk.',
      'Her brother said it was only trash.',
      'On Friday her robot won first prize, and he asked her to teach him.'
    ],
    question: 'How did her brother’s mind change?',
    answers: [
      { text: 'He saw what she could make', correct: true },
      { text: 'He won a prize too', correct: false },
      { text: 'He threw the robot away', correct: false }
    ]
  },
  {
    id: 'story-two-wolves-moon',
    title: 'The Moon in the Pond',
    emoji: '🌕',
    tier: 3,
    lines: [
      'A young fox saw the round moon in the pond and thought it was cheese.',
      'He leaned over to grab it, and he fell in with a splash.',
      'When he climbed out, he saw the real moon laughing down from the sky.'
    ],
    question: 'What did the fox really see in the water?',
    answers: [
      { text: 'A reflection', correct: true },
      { text: 'A big fish', correct: false },
      { text: 'A wheel of cheese', correct: false }
    ]
  },
  {
    id: 'story-lost-teddy',
    title: 'Teddy Takes a Trip',
    emoji: '🧸',
    tier: 3,
    lines: [
      'Rosa left her teddy bear on the train, and she cried all night.',
      'The next week, a box came with Teddy and some photos inside.',
      'A train worker had taken his picture in every city along the way.'
    ],
    question: 'What was the train worker like?',
    answers: [
      { text: 'Kind and playful', correct: true },
      { text: 'Mean and lazy', correct: false },
      { text: 'Sad and lonely', correct: false }
    ]
  },
  {
    id: 'story-market-math',
    title: 'A Trip to the Market',
    emoji: '🍎',
    tier: 3,
    lines: [
      'Dad gave Omar five dollars to buy apples for a pie.',
      'The apples cost four dollars, and Omar saw some candy for one dollar.',
      'He thought about it, and then he brought the dollar back to Dad.'
    ],
    question: 'What did Omar decide?',
    answers: [
      { text: 'Not to buy the candy', correct: true },
      { text: 'To buy more apples', correct: false },
      { text: 'To make the pie himself', correct: false }
    ]
  },
  {
    id: 'story-whale-watch',
    title: 'The Whale Watch',
    emoji: '🐋',
    tier: 3,
    lines: [
      'We stood on the boat for two hours and saw only waves.',
      'People began to pack up their cameras and sit down.',
      'Just then a huge tail rose out of the sea, and everyone gasped.'
    ],
    question: 'Why did people pack up?',
    answers: [
      { text: 'They had given up on seeing a whale', correct: true },
      { text: 'The boat was sinking', correct: false },
      { text: 'They had taken enough photos', correct: false }
    ]
  },
  {
    id: 'story-stage-fright',
    title: 'The Tree in the Play',
    emoji: '🎭',
    tier: 3,
    lines: [
      'Ben wanted to be the king in the play, but he got the part of a tree.',
      'On the big night, the king forgot what to say next.',
      'The tree whispered the words, and the show went on.'
    ],
    question: 'How did Ben save the show?',
    answers: [
      { text: 'He helped the king remember', correct: true },
      { text: 'He became the new king', correct: false },
      { text: 'He turned off the lights', correct: false }
    ]
  },
  {
    id: 'story-desert-flower',
    title: 'The Sleeping Desert',
    emoji: '🌵',
    tier: 3,
    lines: [
      'For months, the desert looked brown and empty.',
      'Then it rained for two days, and seeds woke up under the sand.',
      'By the next week, the ground was covered with flowers.'
    ],
    question: 'What were the seeds waiting for?',
    answers: [
      { text: 'Water', correct: true },
      { text: 'Snow', correct: false },
      { text: 'Darkness', correct: false }
    ]
  },
  {
    id: 'story-clean-river',
    title: 'Saturday at the River',
    emoji: '🗑️',
    tier: 3,
    lines: [
      'The river near our house was full of cans and old bags.',
      'Every Saturday, my aunt and I filled two sacks with trash.',
      'At first we were alone, but by summer the whole street came to help.'
    ],
    question: 'What happened as time went by?',
    answers: [
      { text: 'More and more people joined in', correct: true },
      { text: 'The river dried up', correct: false },
      { text: 'They stopped going', correct: false }
    ]
  },
  {
    id: 'story-music-next-door',
    title: 'The Music Next Door',
    emoji: '🎻',
    tier: 3,
    lines: [
      'Kim could hear someone play the violin through her wall each night.',
      'One evening it was quiet, so she knocked to see if all was well.',
      'Her neighbor had a cold, and he was happy that someone had noticed.'
    ],
    question: 'Why did Kim knock on the door?',
    answers: [
      { text: 'She was worried about her neighbor', correct: true },
      { text: 'The music was too loud', correct: false },
      { text: 'She wanted to borrow a violin', correct: false }
    ]
  },
  {
    id: 'story-bread-share',
    title: 'The Last Loaf',
    emoji: '🥖',
    tier: 3,
    lines: [
      'There was one loaf left at the bakery, and two people reached for it.',
      'The baker looked at them and picked up his knife.',
      'He cut it down the middle, and both of them went home with some.'
    ],
    question: 'How did the baker solve the problem?',
    answers: [
      { text: 'He gave each person half', correct: true },
      { text: 'He baked another one', correct: false },
      { text: 'He kept it for himself', correct: false }
    ]
  },
  {
    id: 'story-snail-mail',
    title: 'The Slow Messenger',
    emoji: '🐌',
    tier: 3,
    lines: [
      'The animals laughed when Snail said he would carry the letter.',
      'Rabbit had lost the last one because he ran so fast that it blew away.',
      'Snail took all day, but the letter got there clean and dry.'
    ],
    question: 'Why was Snail a good choice?',
    answers: [
      { text: 'He was careful', correct: true },
      { text: 'He was fast', correct: false },
      { text: 'He could read', correct: false }
    ]
  },
  {
    id: 'story-first-snow',
    title: 'Sugar on the Cars',
    emoji: '🚗',
    tier: 3,
    lines: [
      'Luis had moved from a place where it was hot all year.',
      'One morning he looked out and thought someone had spilled sugar on the cars.',
      'His sister laughed, gave him a hat, and pulled him outside to touch it.'
    ],
    question: 'What was on the cars?',
    answers: [
      { text: 'Snow', correct: true },
      { text: 'Sugar', correct: false },
      { text: 'White paint', correct: false }
    ]
  },
  {
    id: 'story-kitchen-helper',
    title: 'The Secret Ingredient',
    emoji: '🍲',
    tier: 3,
    lines: [
      'Pip’s soup tasted like plain hot water, and he almost poured it out.',
      'Luna let it cook longer and added salt, an onion and some herbs.',
      'Pip took one sip and then asked for three bowls.'
    ],
    question: 'How did Pip feel about the soup at the end?',
    answers: [
      { text: 'He loved it', correct: true },
      { text: 'He was still not happy', correct: false },
      { text: 'He thought it was too cold', correct: false }
    ]
  },
  {
    id: 'story-star-map',
    title: 'Pip Finds the North Star',
    emoji: '🔭',
    tier: 3,
    lines: [
      'Pip looked through the telescope, but all the stars looked the same to him.',
      'Luna showed him how two stars in the Big Dipper point to the North Star.',
      'Now he can find it from his own window without any help.'
    ],
    question: 'What can Pip do now?',
    answers: [
      { text: 'Spot that star all alone', correct: true },
      { text: 'Build a telescope', correct: false },
      { text: 'Fly to the Big Dipper', correct: false }
    ]
  },
];
