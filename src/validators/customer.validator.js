const ValidatorInterface = require('../interfaces/validator.interface');
const { ValidationError } = require('../errors/banking.errors');

/**
 * Customer Validator - Validates customer data
 * Follows SRP and implements OCP through strategy pattern
 */
class CustomerValidator extends ValidatorInterface {
    validate(customerData) {
        const { id, name, balance } = customerData;

        this.validateId(id);
        this.validateName(name);
        this.validateBalance(balance);

        return true;
    }

    validateId(id) {
        if (!id || typeof id !== 'string' || id.trim().length === 0) {
            throw new ValidationError('Customer ID is required and must be a non-empty string');
        }

        // Additional ID format validation can be added here
        if (id.length < 3 || id.length > 50) {
            throw new ValidationError('Customer ID must be between 3 and 50 characters');
        }
    }

    validateName(name) {
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            throw new ValidationError('Customer name is required and must be a non-empty string');
        }

        if (name.length < 2 || name.length > 100) {
            throw new ValidationError('Customer name must be between 2 and 100 characters');
        }

        // Check for valid name characters (letters, spaces, hyphens, apostrophes, and unicode letters)
        const nameRegex = /^[\p{L}\s'-]+$/u;
        if (!nameRegex.test(name)) {
            throw new ValidationError('Customer name can only contain letters, spaces, hyphens, and apostrophes');
        }
    }

    validateBalance(balance) {
        if (balance !== undefined) {
            if (typeof balance !== 'number' || balance < 0) {
                throw new ValidationError('Initial balance must be a non-negative number');
            }
        }
    }

    getErrorMessage() {
        return 'Customer data validation failed';
    }
}

module.exports = CustomerValidator;
