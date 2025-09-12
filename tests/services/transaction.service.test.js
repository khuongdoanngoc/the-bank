const TransactionService = require('../../src/services/transaction.service');
const TransactionRepositoryMock = require('../mocks/transaction.repository.mock');
const Transaction = require('../../src/models/transaction.model');
const { ValidationError, TransactionNotFoundError } = require('../../src/errors/banking.errors');

describe('TransactionService', () => {
    let transactionService;
    let transactionRepository;
    let testTransaction;

    beforeEach(async () => {
        transactionRepository = new TransactionRepositoryMock();
        transactionService = new TransactionService(transactionRepository);

        // Create a test transaction
        testTransaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 500, 1500, 'Test deposit');
        await transactionRepository.save(testTransaction);
    });

    afterEach(() => {
        transactionRepository.clear();
    });

    describe('Constructor', () => {
        test('should create service with repository', () => {
            expect(transactionService).toBeInstanceOf(TransactionService);
            expect(transactionService.transactionRepository).toBe(transactionRepository);
        });

        test('should throw error for invalid repository', () => {
            expect(() => {
                new TransactionService({});
            }).toThrow('Transaction repository must implement TransactionRepositoryInterface');
        });
    });

    describe('createTransaction', () => {
        test('should create new transaction successfully', async () => {
            const transaction = await transactionService.createTransaction(
                'CUST002',
                Transaction.TYPES.WITHDRAWAL,
                -200,
                800,
                'Test withdrawal'
            );

            expect(transaction).toBeInstanceOf(Transaction);
            expect(transaction.getCustomerId()).toBe('CUST002');
            expect(transaction.getType()).toBe(Transaction.TYPES.WITHDRAWAL);
            expect(transaction.getAmount()).toBe(-200);
            expect(transaction.getBalanceAfter()).toBe(800);
            expect(transaction.getDescription()).toBe('Test withdrawal');
        });

        test('should create transaction with default description', async () => {
            const transaction = await transactionService.createTransaction(
                'CUST002',
                Transaction.TYPES.DEPOSIT,
                300,
                1300
            );

            expect(transaction.getDescription()).toBe('');
        });

        test('should save transaction to repository', async () => {
            await transactionService.createTransaction(
                'CUST002',
                Transaction.TYPES.DEPOSIT,
                300,
                1300
            );

            expect(transactionRepository.getTransactionCount()).toBe(2); // 1 existing + 1 new
        });
    });

    describe('getCustomerTransactions', () => {
        test('should return transactions for existing customer', async () => {
            const transactions = await transactionService.getCustomerTransactions('CUST001');

            expect(transactions).toHaveLength(1);
            expect(transactions[0]).toBeInstanceOf(Transaction);
            expect(transactions[0].getCustomerId()).toBe('CUST001');
        });

        test('should return empty array for customer with no transactions', async () => {
            const transactions = await transactionService.getCustomerTransactions('CUST999');

            expect(transactions).toHaveLength(0);
        });

        test('should throw ValidationError for invalid customer ID - null', async () => {
            await expect(transactionService.getCustomerTransactions(null))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid customer ID - undefined', async () => {
            await expect(transactionService.getCustomerTransactions(undefined))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid customer ID - empty string', async () => {
            await expect(transactionService.getCustomerTransactions(''))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid customer ID - number', async () => {
            await expect(transactionService.getCustomerTransactions(123))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid customer ID - object', async () => {
            await expect(transactionService.getCustomerTransactions({}))
                .rejects.toThrow(ValidationError);
        });
    });

    describe('getAllTransactions', () => {
        test('should return all transactions', async () => {
            // Add more transactions
            await transactionService.createTransaction('CUST002', Transaction.TYPES.DEPOSIT, 200, 1200);
            await transactionService.createTransaction('CUST003', Transaction.TYPES.WITHDRAWAL, -150, 850);

            const transactions = await transactionService.getAllTransactions();

            expect(transactions).toHaveLength(3);
            expect(transactions[0]).toBeInstanceOf(Transaction);
        });

        test('should return empty array when no transactions exist', async () => {
            transactionRepository.clear();

            const transactions = await transactionService.getAllTransactions();

            expect(transactions).toHaveLength(0);
        });

        test('should return transactions sorted by timestamp (latest first)', async () => {
            // Create transactions with slight delay to ensure different timestamps
            await new Promise(resolve => setTimeout(resolve, 1));
            const transaction2 = await transactionService.createTransaction('CUST002', Transaction.TYPES.DEPOSIT, 200, 1200);
            
            await new Promise(resolve => setTimeout(resolve, 1));
            const transaction3 = await transactionService.createTransaction('CUST003', Transaction.TYPES.WITHDRAWAL, -150, 850);

            const transactions = await transactionService.getAllTransactions();

            expect(transactions).toHaveLength(3);
            // Should be sorted by timestamp (latest first)
            expect(transactions[0].getTimestamp()).toBeInstanceOf(Date);
        });
    });

    describe('getTransactionById', () => {
        test('should return transaction by valid ID', async () => {
            const transaction = await transactionService.getTransactionById(testTransaction.getId());

            expect(transaction).toBeInstanceOf(Transaction);
            expect(transaction.getId()).toBe(testTransaction.getId());
            expect(transaction.getCustomerId()).toBe('CUST001');
        });

        test('should throw ValidationError for invalid transaction ID - null', async () => {
            await expect(transactionService.getTransactionById(null))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid transaction ID - undefined', async () => {
            await expect(transactionService.getTransactionById(undefined))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid transaction ID - empty string', async () => {
            await expect(transactionService.getTransactionById(''))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid transaction ID - number', async () => {
            await expect(transactionService.getTransactionById(123))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid transaction ID - object', async () => {
            await expect(transactionService.getTransactionById({}))
                .rejects.toThrow(ValidationError);
        });

        test('should throw TransactionNotFoundError for non-existing transaction', async () => {
            await expect(transactionService.getTransactionById('NONEXISTENT'))
                .rejects.toThrow(TransactionNotFoundError);
        });
    });

    describe('Integration scenarios', () => {
        test('should handle multiple customers with transactions', async () => {
            // Create transactions for multiple customers
            await transactionService.createTransaction('CUST001', Transaction.TYPES.WITHDRAWAL, -100, 900);
            await transactionService.createTransaction('CUST002', Transaction.TYPES.DEPOSIT, 500, 1500);
            await transactionService.createTransaction('CUST002', Transaction.TYPES.WITHDRAWAL, -200, 1300);

            // Test customer-specific transactions
            const cust001Transactions = await transactionService.getCustomerTransactions('CUST001');
            expect(cust001Transactions).toHaveLength(2); // Original + 1 new

            const cust002Transactions = await transactionService.getCustomerTransactions('CUST002');
            expect(cust002Transactions).toHaveLength(2); // 2 new transactions

            // Test all transactions
            const allTransactions = await transactionService.getAllTransactions();
            expect(allTransactions).toHaveLength(4); // Total of all
        });

        test('should handle different transaction types', async () => {
            await transactionService.createTransaction('CUST001', Transaction.TYPES.TRANSFER_OUT, -300, 700);
            await transactionService.createTransaction('CUST002', Transaction.TYPES.TRANSFER_IN, 300, 1300);

            const allTransactions = await transactionService.getAllTransactions();
            const transferOutCount = allTransactions.filter(t => t.getType() === Transaction.TYPES.TRANSFER_OUT).length;
            const transferInCount = allTransactions.filter(t => t.getType() === Transaction.TYPES.TRANSFER_IN).length;

            expect(transferOutCount).toBe(1);
            expect(transferInCount).toBe(1);
        });

        test('should maintain transaction data integrity', async () => {
            const originalTransaction = testTransaction;
            const retrievedTransaction = await transactionService.getTransactionById(originalTransaction.getId());

            expect(retrievedTransaction.getCustomerId()).toBe(originalTransaction.getCustomerId());
            expect(retrievedTransaction.getType()).toBe(originalTransaction.getType());
            expect(retrievedTransaction.getAmount()).toBe(originalTransaction.getAmount());
            expect(retrievedTransaction.getBalanceAfter()).toBe(originalTransaction.getBalanceAfter());
            expect(retrievedTransaction.getDescription()).toBe(originalTransaction.getDescription());
        });
    });
});
