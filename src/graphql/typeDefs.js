/**
 * A schema is a collection of type definitions (hence "typeDefs")
 * that together define the "shape" of queries that are executed against
 * your data.
 */
export const typeDefs = `#graphql

# Each type defines the queryable fields available to the client for that resource.

  """Represents a game in the database."""
  type Game {
    appid: ID!
    name: String
    developer: String
    publisher: String
    genres: String
    price: Float
    release_date: String
  }

  """
  Represents a developer derived from the games table.
  games_developed returns a list of Game objects, so any field
  defined on Game can be requested by the client (e.g. price, genres etc.).
  """
  type Developer {
    name: String
    games_developed: [Game]
  }

  """
  Represents a publisher derived from the games table.
  games_published returns a list of Game objects, so any field
  defined on Game can be requested by the client (e.g. price, genres etc.).
  """
type Publisher {
    name: String
    games_published: [Game]
}

"""Wraps a list of games with pagination metadata."""
type GameConnection {
  games: [Game]
  totalCount: Int
  limit: Int
  offset: Int
}

  # The "Query" type lists all available queries clients can execute,
  # along with the return type for each.
  type Query {
  """Fetch all games, optionally filtering by genre. Supports pagination."""
  games(genre: String, limit: Int, offset: Int): GameConnection

    """Fetch a single game by its appid."""
    game(id: ID!): Game

    """Fetch a single developer and their games by name."""
    developer(name: String!): Developer

    """Fetch a single publisher and their games by name."""
    publisher(name: String!): Publisher
  }

  """Returned after a successful register or login"""
  type AuthPayload {
  token: String!
  }

"""
Available write operations.
All mutations require a valid JWT (TODO) in the Authorization header.
"""
  type Mutation {
    """Add a new game. Only name is required."""
    addGame(
      name: String!
      developer: String
      publisher: String
      genres: String
      price: Float
      release_date: String
    ): Game

    """Update an existing game by its appid."""
    updateGame(
      appid: ID!
      name: String
      developer: String
      publisher: String
      genres: String
      price: Float
      release_date: String
    ): Game

    """Delete a game by its appid."""
    deleteGame(appid: ID!): Game

    """Register a new user. Returns a JWT token on success."""
    register(username: String!, password: String!): AuthPayload

    """Login and receive a JWT token on success."""
    login(username: String!, password: String!): AuthPayload
  }
`;
