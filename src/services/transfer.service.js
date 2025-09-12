const CustomerRepositoryInterface = require('../interfaces/customer.repository.interface');
const Transaction = require('../models/transaction.model');
const AmountValidator = require('../validators/amount.validator');
const BalanceValidator = require('../validators/balance.validator');
const { CustomerNotFoundError, ValidationError } = require('../errors/banking.errors');

/**
 * Transfer Service - Manages internal transfers between customers
 * Follows SRP, DIP, and OCP principles
 */
class TransferService {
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
     * Transfer money between customers
     * @param {string} fromCustomerId
     * @param {string} toCustomerId
     * @param {number} amount
     * @param {string} description
     * @returns {Promise<{fromTransaction: Transaction, toTransaction: Transaction}>}
     */
    async transfer(fromCustomerId, toCustomerId, amount, description = 'Internal Transfer') {
        // Validate inputs
        this.validateTransferInputs(fromCustomerId, toCustomerId, amount);
        this.amountValidator.validate(amount);

        // Get both customers
        const fromCustomer = await this.getCustomerById(fromCustomerId);
        const toCustomer = await this.getCustomerById(toCustomerId);

        // Validate sufficient funds
        this.balanceValidator.validate({
            currentBalance: fromCustomer.getBalance(),
            withdrawalAmount: amount,
        });

        // Calculate new balances
        const newFromBalance = fromCustomer.getBalance() - amount;
        const newToBalance = toCustomer.getBalance() + amount;

        // Update balances
        await this.customerRepository.updateBalance(fromCustomerId, newFromBalance);
        await this.customerRepository.updateBalance(toCustomerId, newToBalance);

        // Create transactions for both customers
        const fromTransaction = await this.transactionService.createTransaction(
            fromCustomerId,
            Transaction.TYPES.TRANSFER_OUT,
            -amount,
            newFromBalance,
            `${description} to ${toCustomer.getName()}`,
        );

        const toTransaction = await this.transactionService.createTransaction(
            toCustomerId,
            Transaction.TYPES.TRANSFER_IN,
            amount,
            newToBalance,
            `${description} from ${fromCustomer.getName()}`,
        );

        return {
            fromTransaction,
            toTransaction,
        };
    }

    /**
     * Validate transfer inputs
     * @param {string} fromCustomerId
     * @param {string} toCustomerId
     * @param {number} amount
     */
    validateTransferInputs(fromCustomerId, toCustomerId, amount) {
        if (!fromCustomerId || typeof fromCustomerId !== 'string') {
            throw new ValidationError('From customer ID is required and must be a string');
        }

        if (!toCustomerId || typeof toCustomerId !== 'string') {
            throw new ValidationError('To customer ID is required and must be a string');
        }

        if (fromCustomerId === toCustomerId) {
            throw new ValidationError('Cannot transfer to the same customer');
        }

        if (typeof amount !== 'number' || amount <= 0) {
            throw new ValidationError('Transfer amount must be a positive number');
        }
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

module.exports = TransferService;
