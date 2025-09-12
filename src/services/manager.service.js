const CustomerRepositoryInterface = require('../interfaces/customer.repository.interface');
const TransactionRepositoryInterface = require('../interfaces/transaction.repository.interface');

/**
 * Manager Service - Provides bank manager functionality
 * Follows SRP and DIP principles
 */
class ManagerService {
    constructor(customerRepository, transactionRepository) {
        if (!(customerRepository instanceof CustomerRepositoryInterface)) {
            throw new Error('Customer repository must implement CustomerRepositoryInterface');
        }
        if (!(transactionRepository instanceof TransactionRepositoryInterface)) {
            throw new Error('Transaction repository must implement TransactionRepositoryInterface');
        }

        this.customerRepository = customerRepository;
        this.transactionRepository = transactionRepository;
    }

    /**
     * Get total balance across all customers
     * @returns {Promise<number>}
     */
    async getTotalBalance() {
        const customers = await this.customerRepository.findAll();
        return customers.reduce((total, customer) => total + customer.getBalance(), 0);
    }

    /**
     * Get all transactions in the system
     * @returns {Promise<Transaction[]>}
     */
    async getAllTransactions() {
        return await this.transactionRepository.findAll();
    }

    /**
     * Get all customers in the system
     * @returns {Promise<Customer[]>}
     */
    async getAllCustomers() {
        return await this.customerRepository.findAll();
    }

    /**
     * Get bank statistics
     * @returns {Promise<Object>}
     */
    async getBankStatistics() {
        const customers = await this.customerRepository.findAll();
        const transactions = await this.transactionRepository.findAll();

        const totalBalance = customers.reduce((total, customer) => total + customer.getBalance(), 0);
        const activeCustomers = customers.filter(customer => customer.isCustomerActive()).length;
        const totalCustomers = customers.length;

        // Calculate transaction statistics
        const transactionsByType = transactions.reduce((acc, transaction) => {
            acc[transaction.getType()] = (acc[transaction.getType()] || 0) + 1;
            return acc;
        }, {});

        return {
            totalBalance,
            totalCustomers,
            activeCustomers,
            totalTransactions: transactions.length,
            transactionsByType,
            averageBalance: totalCustomers > 0 ? totalBalance / totalCustomers : 0,
        };
    }

    /**
     * Get customers with balances above a threshold
     * @param {number} threshold
     * @returns {Promise<Customer[]>}
     */
    async getCustomersAboveBalance(threshold = 1000) {
        const customers = await this.customerRepository.findAll();
        return customers.filter(customer => customer.getBalance() > threshold);
    }

    /**
     * Get customers with balances below a threshold
     * @param {number} threshold
     * @returns {Promise<Customer[]>}
     */
    async getCustomersBelowBalance(threshold = 100) {
        const customers = await this.customerRepository.findAll();
        return customers.filter(customer => customer.getBalance() < threshold);
    }

    /**
     * Get transaction history for a date range
     * @param {Date} startDate
     * @param {Date} endDate
     * @returns {Promise<Transaction[]>}
     */
    async getTransactionsByDateRange(startDate, endDate) {
        const allTransactions = await this.transactionRepository.findAll();
        return allTransactions.filter(transaction => {
            const transactionDate = transaction.getTimestamp();
            return transactionDate >= startDate && transactionDate <= endDate;
        });
    }
}

module.exports = ManagerService;
