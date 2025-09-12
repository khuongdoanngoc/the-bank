const CustomerRepositoryInterface = require('../../src/interfaces/customer.repository.interface');
const { CustomerNotFoundError } = require('../../src/errors/banking.errors');

/**
 * Mock Customer Repository for testing
 * Implements in-memory storage
 */
class CustomerRepositoryMock extends CustomerRepositoryInterface {
    constructor() {
        super();
        this.customers = new Map();
    }

    async findById(customerId) {
        const customer = this.customers.get(customerId);
        if (!customer) {
            throw new CustomerNotFoundError(customerId);
        }
        return customer;
    }

    async save(customer) {
        this.customers.set(customer.getId(), customer);
        return customer;
    }

    async updateBalance(customerId, newBalance) {
        const customer = this.customers.get(customerId);
        if (!customer) {
            throw new CustomerNotFoundError(customerId);
        }
        customer.setBalance(newBalance);
    }

    async findAll() {
        return Array.from(this.customers.values());
    }

    async exists(customerId) {
        return this.customers.has(customerId);
    }

    // Test helper methods
    clear() {
        this.customers.clear();
    }

    getCustomerCount() {
        return this.customers.size;
    }
}

module.exports = CustomerRepositoryMock;
