const Customer = require('../../src/models/customer.model');
const { ValidationError } = require('../../src/errors/banking.errors');

describe('Customer Model', () => {
    describe('Constructor', () => {
        test('should create customer with valid data', () => {
            const customer = new Customer('CUST001', 'John Doe', 1000);

            expect(customer.getId()).toBe('CUST001');
            expect(customer.getName()).toBe('John Doe');
            expect(customer.getBalance()).toBe(1000);
            expect(customer.isCustomerActive()).toBe(true);
            expect(customer.getCreatedAt()).toBeInstanceOf(Date);
        });

        test('should create customer with default balance (0)', () => {
            const customer = new Customer('CUST001', 'John Doe');

            expect(customer.getBalance()).toBe(0);
        });

        test('should throw ValidationError for missing ID', () => {
            expect(() => {
                new Customer('', 'John Doe');
            }).toThrow(ValidationError);
            expect(() => {
                new Customer('', 'John Doe');
            }).toThrow('Customer ID is required and must be a string');
        });

        test('should throw ValidationError for missing name', () => {
            expect(() => {
                new Customer('CUST001', '');
            }).toThrow(ValidationError);
            expect(() => {
                new Customer('CUST001', '');
            }).toThrow('Customer name is required and must be a string');
        });

        test('should throw ValidationError for negative balance', () => {
            expect(() => {
                new Customer('CUST001', 'John Doe', -100);
            }).toThrow(ValidationError);
            expect(() => {
                new Customer('CUST001', 'John Doe', -100);
            }).toThrow('Initial balance must be a non-negative number');
        });

        test('should throw ValidationError for invalid ID type', () => {
            expect(() => {
                new Customer(123, 'John Doe');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid name type', () => {
            expect(() => {
                new Customer('CUST001', 123);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid balance type', () => {
            expect(() => {
                new Customer('CUST001', 'John Doe', 'invalid');
            }).toThrow(ValidationError);
        });
    });

    describe('setBalance', () => {
        let customer;

        beforeEach(() => {
            customer = new Customer('CUST001', 'John Doe', 1000);
        });

        test('should set valid balance', () => {
            customer.setBalance(500);
            expect(customer.getBalance()).toBe(500);
        });

        test('should set balance to zero', () => {
            customer.setBalance(0);
            expect(customer.getBalance()).toBe(0);
        });

        test('should throw ValidationError for negative balance', () => {
            expect(() => {
                customer.setBalance(-100);
            }).toThrow(ValidationError);
            expect(() => {
                customer.setBalance(-100);
            }).toThrow('Balance must be a non-negative number');
        });

        test('should throw ValidationError for invalid balance type', () => {
            expect(() => {
                customer.setBalance('invalid');
            }).toThrow(ValidationError);
        });
    });

    describe('activate/deactivate', () => {
        let customer;

        beforeEach(() => {
            customer = new Customer('CUST001', 'John Doe', 1000);
        });

        test('should deactivate customer', () => {
            customer.deactivate();
            expect(customer.isCustomerActive()).toBe(false);
        });

        test('should activate customer', () => {
            customer.deactivate();
            customer.activate();
            expect(customer.isCustomerActive()).toBe(true);
        });
    });

    describe('toJSON', () => {
        test('should return JSON representation', () => {
            const customer = new Customer('CUST001', 'John Doe', 1000);
            const json = customer.toJSON();

            expect(json).toHaveProperty('id', 'CUST001');
            expect(json).toHaveProperty('name', 'John Doe');
            expect(json).toHaveProperty('balance', 1000);
            expect(json).toHaveProperty('createdAt');
            expect(json).toHaveProperty('isActive', true);
        });
    });
});
