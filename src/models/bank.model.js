const { ValidationError } = require('../errors/banking.errors');

/**
 * Bank Model - Pure data model following SRP
 * Contains bank information and basic validation
 */
class Bank {
    constructor(name = 'Simple Bank') {
        this.validateName(name);

        this.name = name;
        this.createdAt = new Date();
        this.isActive = true;
    }

    validateName(name) {
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            throw new ValidationError('Bank name is required and must be a non-empty string');
        }
    }

    // Getters
    getName() {
        return this.name;
    }

    getCreatedAt() {
        return this.createdAt;
    }

    isBankActive() {
        return this.isActive;
    }

    // Setters with validation
    setName(name) {
        this.validateName(name);
        this.name = name;
    }

    activate() {
        this.isActive = true;
    }

    deactivate() {
        this.isActive = false;
    }

    // Utility methods
    toJSON() {
        return {
            name: this.name,
            createdAt: this.createdAt,
            isActive: this.isActive,
        };
    }
}

module.exports = Bank;
