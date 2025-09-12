/**
 * Interface for Validators
 * Defines contract for validation operations
 */
class ValidatorInterface {
    /**
     * Validate input data
     * @param {*} data
     * @returns {boolean}
     * @throws {ValidationError}
     */
    validate(data) {
        throw new Error('validate method must be implemented');
    }

    /**
     * Get validation error message
     * @returns {string}
     */
    getErrorMessage() {
        throw new Error('getErrorMessage method must be implemented');
    }
}

module.exports = ValidatorInterface;
