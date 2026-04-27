const gamesQuery = `
  query Games($limit: Int, $sortOrder: String, $genre: String, $offset: Int) {
    games(limit: $limit, sortOrder: $sortOrder, genre: $genre, offset: $offset) {
      games {
        name
        positive_ratings
      }
    }
  }
`;
export default gamesQuery;
