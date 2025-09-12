const ValidatorInterface = require('../interfaces/validator.interface');
const { InsufficientFundsError } = require('../errors/banking.errors');

/**
 * Balance Validator - Validates sufficient funds for operations
 * Follows SRP and implements OCP through strategy pattern
 */
class BalanceValidator extends ValidatorInterface {
    validate(data) {
        const { currentBalance, withdrawalAmount } = data;

        if (typeof currentBalance !== 'number' || currentBalance < 0) {
            throw new InsufficientFundsError('Invalid current balance');
        }

        if (typeof withdrawalAmount !== 'number' || withdrawalAmount <= 0) {
            throw new InsufficientFundsError('Invalid withdrawal amount');
        }

        if (withdrawalAmount > currentBalance) {
            throw new InsufficientFundsError('Insufficient funds - overdrafts not allowed');
        }

        return true;
    }

    getErrorMessage() {
        return 'Insufficient funds for this operation';
    }
}

module.exports = BalanceValidator;
