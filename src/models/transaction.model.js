const { ValidationError } = require('../errors/banking.errors');

/**
 * Transaction Model - Pure data model following SRP
 * Contains transaction data and basic validation
 */
class Transaction {
    static TYPES = {
        DEPOSIT: 'DEPOSIT',
        WITHDRAWAL: 'WITHDRAWAL',
        TRANSFER_IN: 'TRANSFER_IN',
        TRANSFER_OUT: 'TRANSFER_OUT',
    };

    constructor(customerId, type, amount, balanceAfter, description = '') {
        this.validateConstructorParams(customerId, type, amount, balanceAfter);

        this.id = this.generateId();
        this.customerId = customerId;
        this.type = type;
        this.amount = amount;
        this.balanceAfter = balanceAfter;
        this.description = description;
        this.timestamp = new Date();
    }

    validateConstructorParams(customerId, type, amount, balanceAfter) {
        if (!customerId || typeof customerId !== 'string') {
            throw new ValidationError('Customer ID is required and must be a string');
        }
        if (!type || !Object.values(Transaction.TYPES).includes(type)) {
            throw new ValidationError(
                `Transaction type is required and must be one of: ${Object.values(Transaction.TYPES).join(', ')}`,
            );
        }
        if (typeof amount !== 'number') {
            throw new ValidationError('Amount must be a number');
        }
        if (typeof balanceAfter !== 'number' || balanceAfter < 0) {
            throw new ValidationError('Balance after transaction must be a non-negative number');
        }
    }

    generateId() {
        return Date.now() + Math.random().toString(36).substring(2);
    }

    // Getters
    getId() {
        return this.id;
    }

    getCustomerId() {
        return this.customerId;
    }

    getType() {
        return this.type;
    }

    getAmount() {
        return this.amount;
    }

    getBalanceAfter() {
        return this.balanceAfter;
    }

    getDescription() {
        return this.description;
    }

    getTimestamp() {
        return this.timestamp;
    }

    // Utility methods for formatting
    getFormattedAmount() {
        return this.amount.toFixed(2);
    }

    getFormattedBalance() {
        return this.balanceAfter.toFixed(2);
    }

    toString() {
        return `${this.timestamp.toISOString()} - ${
            this.type
        }: ${this.getFormattedAmount()} (Balance: ${this.getFormattedBalance()}) - ${this.description}`;
    }

    toJSON() {
        return {
            id: this.id,
            customerId: this.customerId,
            type: this.type,
            amount: this.amount,
            balanceAfter: this.balanceAfter,
            description: this.description,
            timestamp: this.timestamp,
        };
    }
}

module.exports = Transaction;
