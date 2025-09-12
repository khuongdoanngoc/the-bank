const CustomerRepositoryInterface = require('../interfaces/customer.repository.interface');
const Transaction = require('../models/transaction.model');
const AmountValidator = require('../validators/amount.validator');
const BalanceValidator = require('../validators/balance.validator');
const { CustomerNotFoundError } = require('../errors/banking.errors');

/**
 * Balance Service - Manages customer balance operations
 * Follows SRP, DIP, and uses strategy pattern for validation (OCP)
 */
class BalanceService {
    constructor(customerRepository, transactionService, amountValidator = null, balanceValidator = null) {
        if (!(customerRepository instanceof CustomerRepositoryInterface)) {
            throw new Error('Customer repository must implement CustomerRepositoryInterface');
        }
    
        this.customerRepository = customerRepository;
        this.transactionService = transactionService;
        this.amountValidator = amountValidator || new AmountValidator();
        this.balanceValidator = balanceValidator || new BalanceValidator();
    }

    /**
     * Deposit money to customer account
     * @param {string} customerId
     * @param {number} amount
     * @param {string} description
     * @returns {Promise<Transaction>}
     */
    async deposit(customerId, amount, description = 'Deposit') {
        this.amountValidator.validate(amount);

        const customer = await this.getCustomerById(customerId);
        const newBalance = customer.getBalance() + amount;

        await this.customerRepository.updateBalance(customerId, newBalance);
        return await this.transactionService.createTransaction(
            customerId,
            Transaction.TYPES.DEPOSIT,
            amount,
            newBalance,
            description,
        );
    }

    /**
     * Withdraw money from customer account
     * @param {string} customerId
     * @param {number} amount
     * @param {string} description
     * @returns {Promise<Transaction>}
     */
    async withdraw(customerId, amount, description = 'Withdrawal') {
        this.amountValidator.validate(amount);

        const customer = await this.getCustomerById(customerId);

        // Validate sufficient funds
        this.balanceValidator.validate({
            currentBalance: customer.getBalance(),
            withdrawalAmount: amount,
        });

        const newBalance = customer.getBalance() - amount;
        await this.customerRepository.updateBalance(customerId, newBalance);

        return await this.transactionService.createTransaction(
            customerId,
            Transaction.TYPES.WITHDRAWAL,
            -amount,
            newBalance,
            description,
        );
    }

    /**
     * Get customer balance
     * @param {string} customerId
     * @returns {Promise<number>}
     */
    async getBalance(customerId) {
        const customer = await this.getCustomerById(customerId);
        return customer.getBalance();
    }

    /**
     * Helper method to get customer by ID with error handling
     * @param {string} customerId
     * @returns {Promise<Customer>}
     */
    async getCustomerById(customerId) {
        const customer = await this.customerRepository.findById(customerId);
        if (!customer) {
            throw new CustomerNotFoundError(customerId);
        }
        return customer;
    }
}

module.exports = BalanceService;