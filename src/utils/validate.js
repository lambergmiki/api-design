import { GraphQLError } from "graphql";

/**
 * Asserts that a value is a valid integer.
 * Does not convert the actual value.
 * @param {*} value - The value to check
 * @param {string} fieldName - Used in the error message
 * @throws {GraphQLError} If the value is not a valid integer
 */
export function assertInteger(value, fieldName = "appid") {
    if (!Number.isInteger(Number(value))) {
        throw new GraphQLError(`Invalid input: ${fieldName} must be a number`, {
            extensions: { code: "BAD_REQUEST" },
        });
    }
}

/**
 * Asserts that a resource was found in the database.
 * @param {*} row - The database row to check
 * @param {string} resourceName - Used in the error message
 * @param {string} identifier - The value used to look up the resource
 * @throws {GraphQLError} If the row is null or undefined
 */
export function assertFound(row, resourceName, identifier) {
    if (!row) {
        throw new GraphQLError(`${resourceName} ${identifier} not found`, {
            extensions: { code: "NOT_FOUND" },
        });
    }
}

/**
 * Asserts that a string value is not empty or whitespace.
 * @param {string} value - The value to check
 * @param {string} fieldName - Used in the error message
 * @throws {GraphQLError} If the value is empty or whitespace
 */
export function assertNotEmpty(value, fieldName) {
    if (!value.trim()) {
        throw new GraphQLError(`${fieldName} cannot be empty`, {
            extensions: { code: "BAD_REQUEST" },
        });
    }
}
