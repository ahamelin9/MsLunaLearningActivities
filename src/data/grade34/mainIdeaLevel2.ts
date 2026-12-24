// Boat Race's passages, Level 2 (4th grade, GAME-10d). Level 1 (3rd grade),
// and what every passage holds, are in mainIdea.ts.
//
// Alex (2026-12-08): Level 2 is real 4th-grade reading, not eased for
// English learners ("some of them are super smart though, so don't just hold
// back because of their grade level, within reason"). So these are longer
// than Level 1's: 5 or 6 sentences, a Flesch-Kincaid grade of about 4 to 5.5
// (a few up to 6), sentences averaging 13 words or fewer with none over 16.
// Topic words are still explained in the passage itself. Plain, true and
// kind, as Level 1; every list has the comma before "and"; apostrophes as ’.
// .claude/skills/know-how/main-idea-check.mjs holds them to these rules.

import type { MainIdeaPassage } from './mainIdea';

export const MAIN_IDEA_LEVEL_2: MainIdeaPassage[] = [
  {
    id: 'camel-hump',
    emoji: '🐪',
    lines: [
      { text: 'A camel’s hump helps it go for many days with little or no food.' },
      { text: 'The hump is not filled with water, as many people think, but with fat.' },
      { text: 'When food is hard to find, the camel’s body slowly uses up this fat.' },
      { text: 'The fat gives the camel energy to keep traveling and stay strong.' },
      { text: 'As the fat gets used, the hump becomes smaller and softer.' },
      { text: 'When the camel eats well again, its hump fills back up.' }
    ],
    about: [
      { text: 'how a camel’s hump stores fat for hard times', kind: 'right' },
      { text: 'how the hump gets smaller and softer', kind: 'detail' },
      { text: 'the lives of animals around the world', kind: 'big' },
      { text: 'how fast a camel can run', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Hump Full of Energy', kind: 'right' },
      { text: 'A Softer Hump', kind: 'detail' },
      { text: 'Animals of Hot Places', kind: 'big' },
      { text: 'Riding a Camel', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A camel’s hump stores fat to use when food is hard to find.' },
    offTopic: { text: 'Many towns hold a parade on a summer holiday.' },
    near: { text: 'Camels have long eyelashes that help keep sand out of their eyes.' }
  },
  {
    id: 'saturn-rings',
    emoji: '🪐',
    lines: [
      { text: 'Saturn is famous for the bright rings that circle around it.' },
      { text: 'From far away, the rings look like solid bands, but they are not.' },
      { text: 'Instead, they are made of billions of pieces of ice and rock.' },
      { text: 'Some pieces are as tiny as grains of sand, while others are as big as houses.' },
      { text: 'Each piece travels around the planet, like a very small moon.' },
      { text: 'The icy pieces reflect sunlight, which makes the rings shine.' }
    ],
    about: [
      { text: 'what Saturn’s rings are made of', kind: 'right' },
      { text: 'how big the pieces in the rings can be', kind: 'detail' },
      { text: 'all the planets in our solar system', kind: 'big' },
      { text: 'how people might travel to Saturn', kind: 'notSaid' }
    ],
    title: [
      { text: 'Rings of Ice and Rock', kind: 'right' },
      { text: 'Grains of Sand', kind: 'detail' },
      { text: 'Our Solar System', kind: 'big' },
      { text: 'A Rocket Ride to Saturn', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Saturn’s rings are made of countless pieces of ice and rock that circle it.' },
    offTopic: { text: 'Some families go camping in the woods on weekends.' },
    near: { text: 'Saturn is the second-largest planet, after Jupiter.' }
  },
  {
    id: 'sea-otter-tools',
    emoji: '🦦',
    lines: [
      { text: 'Sea otters are among the few animals that use tools.' },
      { text: 'An otter dives to the sea floor and returns with a clam and a rock.' },
      { text: 'Floating on its back, the otter balances the rock on its chest.' },
      { text: 'It bangs the clam against the rock until the hard shell cracks open.' },
      { text: 'An otter often stores its favorite rock in a pocket of loose skin.' },
      { text: 'That way, its tool is always ready for the next meal.' }
    ],
    about: [
      { text: 'how sea otters use rocks to open shells', kind: 'right' },
      { text: 'where an otter keeps its favorite rock', kind: 'detail' },
      { text: 'life in the world’s oceans', kind: 'big' },
      { text: 'how baby otters learn to swim', kind: 'notSaid' }
    ],
    title: [
      { text: 'An Otter and Its Tool', kind: 'right' },
      { text: 'A Pocket of Skin', kind: 'detail' },
      { text: 'Animals of the Sea', kind: 'big' },
      { text: 'Swimming Lessons for Pups', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Sea otters use rocks as tools to open their food.' },
    offTopic: { text: 'Some people like to knit warm hats and scarves.' },
    near: { text: 'Sea otters have thicker fur than any other animal on Earth.' }
  },
  {
    id: 'octopus-hiding',
    emoji: '🐙',
    lines: [
      { text: 'An octopus is a master at hiding in the ocean.' },
      { text: 'In less than a second, it can change the color of its skin.' },
      { text: 'Tiny bags of color in its skin grow and shrink to make new patterns.' },
      { text: 'It can also make its smooth skin bumpy, so it looks like a rock or seaweed.' },
      { text: 'Resting on the sea floor, an octopus can seem to disappear.' },
      { text: 'Other animals may swim right past it without ever noticing.' }
    ],
    about: [
      { text: 'how an octopus changes its looks to hide', kind: 'right' },
      { text: 'the tiny bags of color in its skin', kind: 'detail' },
      { text: 'all the creatures that live in the sea', kind: 'big' },
      { text: 'what an octopus eats for dinner', kind: 'notSaid' }
    ],
    title: [
      { text: 'Master of Hiding', kind: 'right' },
      { text: 'Bumpy Skin', kind: 'detail' },
      { text: 'Ocean Life', kind: 'big' },
      { text: 'How an Octopus Finds Food', kind: 'notSaid' }
    ],
    mainIdea: { text: 'An octopus can change how it looks so it can hide.' },
    offTopic: { text: 'Many classrooms have a calendar hanging on the wall.' },
    near: { text: 'An octopus has eight arms and three hearts.' }
  },
  {
    id: 'bear-hibernation',
    emoji: '🐻',
    lines: [
      { text: 'Some bears spend the cold winter in a long, deep rest called hibernation.' },
      { text: 'Throughout the fall, they eat enormous amounts of food to build up fat.' },
      { text: 'Then each bear settles into a den, like a cave or hollow log.' },
      { text: 'During hibernation, a bear’s heartbeat slows down, and it does not eat or drink.' },
      { text: 'Instead, its body uses the fat it stored up in the fall.' },
      { text: 'In spring, the bear wakes up and wanders out to find food.' }
    ],
    about: [
      { text: 'how some bears rest through the winter', kind: 'right' },
      { text: 'the places bears use as dens', kind: 'detail' },
      { text: 'all the animals that live in a forest', kind: 'big' },
      { text: 'how bears catch fish in rivers', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Long Winter’s Rest', kind: 'right' },
      { text: 'A Cozy Cave', kind: 'detail' },
      { text: 'Animals of the Forest', kind: 'big' },
      { text: 'Bears Go Fishing', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Some bears get through the winter by resting in a den for months.' },
    offTopic: { text: 'Many people keep a list so they don’t forget what to buy.' },
    near: { text: 'Black bears are good at climbing trees.' }
  },
  {
    id: 'owl-night',
    emoji: '🦉',
    lines: [
      { text: 'Most owls sleep during the day and search for food at night.' },
      { text: 'Their enormous eyes gather lots of light, which helps them see in the dark.' },
      { text: 'An owl cannot move its eyes, so it rotates its whole head to look around.' },
      { text: 'Its excellent hearing can pick up tiny sounds hidden in the grass.' },
      { text: 'Special feathers with soft, fuzzy edges let it fly almost silently.' },
      { text: 'Together, these features make owls experts at finding food in the dark.' }
    ],
    about: [
      { text: 'how an owl’s body helps it find food at night', kind: 'right' },
      { text: 'how an owl turns its head to look around', kind: 'detail' },
      { text: 'all the birds in the world', kind: 'big' },
      { text: 'how owls build their nests', kind: 'notSaid' }
    ],
    title: [
      { text: 'Made for the Night', kind: 'right' },
      { text: 'Soft Feathers', kind: 'detail' },
      { text: 'Birds Around the World', kind: 'big' },
      { text: 'Building a Nest', kind: 'notSaid' }
    ],
    mainIdea: { text: 'An owl’s body is made for finding food at night.' },
    offTopic: { text: 'A new pencil needs to be sharpened before you can write.' },
    near: { text: 'A baby owl is called an owlet.' }
  },
  {
    id: 'fall-leaves',
    emoji: '🍂',
    lines: [
      { text: 'In the fall, many leaves change from green to yellow, orange, and red.' },
      { text: 'Leaves are green because of chlorophyll, which helps them make food from sunlight.' },
      { text: 'When the days grow shorter and cooler, trees stop making chlorophyll.' },
      { text: 'As the green fades, yellow and orange colors that were there all along show through.' },
      { text: 'Some trees, such as maples, also make bright red colors in the fall.' },
      { text: 'Soon after, the colorful leaves drop to the ground.' }
    ],
    about: [
      { text: 'why leaves change color in the fall', kind: 'right' },
      { text: 'the red leaves of maple trees', kind: 'detail' },
      { text: 'all the plants that grow on Earth', kind: 'big' },
      { text: 'how to rake leaves into a pile', kind: 'notSaid' }
    ],
    title: [
      { text: 'Why Leaves Change Color', kind: 'right' },
      { text: 'Red Maples', kind: 'detail' },
      { text: 'All About Trees', kind: 'big' },
      { text: 'Jumping in a Leaf Pile', kind: 'notSaid' }
    ],
    mainIdea: { text: 'In the fall, changes inside leaves turn them from green to bright colors.' },
    offTopic: { text: 'Many students carry their books in a backpack.' },
    near: { text: 'A large tree can have thousands of leaves.' }
  },
  {
    id: 'tree-rings',
    emoji: '🌲',
    lines: [
      { text: 'The rings inside a tree trunk tell the story of the tree’s life.' },
      { text: 'Every year, a tree adds a new layer of wood just beneath its bark.' },
      { text: 'When a trunk is cut across, these layers appear as circles, one inside another.' },
      { text: 'By counting the rings, scientists can discover how old a tree is.' },
      { text: 'A wide ring usually means a healthy growing year with plenty of rain.' },
      { text: 'A narrow ring often means the weather that year was dry.' }
    ],
    about: [
      { text: 'what a tree’s rings can tell us', kind: 'right' },
      { text: 'what a narrow ring means', kind: 'detail' },
      { text: 'all the plants in a forest', kind: 'big' },
      { text: 'how to plant a new tree', kind: 'notSaid' }
    ],
    title: [
      { text: 'The Story in the Rings', kind: 'right' },
      { text: 'A Dry Year', kind: 'detail' },
      { text: 'The Life of Plants', kind: 'big' },
      { text: 'Climbing a Tall Tree', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A tree’s rings show how old it is and what each year was like.' },
    offTopic: { text: 'A chef wears a tall white hat in many kitchens.' },
    near: { text: 'A tree’s bark protects the wood inside, like a coat.' }
  },
  {
    id: 'water-cycle',
    emoji: '💧',
    lines: [
      { text: 'The water on Earth moves in a never-ending trip called the water cycle.' },
      { text: 'First, the sun warms the water in oceans, lakes, and rivers.' },
      { text: 'Some of it turns into an invisible gas called water vapor.' },
      { text: 'The vapor rises, cools, and becomes tiny drops that form clouds.' },
      { text: 'When the drops grow heavy, they fall back down as rain or snow.' },
      { text: 'The water flows into rivers and oceans, and the trip begins again.' }
    ],
    about: [
      { text: 'how water travels from Earth to the sky and back', kind: 'right' },
      { text: 'how clouds are made of tiny drops', kind: 'detail' },
      { text: 'everything about planet Earth', kind: 'big' },
      { text: 'how to save water at home', kind: 'notSaid' }
    ],
    title: [
      { text: 'Water’s Never-Ending Trip', kind: 'right' },
      { text: 'Heavy Drops', kind: 'detail' },
      { text: 'Our Amazing Planet', kind: 'big' },
      { text: 'Saving Water at Home', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Water keeps moving between Earth and the sky in the water cycle.' },
    offTopic: { text: 'A ladder helps people reach things on high shelves.' },
    near: { text: 'Most of the water on Earth is salty water in the oceans.' }
  },
  {
    id: 'pond-life',
    emoji: '🐸',
    lines: [
      { text: 'A pond is a small, still body of water that is full of life.' },
      { text: 'Water lilies float on top, and tall plants called cattails grow along the edges.' },
      { text: 'Frogs rest on the lily pads and catch insects that buzz above the water.' },
      { text: 'Below the surface, small fish swim among the plants.' },
      { text: 'Ducks paddle across the pond and dip their heads underwater to find food.' },
      { text: 'Even the muddy bottom is home to snails, worms, and young insects.' }
    ],
    about: [
      { text: 'the many plants and animals that live in a pond', kind: 'right' },
      { text: 'the ducks that paddle across a pond', kind: 'detail' },
      { text: 'all the lakes, rivers, and oceans on Earth', kind: 'big' },
      { text: 'how to go fishing at a pond', kind: 'notSaid' }
    ],
    title: [
      { text: 'Life in a Pond', kind: 'right' },
      { text: 'Paddling Ducks', kind: 'detail' },
      { text: 'Water Around the World', kind: 'big' },
      { text: 'A Fishing Trip', kind: 'notSaid' }
    ],
    mainIdea: { text: 'A pond is home to many different plants and animals.' },
    offTopic: { text: 'A mechanic fixes cars that are not running well.' },
    near: { text: 'In cold places, ponds can freeze over during the winter.' }
  },
  {
    id: 'day-and-night',
    emoji: '🌍',
    lines: [
      { text: 'We have day and night because Earth is always spinning.' },
      { text: 'It turns like a top, making one full spin every twenty-four hours.' },
      { text: 'The side of Earth that faces the sun has daytime.' },
      { text: 'At the same time, the side that faces away from the sun has nighttime.' },
      { text: 'The sun seems to move across the sky, but it is really Earth that is turning.' },
      { text: 'So while you eat lunch, children on the other side of the world may be asleep.' }
    ],
    about: [
      { text: 'how Earth’s spinning makes day and night', kind: 'right' },
      { text: 'how long one spin takes', kind: 'detail' },
      { text: 'all the planets and stars in space', kind: 'big' },
      { text: 'why the stars twinkle at night', kind: 'notSaid' }
    ],
    title: [
      { text: 'Why We Have Day and Night', kind: 'right' },
      { text: 'Twenty-Four Hours', kind: 'detail' },
      { text: 'Exploring Outer Space', kind: 'big' },
      { text: 'Counting the Stars', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Earth’s spinning gives us day and night.' },
    offTopic: { text: 'A good pair of shoes makes a long walk much easier.' },
    near: { text: 'Earth is the third planet from the sun.' }
  },
  {
    id: 'teeth-jobs',
    emoji: '🦷',
    lines: [
      { text: 'Your teeth come in different shapes because each kind has its own job.' },
      { text: 'The flat, sharp teeth in the front, called incisors, bite off pieces of food.' },
      { text: 'Beside them are pointed teeth that grip and tear tougher foods.' },
      { text: 'Toward the back of your mouth are wide, bumpy teeth called molars.', notDetail: true },
      { text: 'Their job is to grind and mash food into tiny, soft pieces.' },
      { text: 'Working together, your teeth get every bite ready to swallow.' }
    ],
    about: [
      { text: 'the different jobs of different teeth', kind: 'right' },
      { text: 'the bumpy teeth called molars', kind: 'detail' },
      { text: 'every part of the human body', kind: 'big' },
      { text: 'how to brush your teeth well', kind: 'notSaid' }
    ],
    title: [
      { text: 'Teeth with Different Jobs', kind: 'right' },
      { text: 'Wide, Bumpy Molars', kind: 'detail' },
      { text: 'Your Amazing Body', kind: 'big' },
      { text: 'A Visit to the Dentist', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Each kind of tooth has its own job when you eat.' },
    offTopic: { text: 'Some families keep fish as pets in a glass tank.' },
    near: { text: 'Most children start to lose their baby teeth at about age six.' }
  },
  {
    id: 'how-we-hear',
    emoji: '👂',
    lines: [
      { text: 'Your ears and brain work together so you can hear.' },
      { text: 'Every sound begins when something vibrates, or shakes back and forth very quickly.', notDetail: true },
      { text: 'This sends invisible waves through the air, and your outer ear catches them.' },
      { text: 'Inside, the waves hit your eardrum, a thin piece of skin that shakes like a drum.' },
      { text: 'Three tiny bones, the smallest in your body, pass the shaking deeper inside.' },
      { text: 'Finally, your brain gets a message and figures out the sound.' }
    ],
    about: [
      { text: 'how your ears and brain help you hear', kind: 'right' },
      { text: 'the three tiny bones inside your ear', kind: 'detail' },
      { text: 'all five of your senses', kind: 'big' },
      { text: 'the sounds different animals make', kind: 'notSaid' }
    ],
    title: [
      { text: 'How We Hear', kind: 'right' },
      { text: 'The Smallest Bones', kind: 'detail' },
      { text: 'The Five Senses', kind: 'big' },
      { text: 'Animal Sounds', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Your ears catch sounds and send messages about them to your brain.' },
    offTopic: { text: 'Some families visit their cousins during the summer.' },
    near: { text: 'Your ears also help you keep your balance.' }
  },
  {
    id: 'telescope',
    emoji: '🔭',
    lines: [
      { text: 'A telescope is a tool that makes faraway things look closer.' },
      { text: 'It uses curved glass or mirrors to gather much more light than your eye can.' },
      { text: 'More than four hundred years ago, a scientist named Galileo pointed one at the sky.' },
      { text: 'He saw mountains on the moon and four moons circling the planet Jupiter.' },
      { text: 'Today, giant telescopes on mountaintops and even in space see farther than ever.' },
      { text: 'With their help, we keep learning new things about space.' }
    ],
    about: [
      { text: 'how telescopes help us see far into space', kind: 'right' },
      { text: 'what Galileo saw on the moon', kind: 'detail' },
      { text: 'every tool people have ever made', kind: 'big' },
      { text: 'how to become an astronaut', kind: 'notSaid' }
    ],
    title: [
      { text: 'Looking Far into Space', kind: 'right' },
      { text: 'Jupiter’s Moons', kind: 'detail' },
      { text: 'Great Inventions', kind: 'big' },
      { text: 'Astronaut Training', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Telescopes help people see faraway things in space.' },
    offTopic: { text: 'Board games can be a fun way to spend a rainy afternoon.' },
    near: { text: 'Many small telescopes stand on three legs to hold them steady.' }
  },
  {
    id: 'magnets',
    emoji: '🧲',
    lines: [
      { text: 'A magnet can push or pull some objects without even touching them.' },
      { text: 'It pulls on things made of iron, such as nails and paper clips.' },
      { text: 'It does not pull on wood, plastic, or glass.' },
      { text: 'Every magnet has two ends, called the north pole and the south pole.', notDetail: true },
      { text: 'A north pole and a south pole pull together, but two of the same push apart.' },
      { text: 'You can feel the push and pull when you hold two magnets close together.' }
    ],
    about: [
      { text: 'how magnets push and pull', kind: 'right' },
      { text: 'the names of a magnet’s two ends', kind: 'detail' },
      { text: 'everything scientists study', kind: 'big' },
      { text: 'how to make a magnet at home', kind: 'notSaid' }
    ],
    title: [
      { text: 'The Push and Pull of Magnets', kind: 'right' },
      { text: 'North and South', kind: 'detail' },
      { text: 'Fun with Science', kind: 'big' },
      { text: 'Making Your Own Magnet', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Magnets can pull or push certain things without touching them.' },
    offTopic: { text: 'Many children enjoy building towers with wooden blocks.' },
    near: { text: 'Magnets come in many shapes, such as bars, rings, and horseshoes.' }
  },
  {
    id: 'veterinarian',
    emoji: '🩺',
    lines: [
      { text: 'A veterinarian, or vet, is a doctor who takes care of animals.' },
      { text: 'Many people bring their dogs and cats to the vet for checkups.' },
      { text: 'During a checkup, the vet looks at the animal’s eyes, ears, and teeth.' },
      { text: 'Vets also give shots that keep animals from getting sick.' },
      { text: 'Some vets visit farms to care for cows, horses, and sheep.' },
      { text: 'Others work at zoos, caring for lions, giraffes, and even elephants.' }
    ],
    about: [
      { text: 'how vets keep animals healthy', kind: 'right' },
      { text: 'what a vet looks at during a checkup', kind: 'detail' },
      { text: 'the many jobs people do', kind: 'big' },
      { text: 'how to train a puppy', kind: 'notSaid' }
    ],
    title: [
      { text: 'Doctors for Animals', kind: 'right' },
      { text: 'Checkup Time', kind: 'detail' },
      { text: 'Jobs Around Town', kind: 'big' },
      { text: 'Teaching a Puppy Tricks', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Vets are doctors who help keep animals healthy.' },
    offTopic: { text: 'A hot bowl of soup tastes good on a chilly evening.' },
    near: { text: 'To become a vet, a person must study for many years.' }
  },
  {
    id: 'maple-syrup',
    emoji: '🍁',
    lines: [
      { text: 'The maple syrup on your pancakes comes from the inside of a tree.' },
      { text: 'In early spring, farmers make a small hole in the trunk of a sugar maple.' },
      { text: 'A watery juice called sap drips out into a bucket or a tube.' },
      { text: 'The sap is boiled for hours until most of the water steams away.' },
      { text: 'What is left is a thick, sweet, golden syrup.' },
      { text: 'It takes about forty buckets of sap to make just one bucket of syrup!' }
    ],
    about: [
      { text: 'how maple syrup is made from tree sap', kind: 'right' },
      { text: 'how much sap makes one bucket of syrup', kind: 'detail' },
      { text: 'all the foods people eat for breakfast', kind: 'big' },
      { text: 'how to cook pancakes', kind: 'notSaid' }
    ],
    title: [
      { text: 'From Tree to Table', kind: 'right' },
      { text: 'Forty Buckets', kind: 'detail' },
      { text: 'Breakfast Around the World', kind: 'big' },
      { text: 'Flipping Pancakes', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Maple syrup is made by boiling down the sap of maple trees.' },
    offTopic: { text: 'Many children enjoy making forts out of blankets and pillows.' },
    near: { text: 'A sugar maple can grow much taller than a house.' }
  },
  {
    id: 'chocolate-beans',
    emoji: '🍫',
    lines: [
      { text: 'Chocolate begins as seeds that grow on a tree called the cocoa tree.' },
      { text: 'Cocoa trees grow in hot, rainy places, such as West Africa and South America.' },
      { text: 'Each large pod on the tree holds dozens of seeds called cocoa beans.' },
      { text: 'Farmers scoop out the beans and dry them in the sun.' },
      { text: 'Later, the beans are roasted, crushed, and mixed with sugar to make chocolate.' },
      { text: 'So every chocolate treat begins on a farm in a warm place.' }
    ],
    about: [
      { text: 'how chocolate is made from cocoa beans', kind: 'right' },
      { text: 'where cocoa trees grow', kind: 'detail' },
      { text: 'all the sweet treats in the world', kind: 'big' },
      { text: 'how to bake chocolate cookies', kind: 'notSaid' }
    ],
    title: [
      { text: 'Where Chocolate Comes From', kind: 'right' },
      { text: 'Drying in the Sun', kind: 'detail' },
      { text: 'Treats Around the World', kind: 'big' },
      { text: 'Baking Cookies', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Chocolate is made from cocoa beans that grow on trees in warm places.' },
    offTopic: { text: 'Many families take photos to remember special days.' },
    near: { text: 'Chocolate melts quickly on a hot summer day.' }
  },
  {
    id: 'olympic-games',
    emoji: '🏅',
    lines: [
      { text: 'Every four years, the Olympic Games bring athletes from around the world together.' },
      { text: 'Thousands of athletes from many different countries take part.' },
      { text: 'At the start of the Games, each country’s team marches in behind its flag.' },
      { text: 'The five rings on the Olympic flag stand for five parts of the world.' },
      { text: 'Athletes from different countries compete side by side, and some become good friends.' },
      { text: 'For a few weeks, people everywhere watch and cheer together.' }
    ],
    about: [
      { text: 'how the Olympics bring the world together', kind: 'right' },
      { text: 'the five rings on the Olympic flag', kind: 'detail' },
      { text: 'all the sports people play', kind: 'big' },
      { text: 'how athletes train for their events', kind: 'notSaid' }
    ],
    title: [
      { text: 'The World Comes Together', kind: 'right' },
      { text: 'Five Rings', kind: 'detail' },
      { text: 'Sports of Every Kind', kind: 'big' },
      { text: 'A Day of Training', kind: 'notSaid' }
    ],
    mainIdea: { text: 'The Olympic Games bring people from all over the world together.' },
    offTopic: { text: 'Many towns put up bright lights for the winter holidays.' },
    near: { text: 'The very first Olympic Games took place in Greece long ago.' }
  },
  {
    id: 'orchestra',
    emoji: '🎻',
    lines: [
      { text: 'An orchestra is a large group of musicians who play many instruments together.' },
      { text: 'Some players use a bow to play string instruments, such as the violin.' },
      { text: 'Others blow air into instruments like the flute and the trumpet.' },
      { text: 'Near the back, drummers keep a steady beat.' },
      { text: 'A leader called a conductor stands in front and waves a thin stick to guide them.' },
      { text: 'When everyone plays together, their music fills the whole room.' }
    ],
    about: [
      { text: 'how an orchestra’s players make music together', kind: 'right' },
      { text: 'the stick a conductor waves', kind: 'detail' },
      { text: 'all the music in the world', kind: 'big' },
      { text: 'how to write a new song', kind: 'notSaid' }
    ],
    title: [
      { text: 'Making Music Together', kind: 'right' },
      { text: 'The Conductor’s Stick', kind: 'detail' },
      { text: 'Music Around the World', kind: 'big' },
      { text: 'Writing a Song', kind: 'notSaid' }
    ],
    mainIdea: { text: 'In an orchestra, many musicians play different instruments together.' },
    offTopic: { text: 'A carpenter uses a saw and a hammer to build things.' },
    near: { text: 'Some of the music orchestras play was written hundreds of years ago.' }
  },
  {
    id: 'hand-washing',
    emoji: '🧼',
    lines: [
      { text: 'Washing your hands is one of the best ways to stay healthy.' },
      { text: 'Your hands collect germs, tiny living things too small to see.' },
      { text: 'Some germs can make you sick if they enter your mouth, nose, or eyes.' },
      { text: 'Soap and water loosen the germs from your skin and rinse them away.' },
      { text: 'Scrub for twenty seconds, about as long as singing the birthday song twice.', notDetail: true },
      { text: 'Remember to wash before every meal and after using the bathroom.' }
    ],
    about: [
      { text: 'how washing your hands keeps you healthy', kind: 'right' },
      { text: 'how long to scrub your hands', kind: 'detail' },
      { text: 'all the ways to take care of your body', kind: 'big' },
      { text: 'how soap is made in a factory', kind: 'notSaid' }
    ],
    title: [
      { text: 'Clean Hands Keep You Healthy', kind: 'right' },
      { text: 'The Birthday Song', kind: 'detail' },
      { text: 'A Healthy Life', kind: 'big' },
      { text: 'Inside a Soap Factory', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Washing your hands with soap and water helps you stay healthy.' },
    offTopic: { text: 'A map shows where the streets and parks are in a town.' },
    near: { text: 'Some soaps smell like flowers or fresh fruit.' }
  },
  {
    id: 'mixing-colors',
    emoji: '🎨',
    lines: [
      { text: 'Painters can make almost any color from just a few paints.' },
      { text: 'Red, yellow, and blue are called primary colors, the colors painters start with.' },
      { text: 'Mixing red and yellow paint makes orange.' },
      { text: 'Yellow and blue make green, and blue and red make purple.' },
      { text: 'Adding white makes any color lighter, and adding black makes it darker.' },
      { text: 'With these tricks, an artist can fill a painting with hundreds of colors.' }
    ],
    about: [
      { text: 'how painters mix colors to make new ones', kind: 'right' },
      { text: 'how to make the color orange', kind: 'detail' },
      { text: 'every kind of art people make', kind: 'big' },
      { text: 'how to clean a paintbrush', kind: 'notSaid' }
    ],
    title: [
      { text: 'Mixing New Colors', kind: 'right' },
      { text: 'Making Orange', kind: 'detail' },
      { text: 'The World of Art', kind: 'big' },
      { text: 'Washing Your Brushes', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Painters mix a few colors to make many new ones.' },
    offTopic: { text: 'Many children learn to tie their shoes before first grade.' },
    near: { text: 'Some paints dry in minutes, but others take days.' }
  },
  {
    id: 'volcano',
    emoji: '🌋',
    lines: [
      { text: 'Deep under the ground, it is so hot that some rock melts.' },
      { text: 'This melted rock is called magma, and it slowly rises toward the surface.' },
      { text: 'When enough magma and gas push up, a volcano can erupt.' },
      { text: 'Hot melted rock, now called lava, flows down the sides.' },
      { text: 'As the lava cools, it hardens into new rock.' },
      { text: 'After many eruptions, the layers of rock can build a whole mountain.' }
    ],
    about: [
      { text: 'how a volcano erupts and builds up new rock', kind: 'right' },
      { text: 'the name for melted rock under the ground', kind: 'detail' },
      { text: 'how all the land on Earth was made', kind: 'big' },
      { text: 'how scientists stay safe near volcanoes', kind: 'notSaid' }
    ],
    title: [
      { text: 'From Hot Rock to Mountain', kind: 'right' },
      { text: 'What Magma Is', kind: 'detail' },
      { text: 'The Story of Earth', kind: 'big' },
      { text: 'A Scientist’s Dangerous Job', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Volcanoes erupt melted rock that cools and builds up.' },
    offTopic: { text: 'Some families eat breakfast together every Sunday.' },
    near: { text: 'Some volcanoes have not erupted for thousands of years.' }
  },
  {
    id: 'fossils',
    emoji: '🦴',
    lines: [
      { text: 'Fossils are what is left of plants and animals that lived long ago.' },
      { text: 'When a dinosaur died near water, mud sometimes covered its bones.' },
      { text: 'More and more mud piled up, and over time it turned to stone.' },
      { text: 'The bones slowly turned to stone, too.' },
      { text: 'Millions of years later, wind and rain wear the rock away.' },
      { text: 'Then a lucky person might find the fossil.' }
    ],
    about: [
      { text: 'how the bones of old animals become fossils', kind: 'right' },
      { text: 'wind and rain wearing away rock', kind: 'detail' },
      { text: 'everything about life long ago', kind: 'big' },
      { text: 'what dinosaurs liked to eat', kind: 'notSaid' }
    ],
    title: [
      { text: 'Bones That Turn to Stone', kind: 'right' },
      { text: 'Wind and Rain', kind: 'detail' },
      { text: 'Life on Earth', kind: 'big' },
      { text: 'A Dinosaur’s Dinner', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Fossils form when bones are buried and turn to stone.' },
    offTopic: { text: 'A violin has four strings and is played with a bow.' },
    near: { text: 'Many museums show fossils to visitors.' }
  },
  {
    id: 'salmon-journey',
    emoji: '🐟',
    lines: [
      { text: 'Salmon are fish that make an amazing journey.' },
      { text: 'They hatch from eggs in a small, cool stream.' },
      { text: 'When they are bigger, they swim down the river to the ocean.' },
      { text: 'After a few years, they travel all the way back to their stream.' },
      { text: 'They swim against the water and even leap up waterfalls.' },
      { text: 'At last, they lay their own eggs, and the journey begins again.' }
    ],
    about: [
      { text: 'the long journey of a salmon’s life', kind: 'right' },
      { text: 'how salmon leap up waterfalls', kind: 'detail' },
      { text: 'the many fish of the world', kind: 'big' },
      { text: 'how people catch and cook salmon', kind: 'notSaid' }
    ],
    title: [
      { text: 'There and Back Again', kind: 'right' },
      { text: 'Leaping Up a Waterfall', kind: 'detail' },
      { text: 'All Kinds of Fish', kind: 'big' },
      { text: 'Fish for Dinner', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Salmon travel to the ocean and back to lay their eggs.' },
    offTopic: { text: 'A good chair can last for many years.' },
    near: { text: 'Bears often wait by rivers to catch fish.' }
  },
  {
    id: 'bat-echoes',
    emoji: '🦇',
    lines: [
      { text: 'Most bats hunt for insects in the dark, using sound.' },
      { text: 'A flying bat makes very high squeaking sounds that people cannot hear.' },
      { text: 'The sounds hit an insect and bounce back to the bat as echoes.' },
      { text: 'The bat listens carefully to every echo with its large ears.' },
      { text: 'The echoes tell the bat exactly where the insect is flying.' },
      { text: 'In less than a second, the hungry bat can catch its dinner.' }
    ],
    about: [
      { text: 'how bats use echoes to find food in the dark', kind: 'right' },
      { text: 'the size of a bat’s ears', kind: 'detail' },
      { text: 'how animals use their senses', kind: 'big' },
      { text: 'why bats sleep upside down', kind: 'notSaid' }
    ],
    title: [
      { text: 'Hunting with Sound', kind: 'right' },
      { text: 'Large Ears', kind: 'detail' },
      { text: 'Animals and Their Senses', kind: 'big' },
      { text: 'Sleeping Upside Down', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Bats use echoes to find and catch insects in the dark.' },
    offTopic: { text: 'The first day of spring is in March in many places.' },
    near: { text: 'Bats are the only mammals that can truly fly.' }
  },
  {
    id: 'why-popcorn-pops',
    emoji: '🍿',
    lines: [
      { text: 'A popcorn kernel looks dry, but there is a tiny drop of water inside.' },
      { text: 'When the kernel gets hot, the water turns into steam.' },
      { text: 'The hard shell traps the steam, so it pushes harder and harder.' },
      { text: 'Finally, the shell breaks open with a loud pop.' },
      { text: 'The soft inside puffs out and cools into a fluffy white shape.' }
    ],
    about: [
      { text: 'why a popcorn kernel pops when it gets hot', kind: 'right' },
      { text: 'the white color of popcorn', kind: 'detail' },
      { text: 'how all foods change when they cook', kind: 'big' },
      { text: 'the best movies to watch with a snack', kind: 'notSaid' }
    ],
    title: [
      { text: 'The Secret Inside a Kernel', kind: 'right' },
      { text: 'Fluffy and White', kind: 'detail' },
      { text: 'The Science of Cooking', kind: 'big' },
      { text: 'A Night at the Movies', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Steam trapped inside a kernel makes popcorn pop.' },
    offTopic: { text: 'A kitten sleeps for most of the day.' },
    near: { text: 'Many people like butter and salt on their popcorn.' }
  },
  {
    id: 'guide-dogs',
    emoji: '🦮',
    lines: [
      { text: 'Guide dogs help people who are blind travel safely.' },
      { text: 'A puppy that will be a guide dog starts learning when it is young.' },
      { text: 'Later, a trainer teaches it to stop at streets and walk around things.' },
      { text: 'It also learns to stay calm in noisy, crowded places.' },
      { text: 'When it is ready, the dog meets the person it will help.' },
      { text: 'The two practice together until they are a strong team.' }
    ],
    about: [
      { text: 'how guide dogs learn to help people who are blind', kind: 'right' },
      { text: 'how a dog stays calm in noisy places', kind: 'detail' },
      { text: 'all the animals that help people', kind: 'big' },
      { text: 'how to give a dog a bath', kind: 'notSaid' }
    ],
    title: [
      { text: 'Training a Helpful Partner', kind: 'right' },
      { text: 'Calm in a Crowd', kind: 'detail' },
      { text: 'Animals That Help Us', kind: 'big' },
      { text: 'Bath Time for Dogs', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Guide dogs are trained to help blind people travel safely.' },
    offTopic: { text: 'Lemons grow on trees in warm, sunny places.' },
    near: { text: 'You should always ask before you pet a guide dog.' }
  },
  {
    id: 'moon-shapes',
    emoji: '🌙',
    lines: [
      { text: 'The moon seems to change its shape, but it is always a round ball.' },
      { text: 'It does not make its own light.' },
      { text: 'We only see the part of the moon that the sun is shining on.' },
      { text: 'As the moon travels around Earth, we see different amounts of that bright part.' },
      { text: 'Sometimes we see a full circle, and sometimes only a thin curve.' },
      { text: 'These shapes are called phases, and they repeat about once a month.' }
    ],
    about: [
      { text: 'why the moon seems to change its shape', kind: 'right' },
      { text: 'what we call the moon’s shapes', kind: 'detail' },
      { text: 'everything we can see in the sky', kind: 'big' },
      { text: 'how astronauts walked on the moon', kind: 'notSaid' }
    ],
    title: [
      { text: 'The Changing Moon', kind: 'right' },
      { text: 'A Word for Shapes', kind: 'detail' },
      { text: 'Looking at the Sky', kind: 'big' },
      { text: 'A Walk in Space', kind: 'notSaid' }
    ],
    mainIdea: { text: 'The moon’s shape seems to change as it travels around Earth.' },
    offTopic: { text: 'Wool from sheep can be made into warm sweaters.' },
    near: { text: 'The moon has many round holes called craters.' }
  },
  {
    id: 'wind-power',
    emoji: '🌬️',
    lines: [
      { text: 'People can use the wind to make electricity.' },
      { text: 'Tall machines called wind turbines stand in windy places.' },
      { text: 'When the wind blows, it turns their long blades.' },
      { text: 'The turning blades spin a machine that makes electricity.' },
      { text: 'Wires carry this power to homes and schools.' },
      { text: 'Wind power is clean because it does not make smoke.' }
    ],
    about: [
      { text: 'how turbines turn wind into electricity', kind: 'right' },
      { text: 'the wires that carry power to homes', kind: 'detail' },
      { text: 'all the ways people use machines', kind: 'big' },
      { text: 'how to fly a kite on a windy day', kind: 'notSaid' }
    ],
    title: [
      { text: 'Power from the Wind', kind: 'right' },
      { text: 'Wires to Our Homes', kind: 'detail' },
      { text: 'Machines Everywhere', kind: 'big' },
      { text: 'A Good Day for Kites', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Wind turbines use moving air to make electricity.' },
    offTopic: { text: 'Most frogs begin their lives in water.' },
    near: { text: 'Some wind turbines are taller than big buildings.' }
  },
  {
    id: 'hummingbird',
    emoji: '🌺',
    lines: [
      { text: 'Hummingbirds can fly in ways that other birds cannot.' },
      { text: 'They beat their wings about fifty times each second.' },
      { text: 'This lets them stay in one place in the air, like a helicopter.' },
      { text: 'They can even fly backward and upside down.' },
      { text: 'All this flying uses a lot of energy, so they must eat often.' },
      { text: 'They visit hundreds of flowers a day to drink the sweet nectar.' }
    ],
    about: [
      { text: 'the special way hummingbirds fly', kind: 'right' },
      { text: 'the sweet nectar in flowers', kind: 'detail' },
      { text: 'how all birds stay in the air', kind: 'big' },
      { text: 'where hummingbirds build their nests', kind: 'notSaid' }
    ],
    title: [
      { text: 'A Tiny Flying Star', kind: 'right' },
      { text: 'Sweet Nectar', kind: 'detail' },
      { text: 'Birds of Every Kind', kind: 'big' },
      { text: 'Building a Nest', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Hummingbirds fly in special ways and need a lot of food.' },
    offTopic: { text: 'The bus driver waits until everyone sits down.' },
    near: { text: 'Hummingbird eggs are about the size of a small bean.' }
  },
  {
    id: 'coral-reef',
    emoji: '🪸',
    lines: [
      { text: 'A coral reef may look like colorful rocks, but it is full of life.' },
      { text: 'It is built by tiny sea animals called corals.' },
      { text: 'Each coral makes a hard cup around its soft body.' },
      { text: 'New corals grow on top of old ones, so the reef slowly gets bigger.' },
      { text: 'Fish, crabs, and sea stars find food and safe homes there.' }
    ],
    about: [
      { text: 'how corals build a reef that is home to many animals', kind: 'right' },
      { text: 'the hard cup around a coral', kind: 'detail' },
      { text: 'every place where animals live', kind: 'big' },
      { text: 'how to keep fish as pets', kind: 'notSaid' }
    ],
    title: [
      { text: 'A City Under the Sea', kind: 'right' },
      { text: 'A Hard Little Cup', kind: 'detail' },
      { text: 'Homes Around the World', kind: 'big' },
      { text: 'My New Pet Fish', kind: 'notSaid' }
    ],
    mainIdea: { text: 'Tiny corals build reefs where many sea animals live.' },
    offTopic: { text: 'Many people drink hot tea on a cold morning.' },
    near: { text: 'Some people swim near reefs to take pictures.' }
  }
];
