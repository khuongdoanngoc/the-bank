const {
    InsufficientFundsError,
    InvalidAmountError,
    TransactionNotFoundError,
} = require('../../src/errors/banking.errors');

describe('Banking Errors', () => {
    test('InsufficientFundsError with default message', () => {
        const error = new InsufficientFundsError();
        expect(error.message).toBe('Insufficient funds - overdrafts not allowed');
    });

    test('InvalidAmountError with default message', () => {
        const error = new InvalidAmountError();
        expect(error.message).toBe('Amount must be positive');
    });

    test('TransactionNotFoundError', () => {
        const error = new TransactionNotFoundError('TXN123');
        expect(error.message).toBe('Transaction with ID TXN123 not found');
    });
});
