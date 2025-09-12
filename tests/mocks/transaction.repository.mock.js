const TransactionRepositoryInterface = require('../../src/interfaces/transaction.repository.interface');
const { TransactionNotFoundError } = require('../../src/errors/banking.errors');

/**
 * Mock Transaction Repository for testing
 * Implements in-memory storage
 */
class TransactionRepositoryMock extends TransactionRepositoryInterface {
    constructor() {
        super();
        this.transactions = new Map();
    }

    async save(transaction) {
        this.transactions.set(transaction.getId(), transaction);
        return transaction;
    }

    async findByCustomerId(customerId) {
        return Array.from(this.transactions.values())
            .filter(transaction => transaction.getCustomerId() === customerId)
            .sort((a, b) => b.getTimestamp() - a.getTimestamp()); // Latest first
    }

    async findAll() {
        return Array.from(this.transactions.values()).sort((a, b) => b.getTimestamp() - a.getTimestamp()); // Latest first
    }

    async findById(transactionId) {
        const transaction = this.transactions.get(transactionId);
        if (!transaction) {
            throw new TransactionNotFoundError(transactionId);
        }
        return transaction;
    }

    // Test helper methods
    clear() {
        this.transactions.clear();
    }

    getTransactionCount() {
        return this.transactions.size;
    }

    getTransactionsByType(type) {
        return Array.from(this.transactions.values()).filter(transaction => transaction.getType() === type);
    }
}

module.exports = TransactionRepositoryMock;
