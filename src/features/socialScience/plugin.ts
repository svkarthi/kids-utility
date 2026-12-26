import {makePlugin, type Course} from '../discovery/model';

export const course: Course = {
  "route": "SocialScience",
  "title": "Town Trails",
  "description": "Hop on a train, meet neighbours and hunt for landmarks.",
  "icon": "earth",
  "tint": "#6941C6",
  "tintBg": "#EDE9FE",
  "darkTintBg": "#4C1D95",
  "missions": [
    {
      "id": "school",
      "title": "Around school",
      "cards": [
        "📚 Library",
        "🛝 Playground",
        "🏫 Classroom"
      ],
      "clues": [
        "Where can we borrow a storybook?",
        "Where can we climb and slide?",
        "Where does our class meet for lessons?"
      ]
    },
    {
      "id": "helpers",
      "title": "Meet our helpers",
      "cards": [
        "🧑‍🌾 Farmer",
        "🧑‍🏫 Teacher",
        "🧑‍🚒 Firefighter"
      ],
      "clues": [
        "Who grows rice in fields?",
        "Who helps a class learn to read?",
        "Who works with a crew to put out fires?"
      ]
    },
    {
      "id": "town",
      "title": "Town tour",
      "cards": [
        "🏥 Hospital",
        "🏤 Post office",
        "🚉 Station"
      ],
      "clues": [
        "Where do doctors care for patients?",
        "Where can we mail a letter?",
        "Where can we board a train?"
      ]
    },
    {
      "id": "map",
      "title": "Map symbols",
      "cards": [
        "🟦 River",
        "🌲 Forest",
        "⛰️ Mountain"
      ],
      "clues": [
        "Our map uses a blue square for water. Find the river.",
        "Find the tree symbol for a place with many trees.",
        "Find the rocky peak."
      ]
    },
    {
      "id": "land",
      "title": "Land and water",
      "cards": [
        "🏝️ Island",
        "🏜️ Desert",
        "🏖️ Beach"
      ],
      "clues": [
        "Find land surrounded by water on every side.",
        "Which region gets very little rain?",
        "Where do waves meet a sandy shore?"
      ]
    },
    {
      "id": "journey",
      "title": "Plan a journey",
      "cards": [
        "🚢 Ship",
        "🚆 Train",
        "✈️ Plane"
      ],
      "clues": [
        "Choose a vessel to sail across the sea.",
        "Choose a vehicle that follows tracks.",
        "Which vehicle flies above the clouds?"
      ]
    },
    {
      "id": "farm",
      "title": "Farm to market",
      "cards": [
        "🌾 Field",
        "🚚 Truck",
        "🏪 Shop"
      ],
      "clues": [
        "Where does a farmer grow wheat?",
        "What carries sacks along the road?",
        "Where can families buy flour?"
      ]
    },
    {
      "id": "time",
      "title": "A day together",
      "cards": [
        "🌅 Morning",
        "🌞 Noon",
        "🌇 Evening"
      ],
      "clues": [
        "When does the sun rise?",
        "What do we call twelve in the middle of the day?",
        "When does the sun set?"
      ]
    },
    {
      "id": "history",
      "title": "Then and now",
      "cards": [
        "✉️ Letter",
        "☎️ Telephone",
        "📱 Smartphone"
      ],
      "clues": [
        "Find a message we can seal in an envelope.",
        "Find the old desk phone with a handset.",
        "Which pocket device lets us make video calls?"
      ]
    },
    {
      "id": "places",
      "title": "Our place in the world",
      "cards": [
        "🏙️ Coimbatore",
        "🗺️ Tamil Nadu",
        "🇮🇳 India"
      ],
      "clues": [
        "Which is a city in Tamil Nadu?",
        "Which state includes Coimbatore and Chennai?",
        "Which country includes Tamil Nadu?"
      ]
    },
    {
      "id": "community",
      "title": "Shared spaces",
      "cards": [
        "🗑️ Bin",
        "🚰 Tap",
        "📚 Shelf"
      ],
      "clues": [
        "Where should a used tissue go?",
        "What should we turn off after washing our hands?",
        "Where do books belong after reading?"
      ]
    },
    {
      "id": "memory",
      "title": "Family history",
      "cards": [
        "📷 Photo",
        "📆 Calendar",
        "🎙️ Recording"
      ],
      "clues": [
        "What can show us how a street looked long ago?",
        "What helps us find the date of a birthday?",
        "What can let us hear a grandparent telling a story again?"
      ]
    }
  ]
};
export const socialSciencePlugin = makePlugin(course);
