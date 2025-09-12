const ValidatorInterface = require('../../src/interfaces/validator.interface');

describe('ValidatorInterface', () => {
    let validatorInterface;

    beforeEach(() => {
        validatorInterface = new ValidatorInterface();
    });

    describe('Contract Testing', () => {
        test('should have validate method', () => {
            expect(typeof validatorInterface.validate).toBe('function');
        });

        test('should have getErrorMessage method', () => {
            expect(typeof validatorInterface.getErrorMessage).toBe('function');
        });
    });

    describe('Error Testing', () => {
        test('validate should throw error when not implemented', () => {
            expect(() => validatorInterface.validate({})).toThrow('validate method must be implemented');
        });

        test('getErrorMessage should throw error when not implemented', () => {
            expect(() => validatorInterface.getErrorMessage()).toThrow('getErrorMessage method must be implemented');
        });
    });

    describe('Implementation Testing', () => {
        class MockValidatorInterface {
            validate(data) {
                if (!data || typeof data.value !== 'number') {
                    return false;
                }
                return data.value > 0;
            }

            getErrorMessage() {
                return 'Value must be a positive number';
            }
        }

        let mockValidatorInterface;

        beforeEach(() => {
            mockValidatorInterface = new MockValidatorInterface();
        });

        test('mock implementation should validate correctly', () => {
            expect(mockValidatorInterface.validate({ value: 10 })).toBe(true);
            expect(mockValidatorInterface.validate({ value: -5 })).toBe(false);
            expect(mockValidatorInterface.validate({ value: 'invalid' })).toBe(false);
        });

        test('mock implementation should return error message', () => {
            expect(mockValidatorInterface.getErrorMessage()).toBe('Value must be a positive number');
        });
    });
});
