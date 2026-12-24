// Boat Race's passages, Level 1 (3rd grade): finding the main idea (GAME-10a,
// GAME-10b). Level 2 (4th grade) is in mainIdeaLevel2.ts (GAME-10d).
//
// Each passage is one short nonfiction paragraph about something children
// know (animals, plants, weather, food, school, sports, helpers, places), with
// two questions: what it's mostly about, and its best title. Each question has
// four choices: the right one, and three wrong ones of set kinds, so Luna's
// line for a wrong one can say what was wrong with it:
//   - detail: one small part the passage does say (too small);
//   - big: a topic much bigger than the passage (too big);
//   - notSaid: something the passage never talks about.
// The passage shows no title: its title is one of the answers.
//
// For the other two questions (GAME-10b), each passage also has:
//   - mainIdea: its main idea as a whole sentence, shown in a box over
//     "Which 2 details support it?";
//   - offTopic: a sentence about something else entirely, which Boat Race
//     puts into the passage for "Find the one that doesn't belong";
//   - near: a sentence about the same subject that doesn't tell more about
//     this main idea, a wrong pick among the supporting details.
// Neither offTopic nor near is ever one of the passage's own sentences.
//
// Every sentence and choice is a `{ text }` part or a `text` field, so Luna
// reads it from a rendered clip ("Read it to me"): the voice render finds
// each one. Write apostrophes as ’ in a sentence, or leave them out.
//
// The writing (GAME.md, "Decided (2026-12-01…)" and "Decided (Alex,
// 2026-12-08)"): plain, everyday sentences, true facts, kind, present tense
// where it can be (a past "read" is said "reed"); about Flesch-Kincaid 2.5 to
// 4.5, sentences averaging 11 words or fewer with none over 14, and at most
// one or two topic words, each explained in the passage itself (as "nectar"
// is). Every list has the comma before "and".
// .claude/skills/know-how/main-idea-check.mjs holds every passage to these
// rules, each level to its own numbers.

/** What a choice is: the right answer, or which kind of wrong one. */
export type MainIdeaKind = 'right' | 'detail' | 'big' | 'notSaid';

export interface MainIdeaChoice {
  text: string;
  kind: MainIdeaKind;
}

/** The two questions a passage's choices answer: what it's mostly about, and its best title. */
export type MainIdeaAsk = 'about' | 'title';

export interface MainIdeaPassage {
  id: string;
  /** what it's about, drawn beside it: never one of its answers */
  emoji: string;
  /**
   * its sentences, each said by Luna on "Read it to me". `notDetail` marks
   * set-up that doesn't back up the main idea (a definition, the setting, a
   * tip): Supporting details never counts it as one of its two (GAME-10f)
   */
  lines: { text: string; notDetail?: true }[];
  /** "What is this mostly about?" */
  about: MainIdeaChoice[];
  /** "Which is the best title?" */
  title: MainIdeaChoice[];
  /** its main idea as a sentence, over "Which 2 details support it?" (GAME-10b) */
  mainIdea: { text: string };
  /** about something else entirely: the sentence that doesn't belong (GAME-10b) */
  offTopic: { text: string };
  /** the same subject, not this main idea: a wrong supporting detail (GAME-10b) */
  near: { text: string };
}

/** Each question, as it's shown and said. */
export const MAIN_IDEA_QUESTIONS: Record<MainIdeaAsk, { text: string }> = {
  about: { text: 'What is this mostly about?' },
  title: { text: 'Which is the best title?' }
};

