const ValidatorInterface = require('../interfaces/validator.interface');
const { InvalidAmountError } = require('../errors/banking.errors');

/**
 * Amount Validator - Validates monetary amounts
 * Follows SRP and implements OCP through strategy pattern
 */
class AmountValidator extends ValidatorInterface {
    constructor(minAmount = 0.01) {
        super();
        this.minAmount = minAmount;
    }

    validate(amount) {
        if (typeof amount !== 'number') {
            throw new InvalidAmountError('Amount must be a number');
        }

        if (!Number.isFinite(amount)) {
            throw new InvalidAmountError('Amount must be a finite number');
        }

        if (amount <= 0) {
            throw new InvalidAmountError('Amount must be positive');
        }

        if (amount < this.minAmount) {
            throw new InvalidAmountError(`Amount must be at least ${this.minAmount}`);
        }

        return true;
    }

    getErrorMessage() {
        return `Amount must be a positive number at least ${this.minAmount}`;
    }
}

module.exports = AmountValidator;
