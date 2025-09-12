const TransactionRepositoryInterface = require('../../src/interfaces/transaction.repository.interface');

describe('TransactionRepositoryInterface', () => {
    let transactionRepositoryInterface;

    beforeEach(() => {
        transactionRepositoryInterface = new TransactionRepositoryInterface();
    });

    describe('Contract Testing', () => {
        test('should have all required methods', () => {
            expect(typeof transactionRepositoryInterface.save).toBe('function');
            expect(typeof transactionRepositoryInterface.findByCustomerId).toBe('function');
            expect(typeof transactionRepositoryInterface.findAll).toBe('function');
            expect(typeof transactionRepositoryInterface.findById).toBe('function');
        });
    });

    describe('Error Testing', () => {
        test('all methods should throw NotImplemented errors', async () => {
            await expect(transactionRepositoryInterface.save({})).rejects.toThrow('save method must be implemented');

            await expect(transactionRepositoryInterface.findByCustomerId('123')).rejects.toThrow(
                'findByCustomerId method must be implemented',
            );

            await expect(transactionRepositoryInterface.findAll()).rejects.toThrow(
                'findAll method must be implemented',
            );

            await expect(transactionRepositoryInterface.findById('123')).rejects.toThrow(
                'findById method must be implemented',
            );
        });
    });

    describe('Implementation Testing', () => {
        class MockTransactionRepository extends TransactionRepositoryInterface {
            constructor() {
                super();
                this.transactions = [];
            }

            async save(transaction) {
                const savedTransaction = { ...transaction, id: 'tx-123' };
                this.transactions.push(savedTransaction);
                return savedTransaction;
            }

            async findByCustomerId(customerId) {
                return this.transactions.filter(tx => tx.customerId === customerId);
            }

            async findAll() {
                return [...this.transactions];
            }

            async findById(transactionId) {
                return this.transactions.find(tx => tx.id === transactionId);
            }
        }

        let mockTransactionRepository;

        beforeEach(() => {
            mockTransactionRepository = new MockTransactionRepository();
        });

        test('mock implementation should work correctly', async () => {
            const transaction = { customerId: '123', amount: 100, type: 'deposit' };

            // Test save
            const saved = await mockTransactionRepository.save(transaction);
            expect(saved.id).toBe('tx-123');

            // Test findByCustomerId
            const customerTxs = await mockTransactionRepository.findByCustomerId('123');
            expect(customerTxs).toHaveLength(1);

            // Test findAll
            const allTxs = await mockTransactionRepository.findAll();
            expect(allTxs).toHaveLength(1);

            // Test findById
            const foundTx = await mockTransactionRepository.findById('tx-123');
            expect(foundTx.amount).toBe(100);
        });
    });
});