export const MAIN_IDEA_PASSAGES: MainIdeaPassage[] = [
  {
    id: 'garden-bees',
    emoji: '🐝',
    lines: [
      { text: 'Bees are busy helpers in a garden.' },
      { text: 'They fly from flower to flower to drink a sweet juice called nectar.' },
      { text: 'As they move, they carry yellow pollen from one flower to the next.' },
      { text: 'The pollen helps the plants make fruit and seeds.' },
      { text: 'Without bees, we would have fewer apples, berries, and pumpkins.' }
    ],
    about: [
      { text: 'how bees help plants make fruit and seeds', kind: 'right' },
      { text: 'the yellow color of pollen', kind: 'detail' },
      { text: 'all the animals that live on a farm', kind: 'big' },
      { text: 'how to make honey at home', kind: 'notSaid' }
    ],
    title: [
      { text: 'Busy Garden Helpers', kind: 'right' },
      { text: 'Yellow Dust', kind: 'detail' },
      { text: 'All About Animals', kind: 'big' },
      { text: 'My Trip to the Zoo', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Bees help plants make fruit and seeds.' },
    offTopic: { text: 'A train can carry many people from one city to another.' },
    near: { text: 'Some bees can sting when they feel scared.' }
  },
  {
    id: 'turtle-nest',
    emoji: '🐢',
    lines: [
      { text: 'A mother sea turtle swims to a sandy beach.' },
      { text: 'At night, she digs a hole with her flippers.' },
      { text: 'She lays about a hundred eggs and covers them with sand.' },
      { text: 'Two months later, the babies hatch, or come out of their eggs.' },
      { text: 'They dig their way out and crawl to the ocean.' }
    ],
    about: [
      { text: 'how sea turtles lay eggs and hatch on a beach', kind: 'right' },
      { text: 'the flippers of a sea turtle', kind: 'detail' },
      { text: 'every animal that lives in the ocean', kind: 'big' },
      { text: 'what sea turtles like to eat', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Nest in the Sand', kind: 'right' },
      { text: 'Strong Flippers', kind: 'detail' },
      { text: 'Life in the Sea', kind: 'big' },
      { text: 'A Pet Turtle at Home', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Sea turtles lay eggs on a beach, where the babies hatch.' },
    offTopic: { text: 'A piano has black keys and white keys.' },
    near: { text: 'Sea turtles can stay underwater for a long time.' }
  },
  {
    id: 'why-sleep',
    emoji: '😴',
    lines: [
      { text: 'Sleep is very important for your body and your brain.' },
      { text: 'When you sleep, your body grows and fixes itself.' },
      { text: 'Your brain also sorts out the new things you learned.' },
      { text: 'Children your age need about ten hours of sleep each night.', notDetail: true },
      { text: 'A good night of sleep helps you feel happy and ready to learn.' }
    ],
    about: [
      { text: 'why sleep is good for your body and brain', kind: 'right' },
      { text: 'how many hours children sleep', kind: 'detail' },
      { text: 'everything you can do to stay healthy', kind: 'big' },
      { text: 'what children dream about at night', kind: 'notSaid' }
    ],
    title: [
      { text: 'Why We Need Sleep', kind: 'right' },
      { text: 'Ten Hours a Night', kind: 'detail' },
      { text: 'How to Be Healthy', kind: 'big' },
      { text: 'A Funny Dream', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Sleep is good for your body and your brain.' },
    offTopic: { text: 'Rabbits have long ears and soft fur.' },
    near: { text: 'Some children sleep with a teddy bear.' }
  },
  {
    id: 'rainbow',
    emoji: '🌈',
    lines: [
      { text: 'You can see a rainbow when the sun shines during the rain.' },
      { text: 'Sunlight looks white, but it is really made of many colors.' },
      { text: 'When sunlight goes through raindrops, the colors spread apart.' },
      { text: 'Then we see red, orange, yellow, green, blue, and purple in the sky.' },
      { text: 'To find a rainbow, stand with the sun behind you.', notDetail: true }
    ],
    about: [
      { text: 'how sunlight and rain make a rainbow', kind: 'right' },
      { text: 'where to stand to see a rainbow', kind: 'detail' },
      { text: 'the weather all around the world', kind: 'big' },
      { text: 'how to paint a rainbow with a brush', kind: 'notSaid' }
    ],
    title: [
      { text: 'How a Rainbow Is Made', kind: 'right' },
      { text: 'White Sunlight', kind: 'detail' },
      { text: 'All About Weather', kind: 'big' },
      { text: 'Painting a Rainbow', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Sunlight and rain work together to make a rainbow.' },
    offTopic: { text: 'Pancakes are a popular breakfast food.' },
    near: { text: 'Many children like to draw rainbows with crayons.' }
  },
  {
    id: 'wheat-bread',
    emoji: '🍞',
    lines: [
      { text: 'Most bread begins as a plant called wheat.' },
      { text: 'Farmers grow wheat in large, open fields.' },
      { text: 'Its seeds are crushed into a soft powder called flour.' },
      { text: 'Bakers mix the flour with water to make a soft dough.' },
      { text: 'Then they bake the dough in a hot oven.' },
      { text: 'Soon the kitchen is filled with a wonderful smell!', notDetail: true }
    ],
    about: [
      { text: 'how bread is made from wheat', kind: 'right' },
      { text: 'the hot oven that bakes the dough', kind: 'detail' },
      { text: 'foods people eat in every country', kind: 'big' },
      { text: 'how to make a sandwich for lunch', kind: 'notSaid' }
    ],
    title: [
      { text: 'From Wheat to Bread', kind: 'right' },
      { text: 'A Hot Oven', kind: 'detail' },
      { text: 'Food Around the World', kind: 'big' },
      { text: 'Packing a Lunch', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Bread is made from a plant called wheat.' },
    offTopic: { text: 'Many cities have tall buildings and busy streets.' },
    near: { text: 'Many people like bread with butter or jam.' }
  },
  {
    id: 'school-library',
    emoji: '📚',
    lines: [
      { text: 'A school library is a room full of books.' },
      { text: 'A librarian is the person who takes care of the books.', notDetail: true },
      { text: 'The librarian helps you find books about almost anything.' },
      { text: 'To borrow a book means to take it home for a short time.' },
      { text: 'Then you bring it back so other children can enjoy it too.' }
    ],
    about: [
      { text: 'how a school library shares books', kind: 'right' },
      { text: 'who takes care of the books', kind: 'detail' },
      { text: 'everything children do at school', kind: 'big' },
      { text: 'how to write your own book', kind: 'notSaid' }
    ],
    title: [
      { text: 'Books to Share', kind: 'right' },
      { text: 'Bring It Back', kind: 'detail' },
      { text: 'A Day at School', kind: 'big' },
      { text: 'How to Write a Story', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A school library shares its books with children.' },
    offTopic: { text: 'Dogs wag their tails when they feel happy.' },
    near: { text: 'Many school libraries have soft chairs and rugs.' }
  },
  {
    id: 'soccer',
    emoji: '⚽',
    lines: [
      { text: 'Soccer is a popular game played by two teams on a field.' },
      { text: 'Each team tries to kick the ball into the other goal.' },
      { text: 'Players use their feet, legs, and heads, but never their hands.' },
      { text: 'Only the goalie, who protects the goal, may catch the ball.' },
      { text: 'The team that scores the most goals wins the game.' }
    ],
    about: [
      { text: 'how the game of soccer is played', kind: 'right' },
      { text: 'what the goalie may do', kind: 'detail' },
      { text: 'every sport people play', kind: 'big' },
      { text: 'where to buy soccer shoes', kind: 'notSaid' }
    ],
    title: [
      { text: 'How to Play Soccer', kind: 'right' },
      { text: 'The Goalie', kind: 'detail' },
      { text: 'Sports Around the World', kind: 'big' },
      { text: 'New Soccer Shoes', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Soccer is a team game with a few simple rules.' },
    offTopic: { text: 'Many families eat dinner together at night.' },
    near: { text: 'In many countries, soccer is called football.' }
  },
  {
    id: 'firefighters',
    emoji: '🚒',
    lines: [
      { text: 'Firefighters are brave helpers in our town.' },
      { text: 'They put out fires with long hoses that spray water.' },
      { text: 'They wear heavy coats and helmets to stay safe from the heat.' },
      { text: 'Firefighters also help people after car crashes and other accidents.' },
      { text: 'They visit schools to teach children how to stay safe from fire.' }
    ],
    about: [
      { text: 'how firefighters help keep people safe', kind: 'right' },
      { text: 'the helmets that firefighters wear', kind: 'detail' },
      { text: 'all the jobs people do in a town', kind: 'big' },
      { text: 'how a fire truck is built', kind: 'notSaid' }
    ],
    title: [
      { text: 'Brave Firefighters', kind: 'right' },
      { text: 'Heavy Helmets', kind: 'detail' },
      { text: 'Jobs in Our Town', kind: 'big' },
      { text: 'Building a Fire Truck', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Firefighters work hard to keep people safe.' },
    offTopic: { text: 'Some airplanes fly high above the clouds.' },
    near: { text: 'Firefighters often cook meals together at the fire station.' }
  },
  {
    id: 'desert',
    emoji: '🌵',
    lines: [
      { text: 'A desert is a place that gets very little rain.' },
      { text: 'Many deserts are hot in the day and cold at night.', notDetail: true },
      { text: 'Plants like the cactus store water inside their thick stems.' },
      { text: 'Many desert animals sleep in the day when it is hot.' },
      { text: 'They come out at night to look for food.' }
    ],
    about: [
      { text: 'how plants and animals live in a dry desert', kind: 'right' },
      { text: 'the thick stems of a cactus', kind: 'detail' },
      { text: 'every kind of place on Earth', kind: 'big' },
      { text: 'how people build houses in the desert', kind: 'notSaid' }
    ],
    title: [
      { text: 'Life in a Dry Land', kind: 'right' },
      { text: 'Cold Nights', kind: 'detail' },
      { text: 'Places Around the World', kind: 'big' },
      { text: 'Camping with My Family', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Plants and animals have ways to live in the dry desert.' },
    offTopic: { text: 'Many children like to ride bikes in the park.' },
    near: { text: 'Some deserts have tall hills of sand.' }
  },
  {
    id: 'penguins',
    emoji: '🐧',
    lines: [
      { text: 'Penguins are birds, but they cannot fly.' },
      { text: 'Instead, they are very good swimmers.' },
      { text: 'Their wings work like flippers to push them through the water.' },
      { text: 'Penguins dive deep in the ocean to catch fish to eat.' },
      { text: 'On land, they waddle, or walk from side to side.', notDetail: true }
    ],
    about: [
      { text: 'how penguins are birds that swim', kind: 'right' },
      { text: 'the way penguins walk on land', kind: 'detail' },
      { text: 'every kind of bird in the world', kind: 'big' },
      { text: 'where penguins build their nests', kind: 'notSaid' }
    ],
    title: [
      { text: 'Birds That Swim', kind: 'right' },
      { text: 'Waddle, Waddle', kind: 'detail' },
      { text: 'All About Birds', kind: 'big' },
      { text: 'Baby Penguins', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Penguins are birds that cannot fly, but they swim very well.' },
    offTopic: { text: 'Birthday parties often have cake and balloons.' },
    near: { text: 'Some penguins keep their eggs warm on their feet.' }
  },
  {
    id: 'seed-grows',
    emoji: '🌱',
    lines: [
      { text: 'A seed holds a tiny baby plant inside it.' },
      { text: 'To grow, it needs water, warm soil, and air.' },
      { text: 'First, a little root travels down into the dirt.' },
      { text: 'Next, a green stem pushes upward toward the light.' },
      { text: 'Finally, leaves open and use sunlight to make food.' }
    ],
    about: [
      { text: 'how a seed grows into a plant', kind: 'right' },
      { text: 'the root that grows into the dirt', kind: 'detail' },
      { text: 'all the plants on Earth', kind: 'big' },
      { text: 'how to pick flowers in a garden', kind: 'notSaid' }
    ],
    title: [
      { text: 'From Seed to Plant', kind: 'right' },
      { text: 'A Small Root', kind: 'detail' },
      { text: 'The World of Plants', kind: 'big' },
      { text: 'Picking Flowers', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A tiny seed can grow into a whole plant.' },
    offTopic: { text: 'Cats use their whiskers to feel things around them.' },
    near: { text: 'Some people eat sunflower seeds as a snack.' }
  },
  {
    id: 'thunderstorm',
    emoji: '⛈️',
    lines: [
      { text: 'A thunderstorm is a storm with lightning and thunder.' },
      { text: 'Lightning is a giant spark of electricity in the sky.' },
      { text: 'Thunder is the loud sound that lightning makes.' },
      { text: 'When you hear thunder, go inside a building or a car.' },
      { text: 'Stay inside until the storm is over.' }
    ],
    about: [
      { text: 'what a thunderstorm is and how to stay safe', kind: 'right' },
      { text: 'the sound that lightning makes', kind: 'detail' },
      { text: 'every kind of weather', kind: 'big' },
      { text: 'how clouds are made', kind: 'notSaid' }
    ],
    title: [
      { text: 'Safe in a Storm', kind: 'right' },
      { text: 'A Loud Sound', kind: 'detail' },
      { text: 'Weather Around the World', kind: 'big' },
      { text: 'A Sunny Beach Day', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A thunderstorm has lightning and thunder, so stay safe inside.' },
    offTopic: { text: 'Grandparents often share stories from when they were young.' },
    near: { text: 'After a thunderstorm, the air often smells fresh.' }
  },
  {
    id: 'eat-colors',
    emoji: '🥕',
    lines: [
      { text: 'Fruits and vegetables come in many colors.' },
      { text: 'Red tomatoes, orange carrots, and green beans are all good for you.' },
      { text: 'Each color gives your body different things it needs.' },
      { text: 'Some help your eyes, and some help your heart stay strong.' },
      { text: 'That is why it is smart to eat many colors every day.' }
    ],
    about: [
      { text: 'why it is good to eat fruits and vegetables of many colors', kind: 'right' },
      { text: 'the color of carrots', kind: 'detail' },
      { text: 'all the food in a grocery store', kind: 'big' },
      { text: 'how to cook green beans', kind: 'notSaid' }
    ],
    title: [
      { text: 'Eat a Rainbow', kind: 'right' },
      { text: 'Orange Carrots', kind: 'detail' },
      { text: 'All About Food', kind: 'big' },
      { text: 'Sweet Desserts', kind: 'notSaid' }
    ],
    mainIdea: { text: 'It is good to eat fruits and vegetables of many colors.' },
    offTopic: { text: 'The wind can blow a kite high into the sky.' },
    near: { text: 'Apples grow on trees, and carrots grow under the ground.' }
  },
  {
    id: 'school-bus',
    emoji: '🚌',
    lines: [
      { text: 'Many children ride a big yellow bus to school.' },
      { text: 'The bus driver works hard to keep everyone safe.' },
      { text: 'Riders stay in their seats and talk in quiet voices.' },
      { text: 'This helps the driver watch the road.' },
      { text: 'At each stop, the driver makes sure it is safe to get off.' }
    ],
    about: [
      { text: 'how a school bus ride stays safe', kind: 'right' },
      { text: 'the yellow color of the bus', kind: 'detail' },
      { text: 'all the ways people travel', kind: 'big' },
      { text: 'how to drive a car', kind: 'notSaid' }
    ],
    title: [
      { text: 'Safe on the Bus', kind: 'right' },
      { text: 'Quiet Voices', kind: 'detail' },
      { text: 'Ways to Travel', kind: 'big' },
      { text: 'Learning to Drive', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Everyone works together to keep a school bus ride safe.' },
    offTopic: { text: 'The moon goes around the Earth about once a month.' },
    near: { text: 'Some children have a long bus ride to school.' }
  },
  {
    id: 'basketball',
    emoji: '🏀',
    lines: [
      { text: 'Basketball is a game where players throw a ball through a hoop.' },
      { text: 'The hoop is a metal ring that hangs high above the floor.' },
      { text: 'Players bounce the ball as they move, and this is called dribbling.' },
      { text: 'They pass the ball to teammates to get close to the hoop.' },
      { text: 'Each basket gives the team points.' }
    ],
    about: [
      { text: 'how the game of basketball is played', kind: 'right' },
      { text: 'what the hoop is made of', kind: 'detail' },
      { text: 'all the games children play', kind: 'big' },
      { text: 'how to make a team shirt', kind: 'notSaid' }
    ],
    title: [
      { text: 'Shoot for the Hoop', kind: 'right' },
      { text: 'A Metal Ring', kind: 'detail' },
      { text: 'Games for Everyone', kind: 'big' },
      { text: 'A New Team Shirt', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Basketball is a team game played with a ball and a hoop.' },
    offTopic: { text: 'Horses like to eat grass and hay.' },
    near: { text: 'Many people like to watch basketball games on TV.' }
  },
  {
    id: 'mail-carriers',
    emoji: '📬',
    lines: [
      { text: 'Mail carriers deliver, or bring, letters and packages to our homes.' },
      { text: 'Every morning, they collect the mail at the post office.' },
      { text: 'Some walk from house to house, and others drive small trucks.' },
      { text: 'They work in rain, snow, and hot summer weather.' },
      { text: 'Because of them, a birthday card from far away can reach you.' }
    ],
    about: [
      { text: 'how mail carriers bring us our mail', kind: 'right' },
      { text: 'the small trucks some carriers drive', kind: 'detail' },
      { text: 'the jobs that grown-ups do', kind: 'big' },
      { text: 'how to write a letter to a friend', kind: 'notSaid' }
    ],
    title: [
      { text: 'Here Comes the Mail', kind: 'right' },
      { text: 'Small Trucks', kind: 'detail' },
      { text: 'People at Work', kind: 'big' },
      { text: 'Writing to a Friend', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Mail carriers work hard to bring us our mail.' },
    offTopic: { text: 'A puzzle has many pieces that fit together.' },
    near: { text: 'Many mail carriers wear a blue uniform.' }
  },
  {
    id: 'rain-forest',
    emoji: '🌳',
    lines: [
      { text: 'A rain forest is a thick forest that gets lots of rain.' },
      { text: 'Many rain forests are warm all year long.', notDetail: true },
      { text: 'More kinds of plants and animals live there than anywhere else on land.' },
      { text: 'Monkeys swing in the trees, and colorful birds fly above.' },
      { text: 'Frogs, snakes, and insects hide in the leaves below.' }
    ],
    about: [
      { text: 'the many plants and animals in a rain forest', kind: 'right' },
      { text: 'monkeys swinging in the trees', kind: 'detail' },
      { text: 'all the forests on Earth', kind: 'big' },
      { text: 'how to grow a tree at home', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Forest Full of Life', kind: 'right' },
      { text: 'Swinging Monkeys', kind: 'detail' },
      { text: 'Forests of the World', kind: 'big' },
      { text: 'Planting a Tree', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Many kinds of plants and animals live in a rain forest.' },
    offTopic: { text: 'A clock helps us know what time it is.' },
    near: { text: 'In some rain forests, it rains almost every day.' }
  },
  {
    id: 'elephant-trunk',
    emoji: '🐘',
    lines: [
      { text: 'Elephants are the biggest animals that live on land.' },
      { text: 'Their long nose is called a trunk.', notDetail: true },
      { text: 'An elephant uses its trunk like a hand to pick up food.' },
      { text: 'It sucks up water with its trunk to drink or spray itself.' },
      { text: 'A trunk can even give a friendly hug to another elephant.' }
    ],
    about: [
      { text: 'the many ways elephants use their trunks', kind: 'right' },
      { text: 'how an elephant sprays water', kind: 'detail' },
      { text: 'the lives of wild animals', kind: 'big' },
      { text: 'how long elephants live', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Very Useful Nose', kind: 'right' },
      { text: 'A Water Spray', kind: 'detail' },
      { text: 'Animals of the World', kind: 'big' },
      { text: 'How Elephants Sleep', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Elephants use their trunks in many ways.' },
    offTopic: { text: 'At recess, children play outside with their friends.' },
    near: { text: 'Elephants have big ears that help them stay cool.' }
  },
  {
    id: 'butterfly',
    emoji: '🦋',
    lines: [
      { text: 'A butterfly changes a lot as it grows.' },
      { text: 'It starts as a tiny egg on a leaf.' },
      { text: 'A caterpillar comes out of the egg and eats lots of leaves.' },
      { text: 'Then it makes a hard case called a chrysalis around itself.' },
      { text: 'Inside, it changes, and a butterfly comes out with new wings.' }
    ],
    about: [
      { text: 'how a caterpillar becomes a butterfly', kind: 'right' },
      { text: 'the leaves that caterpillars eat', kind: 'detail' },
      { text: 'all the bugs in a garden', kind: 'big' },
      { text: 'how butterflies find flowers', kind: 'notSaid' }
    ],
    title: [
      { text: 'From Egg to Wings', kind: 'right' },
      { text: 'Lots of Leaves', kind: 'detail' },
      { text: 'Bugs All Around Us', kind: 'big' },
      { text: 'Flying South for Winter', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A caterpillar changes into a butterfly as it grows.' },
    offTopic: { text: 'Glasses help some people see more clearly.' },
    near: { text: 'Butterflies like to drink sweet juice from flowers.' }
  },
  {
    id: 'snowflakes',
    emoji: '❄️',
    lines: [
      { text: 'Snow forms high up in cold clouds.' },
      { text: 'Tiny drops of water freeze into bits of ice.' },
      { text: 'The bits of ice grow into snowflakes.' },
      { text: 'Every snowflake has six sides or six arms.', notDetail: true },
      { text: 'When they get heavy, they fall softly to the ground.', notDetail: true }
    ],
    about: [
      { text: 'how snowflakes are made', kind: 'right' },
      { text: 'the six arms of a snowflake', kind: 'detail' },
      { text: 'the four seasons of the year', kind: 'big' },
      { text: 'how to build a snowman', kind: 'notSaid' }
    ],
    title: [
      { text: 'How Snow Is Made', kind: 'right' },
      { text: 'Six Arms', kind: 'detail' },
      { text: 'The Four Seasons', kind: 'big' },
      { text: 'Building a Snowman', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Snowflakes are made when water freezes high in the clouds.' },
    offTopic: { text: 'Teachers write on the board to help children learn.' },
    near: { text: 'Many children like to play in the snow.' }
  },
  {
    id: 'beaver-dam',
    emoji: '🦫',
    lines: [
      { text: 'Beavers are great builders.' },
      { text: 'They cut down small trees with their strong front teeth.' },
      { text: 'Then they pile up sticks, mud, and stones across a stream.' },
      { text: 'This wall is called a dam, and it holds back the water.' },
      { text: 'Soon there is a deep pond where the beavers can live safely.' }
    ],
    about: [
      { text: 'how beavers build a dam to make a pond', kind: 'right' },
      { text: 'the strong front teeth of a beaver', kind: 'detail' },
      { text: 'all the animals that live near water', kind: 'big' },
      { text: 'how beavers take care of their babies', kind: 'notSaid' }
    ],
    title: [
      { text: 'Builders in the Stream', kind: 'right' },
      { text: 'Sharp Front Teeth', kind: 'detail' },
      { text: 'Animals in the Wild', kind: 'big' },
      { text: 'A Beaver Learns to Swim', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Beavers build dams to make safe ponds to live in.' },
    offTopic: { text: 'My aunt likes to paint pictures of flowers.' },
    near: { text: 'A beaver has thick brown fur that keeps it warm.' }
  },
  {
    id: 'spider-web',
    emoji: '🕷️',
    lines: [
      { text: 'Many spiders spin webs to catch their food.' },
      { text: 'A spider makes thin, strong thread called silk inside its body.' },
      { text: 'It pulls the silk back and forth to build a web.' },
      { text: 'Some of the thread is sticky, so bugs get stuck in it.' },
      { text: 'The spider feels the web shake and runs to its meal.' }
    ],
    about: [
      { text: 'how spiders use webs to catch food', kind: 'right' },
      { text: 'how some of the thread is sticky', kind: 'detail' },
      { text: 'all the bugs in the world', kind: 'big' },
      { text: 'how many eyes a spider has', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Sticky Trap', kind: 'right' },
      { text: 'Back and Forth', kind: 'detail' },
      { text: 'The World of Bugs', kind: 'big' },
      { text: 'Counting Spider Eyes', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Spiders spin webs to catch food.' },
    offTopic: { text: 'The baker puts warm bread on the shelf each morning.' },
    near: { text: 'Spiders have eight legs, but insects have only six.' }
  },
  {
    id: 'giraffe-neck',
    emoji: '🦒',
    lines: [
      { text: 'A giraffe is the tallest animal on land.' },
      { text: 'Its long neck helps it in many ways.' },
      { text: 'It can reach the green leaves at the top of a tree.' },
      { text: 'It can also look far away and see a lion coming.' },
      { text: 'Other animals watch the giraffes to know when to run.' }
    ],
    about: [
      { text: 'how a long neck helps a giraffe', kind: 'right' },
      { text: 'leaves at the top of a tree', kind: 'detail' },
      { text: 'every tall thing in the world', kind: 'big' },
      { text: 'where giraffes go to sleep', kind: 'notSaid' }
    ],
    title: [
      { text: 'The Help of a Long Neck', kind: 'right' },
      { text: 'Leaves Up High', kind: 'detail' },
      { text: 'Animals of the World', kind: 'big' },
      { text: 'Sleepy Giraffes', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A long neck helps a giraffe eat and stay safe.' },
    offTopic: { text: 'We mix red paint and white paint to make pink.' },
    near: { text: 'No two giraffes have the same pattern of spots.' }
  },
  {
    id: 'kangaroo-pouch',
    emoji: '🦘',
    lines: [
      { text: 'A baby kangaroo is called a joey.' },
      { text: 'When it is born, it is as small as a bean.' },
      { text: 'It crawls into a warm pocket on its mother’s belly, called a pouch.' },
      { text: 'There it drinks milk and grows for many months.' },
      { text: 'When it is big enough, the joey hops out to play.' }
    ],
    about: [
      { text: 'how a joey grows in its mother’s pouch', kind: 'right' },
      { text: 'how small a joey is when it is born', kind: 'detail' },
      { text: 'how all animals raise their babies', kind: 'big' },
      { text: 'how far a kangaroo can jump', kind: 'notSaid' }
    ],
    title: [
      { text: 'Safe in a Pouch', kind: 'right' },
      { text: 'As Small as a Bean', kind: 'detail' },
      { text: 'Animal Mothers', kind: 'big' },
      { text: 'The Longest Jump', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A joey grows in its mother’s warm pouch.' },
    offTopic: { text: 'The library is closed on some holidays.' },
    near: { text: 'A kangaroo uses its big tail to keep its balance.' }
  },
  {
    id: 'recycling',
    emoji: '♻️',
    lines: [
      { text: 'Old things can be made into new things.' },
      { text: 'This is called recycling.' },
      { text: 'People put paper, cans, and bottles in a special bin.' },
      { text: 'A truck takes them to a place where they are cleaned and sorted.' },
      { text: 'Then old paper becomes new paper, and old cans become new cans.' },
      { text: 'Recycling means there is less trash.' }
    ],
    about: [
      { text: 'how old things are recycled into new things', kind: 'right' },
      { text: 'a truck that picks up old cans', kind: 'detail' },
      { text: 'every way to help the Earth', kind: 'big' },
      { text: 'how to plant a tree at school', kind: 'notSaid' }
    ],
    title: [
      { text: 'Old Things Made New', kind: 'right' },
      { text: 'The Big Truck', kind: 'detail' },
      { text: 'Taking Care of the Earth', kind: 'big' },
      { text: 'Planting a Tree', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Recycling turns old things into new things.' },
    offTopic: { text: 'A horse can sleep while it is standing up.' },
    near: { text: 'Recycling bins are often blue or green.' }
  },
  {
    id: 'farmers-market',
    emoji: '🧺',
    lines: [
      { text: 'On Saturday, farmers bring their food to a market in town.' },
      { text: 'They set up tables with fresh corn, eggs, and berries.' },
      { text: 'Families walk around and choose what they want to buy.' },
      { text: 'They can ask the farmers how the food was grown.' },
      { text: 'The food is fresh because it comes from farms close by.' }
    ],
    about: [
      { text: 'how people buy fresh food from farmers at a market', kind: 'right' },
      { text: 'eggs on a table', kind: 'detail' },
      { text: 'all the jobs people do in a town', kind: 'big' },
      { text: 'how to cook corn for dinner', kind: 'notSaid' }
    ],
    title: [
      { text: 'Fresh Food in Town', kind: 'right' },
      { text: 'A Table of Eggs', kind: 'detail' },
      { text: 'Jobs in Our Town', kind: 'big' },
      { text: 'Corn for Dinner', kind: 'notSaid' }
    ],
    mainIdea: { text: 'At a market, people buy fresh food right from farmers.' },
    offTopic: { text: 'The moon looks round on some nights.' },
    near: { text: 'Some markets also have music for families to enjoy.' }
  },
  {
    id: 'bike-safety',
    emoji: '🚲',
    lines: [
      { text: 'Riding a bike is fun, but you need to stay safe.' },
      { text: 'Always wear a helmet to protect your head.' },
      { text: 'Wear bright colors so that drivers can easily see you.' },
      { text: 'Stop and look both ways before you cross a street.' },
      { text: 'Check that your brakes work before you ride.' }
    ],
    about: [
      { text: 'how to stay safe when you ride a bike', kind: 'right' },
      { text: 'wearing bright colors', kind: 'detail' },
      { text: 'all the ways people travel', kind: 'big' },
      { text: 'how to fix a flat tire', kind: 'notSaid' }
    ],
    title: [
      { text: 'Ride Safely', kind: 'right' },
      { text: 'Bright Colors', kind: 'detail' },
      { text: 'Ways to Travel', kind: 'big' },
      { text: 'Fixing a Flat Tire', kind: 'notSaid' }
    ],
    mainIdea: { text: 'There are many ways to stay safe on a bike.' },
    offTopic: { text: 'Butter melts when it gets warm.' },
    near: { text: 'Some bikes have a basket for carrying things.' }
  },
  {
    id: 'ant-teamwork',
    emoji: '🐜',
    lines: [
      { text: 'Ants are tiny, but they get a lot done by working together.' },
      { text: 'Some ants dig tunnels, and some take care of the babies.' },
      { text: 'Other ants go out to look for food.' },
      { text: 'When one ant finds food, it leaves a smell on the ground.' },
      { text: 'The other ants follow the smell and help carry the food home.' }
    ],
    about: [
      { text: 'how ants work together as a team', kind: 'right' },
      { text: 'how an ant leaves a smell on the ground', kind: 'detail' },
      { text: 'all the animals that live under the ground', kind: 'big' },
      { text: 'how to keep ants out of a kitchen', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Tiny Team', kind: 'right' },
      { text: 'Follow That Smell', kind: 'detail' },
      { text: 'Life Under the Ground', kind: 'big' },
      { text: 'Ants in the Kitchen', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Ants work together to get their jobs done.' },
    offTopic: { text: 'My grandfather keeps his old stamps in a box.' },
    near: { text: 'There are ants in almost every part of the world.' }
  },
  {
    id: 'lighthouse',
    emoji: '⚓',
    lines: [
      { text: 'A lighthouse is a tall tower that stands beside the sea.' },
      { text: 'It has a very powerful light at the top.' },
      { text: 'During the night or in heavy fog, sailors look for the light.' },
      { text: 'It is a warning that land and dangerous rocks are close.' },
      { text: 'Then the sailors can turn their ships away and stay safe.' }
    ],
    about: [
      { text: 'how a lighthouse helps keep ships safe', kind: 'right' },
      { text: 'how tall the tower is', kind: 'detail' },
      { text: 'all the ways people use the sea', kind: 'big' },
      { text: 'how to build a sand castle', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Light for Sailors', kind: 'right' },
      { text: 'A Tall Tower', kind: 'detail' },
      { text: 'All About the Sea', kind: 'big' },
      { text: 'Castles in the Sand', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A lighthouse helps ships stay safe near land.' },
    offTopic: { text: 'Rabbits like to eat fresh green grass.' },
    near: { text: 'Some people visit old lighthouses on vacation.' }
  },
  {
    id: 'making-friends',
    emoji: '👋',
    lines: [
      { text: 'It can be hard to be new at school.' },
      { text: 'You can help a new student feel welcome.' },
      { text: 'Say hello and tell them your name.' },
      { text: 'Show them where everyone eats lunch and where to play.' },
      { text: 'Invite them to join your game at recess.' },
      { text: 'Little acts of kindness can be the beginning of a new friendship.' }
    ],
    about: [
      { text: 'how to help a new student feel welcome', kind: 'right' },
      { text: 'where to eat lunch', kind: 'detail' },
      { text: 'everything that happens at school', kind: 'big' },
      { text: 'how to do your homework', kind: 'notSaid' }
    ],
    title: [
      { text: 'Welcome to Our School', kind: 'right' },
      { text: 'Time for Lunch', kind: 'detail' },
      { text: 'All About School', kind: 'big' },
      { text: 'Homework Time', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Kind acts can help a new student feel welcome.' },
    offTopic: { text: 'Clouds are made of tiny drops of water.' },
    near: { text: 'Some schools have more than five hundred students.' }
  }
];
