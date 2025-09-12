const CustomerRepositoryInterface = require('../interfaces/customer.repository.interface');
const Customer = require('../models/customer.model');
const CustomerValidator = require('../validators/customer.validator');
const { CustomerAlreadyExistsError, CustomerNotFoundError } = require('../errors/banking.errors');

/**
 * Customer Service - Manages customer operations
 * Follows SRP, DIP, and OCP principles
 */
class CustomerService {
    constructor(customerRepository, customerValidator = null) {
        if (!(customerRepository instanceof CustomerRepositoryInterface)) {
            throw new Error('Customer repository must implement CustomerRepositoryInterface');
        }

        this.customerRepository = customerRepository;
        this.customerValidator = customerValidator || new CustomerValidator();
    }

    /**
     * Register a new customer (join bank)
     * @param {string} customerId
     * @param {string} name
     * @param {number} initialBalance
     * @returns {Promise<Customer>}
     */
    async joinBank(customerId, name, initialBalance = 0) {
        // Validate customer data
        this.customerValidator.validate({ id: customerId, name, balance: initialBalance });

        // Check if customer already exists
        const exists = await this.customerRepository.exists(customerId);
        if (exists) {
            throw new CustomerAlreadyExistsError(customerId);
        }

        // Create and save new customer
        const customer = new Customer(customerId, name, initialBalance);
        await this.customerRepository.save(customer);
        return customer;
    }

    /**
     * Get customer by ID
     * @param {string} customerId
     * @returns {Promise<Customer>}
     */
    async getCustomer(customerId) {
        const customer = await this.customerRepository.findById(customerId);
        if (!customer) {
            throw new CustomerNotFoundError(customerId);
        }
        return customer;
    }

    /**
     * Get all customers (for bank manager)
     * @returns {Promise<Customer[]>}
     */
    async getAllCustomers() {
        return await this.customerRepository.findAll();
    }

    /**
     * Deactivate customer account
     * @param {string} customerId
     * @returns {Promise<void>}
     */
    async deactivateCustomer(customerId) {
        const customer = await this.getCustomer(customerId);
        customer.deactivate();
        await this.customerRepository.save(customer);
    }

    /**
     * Activate customer account
     * @param {string} customerId
     * @returns {Promise<void>}
     */
    async activateCustomer(customerId) {
        const customer = await this.getCustomer(customerId);
        customer.activate();
        await this.customerRepository.save(customer);
    }

    /**
     * Check if customer exists
     * @param {string} customerId
     * @returns {Promise<boolean>}
     */
    async customerExists(customerId) {
        return await this.customerRepository.exists(customerId);
    }
}

module.exports = CustomerService;
