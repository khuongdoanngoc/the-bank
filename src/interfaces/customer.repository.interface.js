/**
 * Interface for Customer Repository
 * Defines contract for customer data operations
 */
class CustomerRepositoryInterface {
    /**
     * Find customer by ID
     * @param {string} customerId
     * @returns {Promise<Customer>}
     */
    async findById(customerId) {
        throw new Error('findById method must be implemented');
    }

    /**
     * Save customer
     * @param {Customer} customer
     * @returns {Promise<Customer>}
     */
    async save(customer) {
        throw new Error('save method must be implemented');
    }

    /**
     * Update customer balance
     * @param {string} customerId
     * @param {number} newBalance
     * @returns {Promise<void>}
     */
    async updateBalance(customerId, newBalance) {
        throw new Error('updateBalance method must be implemented');
    }

    /**
     * Get all customers
     * @returns {Promise<Customer[]>}
     */
    async findAll() {
        throw new Error('findAll method must be implemented');
    }

    /**
     * Check if customer exists
     * @param {string} customerId
     * @returns {Promise<boolean>}
     */
    async exists(customerId) {
        throw new Error('exists method must be implemented');
    }
}

module.exports = CustomerRepositoryInterface;
