const Transaction = require('../models/transaction.model');
const TransactionRepositoryInterface = require('../interfaces/transaction.repository.interface');
const { ValidationError, TransactionNotFoundError } = require('../errors/banking.errors');

/**
 * Transaction Service - Manages transaction operations
 * Follows SRP, DIP, and ISP principles
 */
class TransactionService {
    constructor(transactionRepository) {
        if (!(transactionRepository instanceof TransactionRepositoryInterface)) {
            throw new Error('Transaction repository must implement TransactionRepositoryInterface');
        }
        this.transactionRepository = transactionRepository;
    }

    /**
     * Create a new transaction
     * @param {string} customerId
     * @param {string} type
     * @param {number} amount
     * @param {number} balanceAfter
     * @param {string} description
     * @returns {Promise<Transaction>}
     */
    async createTransaction(customerId, type, amount, balanceAfter, description = '') {
        const transaction = new Transaction(customerId, type, amount, balanceAfter, description);
        await this.transactionRepository.save(transaction);
        return transaction;
    }

    /**
     * Get all transactions for a specific customer
     * @param {string} customerId
     * @returns {Promise<Transaction[]>}
     */
    async getCustomerTransactions(customerId) {
        if (!customerId || typeof customerId !== 'string') {
            throw new ValidationError('Customer ID is required and must be a string');
        }
        return await this.transactionRepository.findByCustomerId(customerId);
    }

    /**
     * Get all transactions (for bank manager)
     * @returns {Promise<Transaction[]>}
     */
    async getAllTransactions() {
        return await this.transactionRepository.findAll();
    }

    /**
     * Get transaction by ID
     * @param {string} transactionId
     * @returns {Promise<Transaction>}
     */
    async getTransactionById(transactionId) {
        if (!transactionId || typeof transactionId !== 'string') {
            throw new ValidationError('Transaction ID is required and must be a string');
        }

        const transaction = await this.transactionRepository.findById(transactionId);
        if (!transaction) {
            throw new TransactionNotFoundError(transactionId);
        }
        return transaction;
    }
}

module.exports = TransactionService;
