{
  "entities": {
    "PlayerState": {
      "title": "Player Game State",
      "description": "The complete game stats, inventory, and upgrades of a player.",
      "type": "object",
      "properties": {
        "userId": {
          "type": "string",
          "description": "The Firebase Auth UID of the player"
        },
        "stats": {
          "type": "object",
          "description": "GameStats map of currencies and parameters"
        },
        "inventory": {
          "type": "array",
          "description": "List of ObtainedEntity objects"
        },
        "upgrades": {
          "type": "array",
          "description": "List of current upgrades and levels"
        },
        "unlockedThemes": {
          "type": "array",
          "description": "List of unlocked theme IDs"
        },
        "updatedAt": {
          "type": "string",
          "format": "date-time",
          "description": "Server boundary update time"
        }
      },
      "required": [
        "userId",
        "stats",
        "inventory",
        "upgrades",
        "unlockedThemes",
        "updatedAt"
      ]
    }
  },
  "firestore": {
    "/players/{userId}": {
      "schema": "PlayerState",
      "description": "Personal game progression and ledger of harvested items per singular user profile document."
    }
  }
}
