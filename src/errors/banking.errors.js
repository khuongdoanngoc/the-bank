/**
 * Custom error classes for banking operations
 */

class BankingError extends Error {
    constructor(message, code) {
        super(message);
        this.name = this.constructor.name;
        this.code = code;
        Error.captureStackTrace(this, this.constructor);
    }
}

class ValidationError extends BankingError {
    constructor(message) {
        super(message, 'VALIDATION_ERROR');
    }
}

class InsufficientFundsError extends BankingError {
    constructor(message = 'Insufficient funds - overdrafts not allowed') {
        super(message, 'INSUFFICIENT_FUNDS');
    }
}

class InvalidAmountError extends ValidationError {
    constructor(message = 'Amount must be positive') {
        super(message);
        this.code = 'INVALID_AMOUNT';
    }
}

class CustomerNotFoundError extends BankingError {
    constructor(customerId) {
        super(`Customer with ID ${customerId} not found`, 'CUSTOMER_NOT_FOUND');
        this.customerId = customerId;
    }
}

class CustomerAlreadyExistsError extends BankingError {
    constructor(customerId) {
        super(`Customer with ID ${customerId} already exists`, 'CUSTOMER_ALREADY_EXISTS');
        this.customerId = customerId;
    }
}

class TransactionNotFoundError extends BankingError {
    constructor(transactionId) {
        super(`Transaction with ID ${transactionId} not found`, 'TRANSACTION_NOT_FOUND');
        this.transactionId = transactionId;
    }
}

module.exports = {
    BankingError,
    ValidationError,
    InsufficientFundsError,
    InvalidAmountError,
    CustomerNotFoundError,
    CustomerAlreadyExistsError,
    TransactionNotFoundError,
};
