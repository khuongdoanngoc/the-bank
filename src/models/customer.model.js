const { ValidationError } = require('../errors/banking.errors');

/**
 * Customer Model - Pure data model following SRP
 * Only contains data and basic validation, no business logic
 */
class Customer {
    constructor(id, name, initialBalance = 0) {
        this.validateConstructorParams(id, name, initialBalance);

        this.id = id;
        this.name = name;
        this.balance = initialBalance;
        this.createdAt = new Date();
        this.isActive = true;
    }

    validateConstructorParams(id, name, balance) {
        if (!id || typeof id !== 'string') {
            throw new ValidationError('Customer ID is required and must be a string');
        }
        if (!name || typeof name !== 'string') {
            throw new ValidationError('Customer name is required and must be a string');
        }
        if (typeof balance !== 'number' || balance < 0) {
            throw new ValidationError('Initial balance must be a non-negative number');
        }
    }

    // Getters
    getId() {
        return this.id;
    }

    getName() {
        return this.name;
    }

    getBalance() {
        return this.balance;
    }

    getCreatedAt() {
        return this.createdAt;
    }

    isCustomerActive() {
        return this.isActive;
    }

    // Setters with validation
    setBalance(balance) {
        if (typeof balance !== 'number' || balance < 0) {
            throw new ValidationError('Balance must be a non-negative number');
        }
        this.balance = balance;
    }

    deactivate() {
        this.isActive = false;
    }

    activate() {
        this.isActive = true;
    }

    // Utility methods
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            balance: this.balance,
            createdAt: this.createdAt,
            isActive: this.isActive,
        };
    }
}

module.exports = Customer;
