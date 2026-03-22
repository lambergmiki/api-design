import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";

/**
 * Extracts and verifies a JWT from the Authorization header.
 * Returns the decoded token payload, or null if missing or invalid.
 *
 * Auth-protected resolvers call requireAuth(user) which invokes user().
 * @param {object} req - The incoming request object
 * @returns {object|null} Decoded JWT payload, or null if missing or invalid
 */
export function extractUser(req) {
    const auth = req.headers.authorization || "";
    const token = auth.replace("Bearer ", "");
    if (!token) return null;
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return null;
    }
}

/**
 * Checks if a username already exists in the database.
 * @param {object} db - The database client from context
 * @param {string} username - The username to check
 * @throws {GraphQLError} If the username is already taken
 */
export async function assertUsernameAvailable(db, username) {
    const existing = await db.query("SELECT id FROM users WHERE username = $1", [
        username,
    ]);
    if (existing.rows.length > 0)
        throw new GraphQLError("Username already taken, please choose another", {
            extensions: { code: "BAD_USER_INPUT" },
        });
}

/**
 * Enforces JWT authentication for protected mutations (e.g. addGame, updateGame, deleteGame).
 * Invokes the lazy user function from context and throws if no valid token was provided.
 * @param {Function} userFn - The lazy user function from context: () => extractUser(req)
 * @returns {object} Decoded JWT payload if authentication succeeds
 * @throws {GraphQLError} If the user is not authenticated
 */
export function requireAuth(userFn) {
    const user = userFn();
    if (!user)
        throw new GraphQLError("Authentication required", {
            extensions: { code: "UNAUTHENTICATED" },
        });
    return user;
}
