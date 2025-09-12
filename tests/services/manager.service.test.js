const ManagerService = require('../../src/services/manager.service');
const CustomerRepositoryMock = require('../mocks/customer.repository.mock');
const TransactionRepositoryMock = require('../mocks/transaction.repository.mock');
const Customer = require('../../src/models/customer.model');
const Transaction = require('../../src/models/transaction.model');

describe('ManagerService', () => {
    let managerService;
    let customerRepository;
    let transactionRepository;

    beforeEach(async () => {
        customerRepository = new CustomerRepositoryMock();
        transactionRepository = new TransactionRepositoryMock();
        managerService = new ManagerService(customerRepository, transactionRepository);

        // Create test customers
        const customer1 = new Customer('CUST001', 'John Doe', 1000);
        const customer2 = new Customer('CUST002', 'Jane Smith', 2000);
        const customer3 = new Customer('CUST003', 'Bob Johnson', 50); // Below threshold
        await customerRepository.save(customer1);
        await customerRepository.save(customer2);
        await customerRepository.save(customer3);

        // Create test transactions
        const transaction1 = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 500, 1500);
        const transaction2 = new Transaction('CUST002', Transaction.TYPES.WITHDRAWAL, -200, 1800);
        const transaction3 = new Transaction('CUST001', Transaction.TYPES.TRANSFER_OUT, -100, 1400);
        
        await transactionRepository.save(transaction1);
        await transactionRepository.save(transaction2);
        await transactionRepository.save(transaction3);
    });

    afterEach(() => {
        customerRepository.clear();
        transactionRepository.clear();
    });

    describe('Constructor', () => {
        test('should create service with repositories', () => {
            expect(managerService).toBeInstanceOf(ManagerService);
            expect(managerService.customerRepository).toBe(customerRepository);
            expect(managerService.transactionRepository).toBe(transactionRepository);
        });

        test('should throw error for invalid customer repository', () => {
            expect(() => {
                new ManagerService({}, transactionRepository);
            }).toThrow('Customer repository must implement CustomerRepositoryInterface');
        });

        test('should throw error for invalid transaction repository', () => {
            expect(() => {
                new ManagerService(customerRepository, {});
            }).toThrow('Transaction repository must implement TransactionRepositoryInterface');
        });
    });

    describe('getTotalBalance', () => {
        test('should return total balance across all customers', async () => {
            const totalBalance = await managerService.getTotalBalance();
            expect(totalBalance).toBe(3050); // 1000 + 2000 + 50
        });

        test('should return 0 when no customers', async () => {
            customerRepository.clear();
            const totalBalance = await managerService.getTotalBalance();
            expect(totalBalance).toBe(0);
        });
    });

    describe('getAllTransactions', () => {
        test('should return all transactions', async () => {
            const transactions = await managerService.getAllTransactions();
            expect(transactions).toHaveLength(3);
            expect(transactions[0]).toBeInstanceOf(Transaction);
        });
    });

    describe('getAllCustomers', () => {
        test('should return all customers', async () => {
            const customers = await managerService.getAllCustomers();
            expect(customers).toHaveLength(3);
            expect(customers[0]).toBeInstanceOf(Customer);
        });
    });

    describe('getBankStatistics', () => {
        test('should return comprehensive bank statistics', async () => {
            const stats = await managerService.getBankStatistics();

            expect(stats).toEqual({
                totalBalance: 3050,
                totalCustomers: 3,
                activeCustomers: 3,
                totalTransactions: 3,
                transactionsByType: {
                    [Transaction.TYPES.DEPOSIT]: 1,
                    [Transaction.TYPES.WITHDRAWAL]: 1,
                    [Transaction.TYPES.TRANSFER_OUT]: 1,
                },
                averageBalance: 3050 / 3,
            });
        });

        test('should handle empty bank', async () => {
            customerRepository.clear();
            transactionRepository.clear();

            const stats = await managerService.getBankStatistics();

            expect(stats).toEqual({
                totalBalance: 0,
                totalCustomers: 0,
                activeCustomers: 0,
                totalTransactions: 0,
                transactionsByType: {},
                averageBalance: 0,
            });
        });
    });

    describe('getCustomersAboveBalance', () => {
        test('should return customers above default threshold (1000)', async () => {
            const customers = await managerService.getCustomersAboveBalance();
            expect(customers).toHaveLength(1);
            expect(customers[0].getId()).toBe('CUST002');
            expect(customers[0].getBalance()).toBe(2000);
        });

        test('should return customers above custom threshold', async () => {
            const customers = await managerService.getCustomersAboveBalance(500);
            expect(customers).toHaveLength(2);
            expect(customers.map(c => c.getId())).toContain('CUST001');
            expect(customers.map(c => c.getId())).toContain('CUST002');
        });

        test('should return empty array when no customers above threshold', async () => {
            const customers = await managerService.getCustomersAboveBalance(5000);
            expect(customers).toHaveLength(0);
        });
    });

    describe('getCustomersBelowBalance', () => {
        test('should return customers below default threshold (100)', async () => {
            const customers = await managerService.getCustomersBelowBalance();
            expect(customers).toHaveLength(1);
            expect(customers[0].getId()).toBe('CUST003');
            expect(customers[0].getBalance()).toBe(50);
        });

        test('should return customers below custom threshold', async () => {
            const customers = await managerService.getCustomersBelowBalance(1500);
            expect(customers).toHaveLength(2);
            expect(customers.map(c => c.getId())).toContain('CUST001');
            expect(customers.map(c => c.getId())).toContain('CUST003');
        });

        test('should return empty array when no customers below threshold', async () => {
            const customers = await managerService.getCustomersBelowBalance(10);
            expect(customers).toHaveLength(0);
        });
    });

    describe('getTransactionsByDateRange', () => {
        test('should return transactions within date range', async () => {
            const startDate = new Date('2023-01-01');
            const endDate = new Date('2025-12-31');

            const transactions = await managerService.getTransactionsByDateRange(startDate, endDate);
            expect(transactions).toHaveLength(3);
        });

        test('should return empty array for date range with no transactions', async () => {
            const startDate = new Date('2020-01-01');
            const endDate = new Date('2020-12-31');

            const transactions = await managerService.getTransactionsByDateRange(startDate, endDate);
            expect(transactions).toHaveLength(0);
        });

        test('should filter transactions by exact date boundaries', async () => {
            // Create transaction with specific date
            const specificDate = new Date('2024-06-15');
            const transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1600);
            // Mock the timestamp
            transaction.timestamp = specificDate;
            await transactionRepository.save(transaction);

            const startDate = new Date('2024-06-15');
            const endDate = new Date('2024-06-15');

            const transactions = await managerService.getTransactionsByDateRange(startDate, endDate);
            expect(transactions.length).toBeGreaterThanOrEqual(1);
        });
    });

    describe('Integration scenarios', () => {
        test('should handle bank with inactive customers', async () => {
            // Create inactive customer
            const inactiveCustomer = new Customer('CUST004', 'Inactive User', 500);
            inactiveCustomer.isActive = false;
            await customerRepository.save(inactiveCustomer);

            const stats = await managerService.getBankStatistics();
            expect(stats.totalCustomers).toBe(4);
            expect(stats.activeCustomers).toBe(3); // Should not count inactive
        });

        test('should handle various transaction types in statistics', async () => {
            // Add more transaction types
            const transferIn = new Transaction('CUST001', Transaction.TYPES.TRANSFER_IN, 300, 1700);
            await transactionRepository.save(transferIn);

            const stats = await managerService.getBankStatistics();
            expect(stats.transactionsByType[Transaction.TYPES.TRANSFER_IN]).toBe(1);
            expect(stats.totalTransactions).toBe(4);
        });
    });
});
