const CustomerService = require('../../src/services/customer.service');
const BalanceService = require('../../src/services/balance.service');
const TransactionService = require('../../src/services/transaction.service');
const TransferService = require('../../src/services/transfer.service');
const ManagerService = require('../../src/services/manager.service');
const CustomerRepositoryMock = require('../mocks/customer.repository.mock');
const TransactionRepositoryMock = require('../mocks/transaction.repository.mock');
const Transaction = require('../../src/models/transaction.model');

describe('Banking System Integration Tests', () => {
    let customerService;
    let balanceService;
    let transactionService;
    let transferService;
    let managerService;
    let customerRepository;
    let transactionRepository;

    beforeEach(() => {
        customerRepository = new CustomerRepositoryMock();
        transactionRepository = new TransactionRepositoryMock();

        customerService = new CustomerService(customerRepository);
        transactionService = new TransactionService(transactionRepository);
        balanceService = new BalanceService(customerRepository, transactionService);
        transferService = new TransferService(customerRepository, transactionService);
        managerService = new ManagerService(customerRepository, transactionRepository);
    });

    afterEach(() => {
        customerRepository.clear();
        transactionRepository.clear();
    });

    describe('Complete Banking Workflow', () => {
        test('should handle complete customer journey', async () => {
            // Customer joins bank
            const customer1 = await customerService.joinBank('CUST001', 'John Doe', 1000);
            const customer2 = await customerService.joinBank('CUST002', 'Jane Smith', 500);

            expect(customer1.getId()).toBe('CUST001');
            expect(customer2.getId()).toBe('CUST002');

            // Check initial balances
            expect(await balanceService.getBalance('CUST001')).toBe(1000);
            expect(await balanceService.getBalance('CUST002')).toBe(500);

            // Customer 1 deposits money
            const depositTx = await balanceService.deposit('CUST001', 500, 'Salary deposit');
            expect(depositTx.getType()).toBe(Transaction.TYPES.DEPOSIT);
            expect(await balanceService.getBalance('CUST001')).toBe(1500);

            // Customer 1 withdraws money
            const withdrawTx = await balanceService.withdraw('CUST001', 200, 'ATM withdrawal');
            expect(withdrawTx.getType()).toBe(Transaction.TYPES.WITHDRAWAL);
            expect(await balanceService.getBalance('CUST001')).toBe(1300);

            // Customer 1 transfers money to Customer 2
            const transferResult = await transferService.transfer('CUST001', 'CUST002', 300, 'Friend payment');
            expect(transferResult.fromTransaction.getType()).toBe(Transaction.TYPES.TRANSFER_OUT);
            expect(transferResult.toTransaction.getType()).toBe(Transaction.TYPES.TRANSFER_IN);

            // Check final balances
            expect(await balanceService.getBalance('CUST001')).toBe(1000);
            expect(await balanceService.getBalance('CUST002')).toBe(800);

            // Check transaction history
            const cust1Transactions = await transactionService.getCustomerTransactions('CUST001');
            const cust2Transactions = await transactionService.getCustomerTransactions('CUST002');

            expect(cust1Transactions).toHaveLength(3); // deposit, withdraw, transfer out
            expect(cust2Transactions).toHaveLength(1); // transfer in

            // Bank manager views
            const totalBalance = await managerService.getTotalBalance();
            expect(totalBalance).toBe(1800); // 1000 + 800

            const allTransactions = await managerService.getAllTransactions();
            expect(allTransactions).toHaveLength(4);

            const bankStats = await managerService.getBankStatistics();
            expect(bankStats.totalBalance).toBe(1800);
            expect(bankStats.totalCustomers).toBe(2);
            expect(bankStats.activeCustomers).toBe(2);
            expect(bankStats.totalTransactions).toBe(4);
        });

        test('should prevent overdrafts and maintain data consistency', async () => {
            // Create customer with limited balance
            await customerService.joinBank('CUST001', 'John Doe', 100);

            // Try to withdraw more than available - should fail
            await expect(balanceService.withdraw('CUST001', 150)).rejects.toThrow();

            // Balance should remain unchanged
            expect(await balanceService.getBalance('CUST001')).toBe(100);

            // No transaction should be created for failed withdrawal
            const transactions = await transactionService.getCustomerTransactions('CUST001');
            expect(transactions).toHaveLength(0);

            // Try to transfer more than available - should fail
            await customerService.joinBank('CUST002', 'Jane Smith', 0);

            await expect(transferService.transfer('CUST001', 'CUST002', 150)).rejects.toThrow();

            // Both balances should remain unchanged
            expect(await balanceService.getBalance('CUST001')).toBe(100);
            expect(await balanceService.getBalance('CUST002')).toBe(0);

            // Successful withdrawal at limit should work
            await balanceService.withdraw('CUST001', 100);
            expect(await balanceService.getBalance('CUST001')).toBe(0);
        });

        test('should handle multiple customers and complex transactions', async () => {
            // Create multiple customers
            const customers = [
                { id: 'CUST001', name: 'Alice Johnson', balance: 1000 },
                { id: 'CUST002', name: 'Bob Wilson', balance: 2000 },
                { id: 'CUST003', name: 'Charlie Brown', balance: 500 },
            ];

            for (const customerData of customers) {
                await customerService.joinBank(customerData.id, customerData.name, customerData.balance);
            }

            // Perform various operations
            await balanceService.deposit('CUST001', 500); // Alice: 1500
            await balanceService.withdraw('CUST002', 300); // Bob: 1700
            await transferService.transfer('CUST001', 'CUST003', 200); // Alice: 1300, Charlie: 700
            await transferService.transfer('CUST002', 'CUST001', 400); // Bob: 1300, Alice: 1700

            // Verify final balances
            expect(await balanceService.getBalance('CUST001')).toBe(1700);
            expect(await balanceService.getBalance('CUST002')).toBe(1300);
            expect(await balanceService.getBalance('CUST003')).toBe(700);

            // Verify total balance is conserved
            const totalBalance = await managerService.getTotalBalance();
            expect(totalBalance).toBe(3700); // Original total: 3500, plus deposit: 500

            // Verify transaction counts
            const allTransactions = await managerService.getAllTransactions();
            expect(allTransactions).toHaveLength(6); // 1 deposit + 1 withdrawal + 4 transfers (2 transfers = 4 transactions)

            // Check transaction types distribution
            const bankStats = await managerService.getBankStatistics();
            expect(bankStats.transactionsByType[Transaction.TYPES.DEPOSIT]).toBe(1);
            expect(bankStats.transactionsByType[Transaction.TYPES.WITHDRAWAL]).toBe(1);
            expect(bankStats.transactionsByType[Transaction.TYPES.TRANSFER_IN]).toBe(2);
            expect(bankStats.transactionsByType[Transaction.TYPES.TRANSFER_OUT]).toBe(2);
        });

        test('should handle edge cases and maintain system integrity', async () => {
            // Customer with zero balance
            await customerService.joinBank('CUST001', 'Zero Balance', 0);
            expect(await balanceService.getBalance('CUST001')).toBe(0);

            // Small amount operations
            await balanceService.deposit('CUST001', 0.01);
            expect(await balanceService.getBalance('CUST001')).toBe(0.01);

            await balanceService.withdraw('CUST001', 0.01);
            expect(await balanceService.getBalance('CUST001')).toBe(0);

            // Large amount operations
            await balanceService.deposit('CUST001', 999999.99);
            expect(await balanceService.getBalance('CUST001')).toBe(999999.99);

            // Customer deactivation
            await customerService.deactivateCustomer('CUST001');
            const customer = await customerService.getCustomer('CUST001');
            expect(customer.isCustomerActive()).toBe(false);

            // Customer reactivation
            await customerService.activateCustomer('CUST001');
            const reactivatedCustomer = await customerService.getCustomer('CUST001');
            expect(reactivatedCustomer.isCustomerActive()).toBe(true);

            // Balance should be preserved through deactivation/reactivation
            expect(await balanceService.getBalance('CUST001')).toBe(999999.99);
        });
    });

    describe('Manager Dashboard Functionality', () => {
        beforeEach(async () => {
            // Set up test data
            await customerService.joinBank('CUST001', 'Rich Customer', 5000);
            await customerService.joinBank('CUST002', 'Average Customer', 1000);
            await customerService.joinBank('CUST003', 'Poor Customer', 50);

            await balanceService.deposit('CUST001', 1000);
            await balanceService.withdraw('CUST002', 200);
            await transferService.transfer('CUST001', 'CUST003', 500);
        });

        test('should provide comprehensive bank statistics', async () => {
            const stats = await managerService.getBankStatistics();

            expect(stats.totalBalance).toBe(6850); // Initial: 8500, Deposit: +1000, Withdrawal: -200, Transfer: 0 (internal)
            expect(stats.totalCustomers).toBe(3);
            expect(stats.activeCustomers).toBe(3);
            expect(stats.totalTransactions).toBe(4); // 1 deposit + 1 withdrawal + 2 transfers
            expect(stats.averageBalance).toBeCloseTo(2283.33, 2); // 6850 / 3
        });

        test('should filter customers by balance thresholds', async () => {
            const richCustomers = await managerService.getCustomersAboveBalance(1000);
            const poorCustomers = await managerService.getCustomersBelowBalance(1000);

            expect(richCustomers).toHaveLength(1); // CUST001: 5500 (above 1000), CUST002: 800 (below 1000)
            expect(poorCustomers).toHaveLength(2); // CUST002: 800, CUST003: 550 (both below 1000)
        });

        test('should provide transaction history and analytics', async () => {
            const allTransactions = await managerService.getAllTransactions();

            // Verify transaction ordering (latest first)
            expect(allTransactions[0].getTimestamp() >= allTransactions[1].getTimestamp()).toBe(true);

            // Verify all transaction types are present
            const transactionTypes = allTransactions.map(tx => tx.getType());
            expect(transactionTypes).toContain(Transaction.TYPES.DEPOSIT);
            expect(transactionTypes).toContain(Transaction.TYPES.WITHDRAWAL);
            expect(transactionTypes).toContain(Transaction.TYPES.TRANSFER_IN);
            expect(transactionTypes).toContain(Transaction.TYPES.TRANSFER_OUT);
        });
    });
});
