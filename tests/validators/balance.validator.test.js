const BalanceValidator = require('../../src/validators/balance.validator');
const { InsufficientFundsError } = require('../../src/errors/banking.errors');

describe('BalanceValidator', () => {
    let validator;

    beforeEach(() => {
        validator = new BalanceValidator();
    });

    describe('validate', () => {
        test('should validate sufficient balance', () => {
            const data = {
                currentBalance: 1000,
                withdrawalAmount: 500,
            };

            expect(() => validator.validate(data)).not.toThrow();
            expect(validator.validate(data)).toBe(true);
        });

        test('should validate exact balance withdrawal', () => {
            const data = {
                currentBalance: 1000,
                withdrawalAmount: 1000,
            };

            expect(() => validator.validate(data)).not.toThrow();
            expect(validator.validate(data)).toBe(true);
        });

        test('should validate zero balance with zero withdrawal', () => {
            const data = {
                currentBalance: 0,
                withdrawalAmount: 0,
            };

            // This should throw because withdrawal amount must be positive
            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Invalid withdrawal amount');
        });

        test('should throw InsufficientFundsError when withdrawal exceeds balance', () => {
            const data = {
                currentBalance: 500,
                withdrawalAmount: 1000,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Insufficient funds - overdrafts not allowed');
        });

        test('should throw InsufficientFundsError for negative current balance', () => {
            const data = {
                currentBalance: -100,
                withdrawalAmount: 50,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Invalid current balance');
        });

        test('should throw InsufficientFundsError for invalid current balance type', () => {
            const data = {
                currentBalance: 'invalid',
                withdrawalAmount: 50,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Invalid current balance');
        });

        test('should throw InsufficientFundsError for negative withdrawal amount', () => {
            const data = {
                currentBalance: 1000,
                withdrawalAmount: -50,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Invalid withdrawal amount');
        });

        test('should throw InsufficientFundsError for zero withdrawal amount', () => {
            const data = {
                currentBalance: 1000,
                withdrawalAmount: 0,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Invalid withdrawal amount');
        });

        test('should throw InsufficientFundsError for invalid withdrawal amount type', () => {
            const data = {
                currentBalance: 1000,
                withdrawalAmount: 'invalid',
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Invalid withdrawal amount');
        });

        test('should throw InsufficientFundsError for null current balance', () => {
            const data = {
                currentBalance: null,
                withdrawalAmount: 50,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
        });

        test('should throw InsufficientFundsError for undefined withdrawal amount', () => {
            const data = {
                currentBalance: 1000,
                withdrawalAmount: undefined,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
        });

        test('should handle decimal amounts correctly', () => {
            const data = {
                currentBalance: 100.5,
                withdrawalAmount: 100.49,
            };

            expect(() => validator.validate(data)).not.toThrow();
        });

        test('should handle decimal amounts that exceed balance', () => {
            const data = {
                currentBalance: 100.5,
                withdrawalAmount: 100.51,
            };

            expect(() => {
                validator.validate(data);
            }).toThrow(InsufficientFundsError);
            expect(() => {
                validator.validate(data);
            }).toThrow('Insufficient funds - overdrafts not allowed');
        });
    });

    describe('getErrorMessage', () => {
        test('should return correct error message', () => {
            expect(validator.getErrorMessage()).toBe('Insufficient funds for this operation');
        });
    });

    describe('Edge cases', () => {
        test('should handle very small amounts', () => {
            const data = {
                currentBalance: 0.01,
                withdrawalAmount: 0.01,
            };

            expect(() => validator.validate(data)).not.toThrow();
        });

        test('should handle large amounts', () => {
            const data = {
                currentBalance: 999999999.99,
                withdrawalAmount: 999999999.99,
            };

            expect(() => validator.validate(data)).not.toThrow();
        });

        test('should handle floating point precision issues', () => {
            const data = {
                currentBalance: 0.1 + 0.2, // 0.30000000000000004
                withdrawalAmount: 0.3,
            };

            expect(() => validator.validate(data)).not.toThrow();
        });
    });
});
