const AmountValidator = require('../../src/validators/amount.validator');
const { InvalidAmountError } = require('../../src/errors/banking.errors');

describe('AmountValidator', () => {
    let validator;

    beforeEach(() => {
        validator = new AmountValidator();
    });

    describe('Constructor', () => {
        test('should create validator with default minimum amount', () => {
            expect(validator.minAmount).toBe(0.01);
        });

        test('should create validator with custom minimum amount', () => {
            const customValidator = new AmountValidator(1);
            expect(customValidator.minAmount).toBe(1);
        });
    });

    describe('validate', () => {
        test('should validate positive amount', () => {
            expect(() => validator.validate(100)).not.toThrow();
            expect(validator.validate(100)).toBe(true);
        });

        test('should validate minimum amount', () => {
            expect(() => validator.validate(0.01)).not.toThrow();
            expect(validator.validate(0.01)).toBe(true);
        });

        test('should validate amount above minimum', () => {
            expect(() => validator.validate(1000.5)).not.toThrow();
            expect(validator.validate(1000.5)).toBe(true);
        });

        test('should throw InvalidAmountError for non-number', () => {
            expect(() => {
                validator.validate('100');
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate('100');
            }).toThrow('Amount must be a number');
        });

        test('should throw InvalidAmountError for negative amount', () => {
            expect(() => {
                validator.validate(-100);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(-100);
            }).toThrow('Amount must be positive');
        });

        test('should throw InvalidAmountError for zero amount', () => {
            expect(() => {
                validator.validate(0);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(0);
            }).toThrow('Amount must be positive');
        });

        test('should throw InvalidAmountError for amount below minimum', () => {
            expect(() => {
                validator.validate(0.005);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(0.005);
            }).toThrow('Amount must be at least 0.01');
        });

        test('should throw InvalidAmountError for infinite amount', () => {
            expect(() => {
                validator.validate(Infinity);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(Infinity);
            }).toThrow('Amount must be a finite number');
        });

        test('should throw InvalidAmountError for NaN', () => {
            expect(() => {
                validator.validate(NaN);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(NaN);
            }).toThrow('Amount must be a finite number');
        });

        test('should throw InvalidAmountError for null', () => {
            expect(() => {
                validator.validate(null);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(null);
            }).toThrow('Amount must be a number');
        });

        test('should throw InvalidAmountError for undefined', () => {
            expect(() => {
                validator.validate(undefined);
            }).toThrow(InvalidAmountError);
            expect(() => {
                validator.validate(undefined);
            }).toThrow('Amount must be a number');
        });
    });

    describe('getErrorMessage', () => {
        test('should return correct error message', () => {
            expect(validator.getErrorMessage()).toBe('Amount must be a positive number at least 0.01');
        });

        test('should return correct error message for custom minimum', () => {
            const customValidator = new AmountValidator(5);
            expect(customValidator.getErrorMessage()).toBe('Amount must be a positive number at least 5');
        });
    });

    describe('Custom minimum amounts', () => {
        test('should work with custom minimum of 1', () => {
            const customValidator = new AmountValidator(1);

            expect(() => customValidator.validate(1)).not.toThrow();
            expect(() => customValidator.validate(0.99)).toThrow(InvalidAmountError);
        });

        test('should work with custom minimum of 10', () => {
            const customValidator = new AmountValidator(10);

            expect(() => customValidator.validate(10)).not.toThrow();
            expect(() => customValidator.validate(9.99)).toThrow(InvalidAmountError);
        });
    });
});
