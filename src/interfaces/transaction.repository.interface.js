/**
 * Interface for Transaction Repository
 * Defines contract for transaction data operations
 */
class TransactionRepositoryInterface {
    /**
     * Save transaction
     * @param {Transaction} transaction
     * @returns {Promise<Transaction>}
     */
    async save(transaction) {
        throw new Error('save method must be implemented');
    }

    /**
     * Find transactions by customer ID
     * @param {string} customerId
     * @returns {Promise<Transaction[]>}
     */
    async findByCustomerId(customerId) {
        throw new Error('findByCustomerId method must be implemented');
    }

    /**
     * Get all transactions
     * @returns {Promise<Transaction[]>}
     */
    async findAll() {
        throw new Error('findAll method must be implemented');
    }

    /**
     * Find transaction by ID
     * @param {string} transactionId
     * @returns {Promise<Transaction>}
     */
    async findById(transactionId) {
        throw new Error('findById method must be implemented');
    }
}

module.exports = TransactionRepositoryInterface;
