const Transaction = require('../../src/models/transaction.model');
const { ValidationError } = require('../../src/errors/banking.errors');

describe('Transaction Model', () => {
    describe('Constructor', () => {
        test('should create transaction with valid data', () => {
            const transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100, 'Test deposit');

            expect(transaction.getCustomerId()).toBe('CUST001');
            expect(transaction.getType()).toBe(Transaction.TYPES.DEPOSIT);
            expect(transaction.getAmount()).toBe(100);
            expect(transaction.getBalanceAfter()).toBe(1100);
            expect(transaction.getDescription()).toBe('Test deposit');
            expect(transaction.getTimestamp()).toBeInstanceOf(Date);
            expect(transaction.getId()).toBeDefined();
        });

        test('should create transaction with default description', () => {
            const transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100);

            expect(transaction.getDescription()).toBe('');
        });

        test('should throw ValidationError for missing customer ID', () => {
            expect(() => {
                new Transaction('', Transaction.TYPES.DEPOSIT, 100, 1100);
            }).toThrow(ValidationError);
            expect(() => {
                new Transaction('', Transaction.TYPES.DEPOSIT, 100, 1100);
            }).toThrow('Customer ID is required and must be a string');
        });

        test('should throw ValidationError for invalid customer ID type', () => {
            expect(() => {
                new Transaction(123, Transaction.TYPES.DEPOSIT, 100, 1100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid transaction type', () => {
            expect(() => {
                new Transaction('CUST001', 'INVALID_TYPE', 100, 1100);
            }).toThrow(ValidationError);
            expect(() => {
                new Transaction('CUST001', 'INVALID_TYPE', 100, 1100);
            }).toThrow(/Transaction type is required and must be one of:/);
        });

        test('should throw ValidationError for invalid amount type', () => {
            expect(() => {
                new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 'invalid', 1100);
            }).toThrow(ValidationError);
            expect(() => {
                new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 'invalid', 1100);
            }).toThrow('Amount must be a number');
        });

        test('should throw ValidationError for negative balance after', () => {
            expect(() => {
                new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, -100);
            }).toThrow(ValidationError);
            expect(() => {
                new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, -100);
            }).toThrow('Balance after transaction must be a non-negative number');
        });

        test('should throw ValidationError for invalid balance after type', () => {
            expect(() => {
                new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 'invalid');
            }).toThrow(ValidationError);
        });
    });

    describe('Transaction Types', () => {
        test('should have all required transaction types', () => {
            expect(Transaction.TYPES).toHaveProperty('DEPOSIT');
            expect(Transaction.TYPES).toHaveProperty('WITHDRAWAL');
            expect(Transaction.TYPES).toHaveProperty('TRANSFER_IN');
            expect(Transaction.TYPES).toHaveProperty('TRANSFER_OUT');
        });

        test('should accept all valid transaction types', () => {
            Object.values(Transaction.TYPES).forEach(type => {
                expect(() => {
                    new Transaction('CUST001', type, 100, 1100);
                }).not.toThrow();
            });
        });
    });

    describe('Formatting methods', () => {
        let transaction;

        beforeEach(() => {
            transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 123.456, 1123.789);
        });

        test('should format amount to 2 decimal places', () => {
            expect(transaction.getFormattedAmount()).toBe('123.46');
        });

        test('should format balance to 2 decimal places', () => {
            expect(transaction.getFormattedBalance()).toBe('1123.79');
        });
    });

    describe('toString', () => {
        test('should return formatted string representation', () => {
            const transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100, 'Test deposit');
            const str = transaction.toString();

            expect(str).toContain('DEPOSIT');
            expect(str).toContain('100.00');
            expect(str).toContain('1100.00');
            expect(str).toContain('Test deposit');
        });
    });

    describe('toJSON', () => {
        test('should return JSON representation', () => {
            const transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100, 'Test deposit');
            const json = transaction.toJSON();

            expect(json).toHaveProperty('id');
            expect(json).toHaveProperty('customerId', 'CUST001');
            expect(json).toHaveProperty('type', Transaction.TYPES.DEPOSIT);
            expect(json).toHaveProperty('amount', 100);
            expect(json).toHaveProperty('balanceAfter', 1100);
            expect(json).toHaveProperty('description', 'Test deposit');
            expect(json).toHaveProperty('timestamp');
        });
    });

    describe('generateId', () => {
        test('should generate unique IDs', () => {
            const transaction1 = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100);
            const transaction2 = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100);

            expect(transaction1.getId()).not.toBe(transaction2.getId());
        });

        test('should generate non-empty ID', () => {
            const transaction = new Transaction('CUST001', Transaction.TYPES.DEPOSIT, 100, 1100);

            expect(transaction.getId()).toBeDefined();
            expect(transaction.getId().length).toBeGreaterThan(0);
        });
    });
});
