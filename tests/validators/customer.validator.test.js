const CustomerValidator = require('../../src/validators/customer.validator');
const { ValidationError } = require('../../src/errors/banking.errors');

describe('CustomerValidator', () => {
    let validator;

    beforeEach(() => {
        validator = new CustomerValidator();
    });

    describe('validate', () => {
        test('should validate valid customer data', () => {
            const customerData = {
                id: 'CUST001',
                name: 'John Doe',
                balance: 1000,
            };

            expect(() => validator.validate(customerData)).not.toThrow();
            expect(validator.validate(customerData)).toBe(true);
        });

        test('should validate customer data without balance', () => {
            const customerData = {
                id: 'CUST001',
                name: 'John Doe',
            };

            expect(() => validator.validate(customerData)).not.toThrow();
        });

        test('should validate customer with zero balance', () => {
            const customerData = {
                id: 'CUST001',
                name: 'John Doe',
                balance: 0,
            };

            expect(() => validator.validate(customerData)).not.toThrow();
        });
    });

    describe('validateId', () => {
        test('should validate valid ID', () => {
            expect(() => validator.validateId('CUST001')).not.toThrow();
        });

        test('should validate minimum length ID', () => {
            expect(() => validator.validateId('ABC')).not.toThrow();
        });

        test('should validate maximum length ID', () => {
            const longId = 'A'.repeat(50);
            expect(() => validator.validateId(longId)).not.toThrow();
        });

        test('should throw ValidationError for empty ID', () => {
            expect(() => {
                validator.validateId('');
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateId('');
            }).toThrow('Customer ID is required and must be a non-empty string');
        });

        test('should throw ValidationError for whitespace-only ID', () => {
            expect(() => {
                validator.validateId('   ');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for null ID', () => {
            expect(() => {
                validator.validateId(null);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for undefined ID', () => {
            expect(() => {
                validator.validateId(undefined);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for non-string ID', () => {
            expect(() => {
                validator.validateId(123);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for ID too short', () => {
            expect(() => {
                validator.validateId('AB');
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateId('AB');
            }).toThrow('Customer ID must be between 3 and 50 characters');
        });

        test('should throw ValidationError for ID too long', () => {
            const longId = 'A'.repeat(51);
            expect(() => {
                validator.validateId(longId);
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateId(longId);
            }).toThrow('Customer ID must be between 3 and 50 characters');
        });
    });

    describe('validateName', () => {
        test('should validate valid name', () => {
            expect(() => validator.validateName('John Doe')).not.toThrow();
        });

        test('should validate name with apostrophe', () => {
            expect(() => validator.validateName("O'Connor")).not.toThrow();
        });

        test('should validate name with hyphen', () => {
            expect(() => validator.validateName('Mary-Jane')).not.toThrow();
        });

        test('should validate minimum length name', () => {
            expect(() => validator.validateName('Jo')).not.toThrow();
        });

        test('should validate maximum length name', () => {
            const longName = 'A'.repeat(100);
            expect(() => validator.validateName(longName)).not.toThrow();
        });

        test('should throw ValidationError for empty name', () => {
            expect(() => {
                validator.validateName('');
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateName('');
            }).toThrow('Customer name is required and must be a non-empty string');
        });

        test('should throw ValidationError for whitespace-only name', () => {
            expect(() => {
                validator.validateName('   ');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for null name', () => {
            expect(() => {
                validator.validateName(null);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for undefined name', () => {
            expect(() => {
                validator.validateName(undefined);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for non-string name', () => {
            expect(() => {
                validator.validateName(123);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for name too short', () => {
            expect(() => {
                validator.validateName('J');
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateName('J');
            }).toThrow('Customer name must be between 2 and 100 characters');
        });

        test('should throw ValidationError for name too long', () => {
            const longName = 'A'.repeat(101);
            expect(() => {
                validator.validateName(longName);
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateName(longName);
            }).toThrow('Customer name must be between 2 and 100 characters');
        });

        test('should throw ValidationError for name with invalid characters', () => {
            expect(() => {
                validator.validateName('John123');
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateName('John123');
            }).toThrow('Customer name can only contain letters, spaces, hyphens, and apostrophes');
        });

        test('should throw ValidationError for name with special characters', () => {
            expect(() => {
                validator.validateName('John@Doe');
            }).toThrow(ValidationError);
        });
    });

    describe('validateBalance', () => {
        test('should validate valid balance', () => {
            expect(() => validator.validateBalance(1000)).not.toThrow();
        });

        test('should validate zero balance', () => {
            expect(() => validator.validateBalance(0)).not.toThrow();
        });

        test('should validate undefined balance', () => {
            expect(() => validator.validateBalance(undefined)).not.toThrow();
        });

        test('should throw ValidationError for negative balance', () => {
            expect(() => {
                validator.validateBalance(-100);
            }).toThrow(ValidationError);
            expect(() => {
                validator.validateBalance(-100);
            }).toThrow('Initial balance must be a non-negative number');
        });

        test('should throw ValidationError for non-number balance', () => {
            expect(() => {
                validator.validateBalance('1000');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for null balance', () => {
            expect(() => {
                validator.validateBalance(null);
            }).toThrow(ValidationError);
        });
    });

    describe('getErrorMessage', () => {
        test('should return correct error message', () => {
            expect(validator.getErrorMessage()).toBe('Customer data validation failed');
        });
    });

    describe('Integration tests', () => {
        test('should validate complete customer data with all fields', () => {
            const customerData = {
                id: 'CUST001',
                name: 'John Doe',
                balance: 1000,
            };

            expect(() => validator.validate(customerData)).not.toThrow();
        });

        test('should throw for invalid complete customer data', () => {
            const customerData = {
                id: '', // Invalid
                name: 'John Doe',
                balance: 1000,
            };

            expect(() => {
                validator.validate(customerData);
            }).toThrow(ValidationError);
        });

        test('should handle real-world names', () => {
            const validNames = ['John Smith', 'Mary-Jane Watson', "O'Connor", 'José María', 'Anna-Maria Smith-Jones'];

            validNames.forEach(name => {
                const customerData = {
                    id: 'CUST001',
                    name: name,
                    balance: 1000,
                };
                expect(() => validator.validate(customerData)).not.toThrow();
            });
        });
    });
});
