const gamesQuery = `
  query Games($limit: Int, $sortOrder: String) {
    games(limit: $limit, sortOrder: $sortOrder) {
      games {
        name
        positive_ratings
      }
    }
  }
`;
export default gamesQuery;
