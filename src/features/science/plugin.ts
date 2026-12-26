import {makePlugin, type Course} from '../discovery/model';

export const course: Course = {
  "route": "Science",
  "title": "Wild Wonders",
  "description": "Follow animal tracks, grow flowers and chase clouds.",
  "icon": "leaf",
  "tint": "#047857",
  "tintBg": "#D1FAE5",
  "darkTintBg": "#064E3B",
  "missions": [
    {
      "id": "seeds",
      "title": "Grow a sunflower",
      "cards": [
        "🌱 Sprout",
        "🌻 Flower",
        "🌰 Seed"
      ],
      "clues": [
        "Find the tiny plant with its first leaves.",
        "Which part attracts visiting bees?",
        "What can we plant to start again?"
      ]
    },
    {
      "id": "parts",
      "title": "Plant detectives",
      "cards": [
        "🍃 Leaf",
        "🌼 Flower",
        "🥕 Root"
      ],
      "clues": [
        "Find the green part that uses sunlight to make food.",
        "Which part has petals?",
        "Find the carrot part that grows underground."
      ]
    },
    {
      "id": "weather",
      "title": "Weather watch",
      "cards": [
        "🌧️ Rain",
        "🌬️ Wind",
        "☀️ Sunshine"
      ],
      "clues": [
        "What fills a puddle with water?",
        "What makes a flag flap?",
        "What makes a bright patch on the ground on a clear day?"
      ]
    },
    {
      "id": "animals",
      "title": "Animal homes",
      "cards": [
        "🪺 Nest",
        "🕸️ Web",
        "🐚 Shell"
      ],
      "clues": [
        "Where can a robin lay its eggs?",
        "What does a spider spin to catch flies?",
        "What does a snail carry on its back?"
      ]
    },
    {
      "id": "bodies",
      "title": "Animal coats",
      "cards": [
        "🐟 Fish",
        "🦜 Parrot",
        "🐑 Sheep"
      ],
      "clues": [
        "Find the swimmer with scales and fins.",
        "Who has feathers and a curved beak?",
        "Whose wool can become a jumper?"
      ]
    },
    {
      "id": "cycle",
      "title": "Butterfly garden",
      "cards": [
        "🐛 Caterpillar",
        "🦋 Butterfly",
        "🥚 Egg"
      ],
      "clues": [
        "Who munches leaves before making a chrysalis?",
        "Which adult has colourful wings?",
        "What does a baby caterpillar hatch from?"
      ]
    },
    {
      "id": "senses",
      "title": "Sense safari",
      "cards": [
        "👂 Ear",
        "👃 Nose",
        "👁️ Eye"
      ],
      "clues": [
        "What hears the bird singing?",
        "What smells a rose?",
        "What sees the colours of a butterfly?"
      ]
    },
    {
      "id": "water",
      "title": "Water lab",
      "cards": [
        "🧊 Ice",
        "💧 Water",
        "☁️ Cloud"
      ],
      "clues": [
        "Which is frozen solid?",
        "What drips from a tap?",
        "Where do tiny droplets gather high in the sky?"
      ]
    },
    {
      "id": "sky",
      "title": "Sky explorers",
      "cards": [
        "🌙 Moon",
        "🌍 Earth",
        "☀️ Sun"
      ],
      "clues": [
        "What travels around Earth and reflects sunlight?",
        "Which planet is our home?",
        "Which star gives us daylight?"
      ]
    },
    {
      "id": "materials",
      "title": "Material hunt",
      "cards": [
        "🪵 Wood",
        "🧊 Ice",
        "🧶 Wool"
      ],
      "clues": [
        "What comes from a tree trunk?",
        "Which one melts into water in a warm room?",
        "What soft fibre can come from sheep?"
      ]
    },
    {
      "id": "motion",
      "title": "Toy workshop",
      "cards": [
        "⚽ Ball",
        "🪁 Kite",
        "🚂 Train"
      ],
      "clues": [
        "Which round toy rolls when kicked?",
        "Which toy flies on a string in the wind?",
        "What travels along rails?"
      ]
    },
    {
      "id": "light",
      "title": "Light lab",
      "cards": [
        "🔦 Torch",
        "🪞 Mirror",
        "🌑 Shadow"
      ],
      "clues": [
        "Which tool makes a beam when switched on?",
        "Which surface lets you see your reflection?",
        "What dark shape appears when you block light?"
      ]
    }
  ]
};
export const sciencePlugin = makePlugin(course);
