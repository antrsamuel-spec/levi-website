// All game content lives here. Add lines to any list to grow the game.
const DATA = {
  rather: [
    ["Have a window seat forever", "Always get to pick the music"],
    ["Be able to pause time", "Be able to rewind ten seconds"],
    ["Only whisper", "Only shout"],
    ["Ride a bus that flies", "Ride a bus that goes underwater"],
    ["Have a pet dragon the size of a cat", "Have a cat the size of a dragon"],
    ["Always be ten minutes early", "Always find money in your pocket"],
    ["Speak every language", "Talk to animals"],
    ["Never have homework", "Never have to wake up early"],
    ["Sneeze glitter", "Hiccup bubbles"],
    ["Live in a treehouse", "Live on a houseboat"],
    ["Be the funniest person on the bus", "Be the smartest person on the bus"],
    ["Have legs as long as a giraffe's", "Have a neck as long as a giraffe's"],
    ["Eat pizza for every meal", "Never eat pizza again"],
    ["Know every answer", "Always guess lucky"],
    ["Have a robot that does chores", "Have a robot that tells jokes"],
    ["Fly, but only at walking speed", "Run as fast as a car, but only backwards"],
    ["Visit the deep past", "Visit the far future"],
    ["Have summer all year", "Have snow days all year"]
  ],
  imposter: {
    Food: ["Pancakes", "Sushi", "Popcorn", "Tacos", "Ice cream", "Spaghetti", "Watermelon", "Pretzel"],
    Animals: ["Penguin", "Octopus", "Giraffe", "Hedgehog", "Shark", "Kangaroo", "Owl", "Sloth"],
    Places: ["Beach", "Library", "Airport", "Cinema", "Museum", "Bakery", "Lighthouse", "Zoo"],
    Objects: ["Umbrella", "Backpack", "Headphones", "Toothbrush", "Ladder", "Compass", "Pillow", "Kite"],
    Activities: ["Camping", "Bowling", "Surfing", "Baking", "Karaoke", "Gardening", "Skating", "Fishing"]
  },
  charades: {
    Animals: ["Elephant", "Crab", "Flamingo", "Frog", "Gorilla", "Snake", "Chicken", "Dolphin", "Bat", "Turtle", "Lion", "Rabbit"],
    Actions: ["Brushing teeth", "Flying a kite", "Making pizza", "Walking a dog", "Taking a selfie", "Juggling", "Rowing a boat", "Sneezing", "Playing drums", "Climbing a mountain", "Tying shoes", "Painting a wall"],
    Jobs: ["Chef", "Astronaut", "Dentist", "Lifeguard", "Magician", "Farmer", "Pilot", "Firefighter", "Photographer", "Barber", "Referee", "Scientist"]
  },
  never: [
    "fallen asleep on a bus", "waved back at someone who wasn't waving at me", "forgotten my own age",
    "worn my shirt inside out all day", "talked to a pet as if it were a person", "laughed so hard I snorted",
    "missed my stop", "eaten dessert before dinner", "pretended to know a song", "walked into a glass door",
    "called a teacher 'Mum' or 'Dad'", "built a blanket fort", "tried to lick my elbow", "lost something that was in my hand"
  ],
  likely: [
    "become famous by accident", "sleep through a fire drill", "survive on a desert island", "forget their backpack",
    "win a game show", "adopt ten cats", "become a world leader", "get lost in their own street",
    "invent something weird", "laugh at the worst moment", "eat the last snack", "be a secret superhero",
    "travel to space", "reply to a message three weeks late"
  ],
  trivia: [
    // [question, correct answer, wrong, wrong, wrong]
    ["Which planet is known as the Red Planet?", "Mars", "Venus", "Jupiter", "Mercury"],
    ["How many sides does a hexagon have?", "6", "5", "7", "8"],
    ["What is the largest ocean on Earth?", "Pacific", "Atlantic", "Indian", "Arctic"],
    ["How many hearts does an octopus have?", "3", "1", "2", "8"],
    ["What gas do plants take in from the air?", "Carbon dioxide", "Oxygen", "Helium", "Hydrogen"],
    ["What is the capital of Canada?", "Ottawa", "Toronto", "Vancouver", "Montreal"],
    ["Which is the fastest land animal?", "Cheetah", "Lion", "Horse", "Greyhound"],
    ["How many minutes are in a day?", "1440", "1200", "2400", "960"],
    ["Water boils at what temperature at sea level?", "100 °C", "90 °C", "120 °C", "80 °C"],
    ["Which is the smallest prime number?", "2", "1", "3", "0"],
    ["What is a baby kangaroo called?", "Joey", "Cub", "Kit", "Calf"],
    ["Which continent is the Sahara Desert in?", "Africa", "Asia", "Australia", "South America"],
    ["How many bones does an adult human have?", "206", "186", "256", "306"],
    ["What colour do you get mixing blue and yellow paint?", "Green", "Purple", "Orange", "Brown"],
    ["Which instrument has 88 keys?", "Piano", "Accordion", "Organ", "Xylophone"],
    ["What is the hardest natural material?", "Diamond", "Granite", "Iron", "Quartz"]
  ],
  categories: [
    "Fruits", "Countries", "Things in a classroom", "Sports", "Animals with four legs", "Pizza toppings",
    "Things that are cold", "Movie snacks", "Things you find at the beach", "Musical instruments",
    "Things with wheels", "Ice cream flavours", "Things that fly", "Words that rhyme with 'bus'",
    "Things in a kitchen", "Vegetables", "School subjects", "Things that are purple"
  ],
  dares: [
    "Do your best robot voice for 20 seconds", "Say the alphabet backwards from J", "Make up a jingle for this bus",
    "Keep a straight face while everyone tries to make you laugh", "Speak like a sports commentator until your next turn",
    "Draw a cat in the air with your nose", "Give three compliments in ten seconds", "Do your best animal noise",
    "Tell a joke, even a terrible one", "Act out your morning in fifteen seconds"
  ]
};
