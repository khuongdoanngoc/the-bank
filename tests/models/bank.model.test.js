const Bank = require('../../src/models/bank.model');
const { ValidationError } = require('../../src/errors/banking.errors');

describe('Bank Model', () => {
    describe('Constructor', () => {
        test('should create bank with default name', () => {
            const bank = new Bank();

            expect(bank.getName()).toBe('Simple Bank');
            expect(bank.isBankActive()).toBe(true);
            expect(bank.getCreatedAt()).toBeInstanceOf(Date);
        });

        test('should create bank with custom name', () => {
            const bank = new Bank('Test Bank');

            expect(bank.getName()).toBe('Test Bank');
        });

        test('should throw ValidationError for empty name', () => {
            expect(() => {
                new Bank('');
            }).toThrow(ValidationError);
            expect(() => {
                new Bank('');
            }).toThrow('Bank name is required and must be a non-empty string');
        });

        test('should throw ValidationError for whitespace-only name', () => {
            expect(() => {
                new Bank('   ');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for non-string name', () => {
            expect(() => {
                new Bank(123);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for null name', () => {
            expect(() => {
                new Bank(null);
            }).toThrow(ValidationError);
        });
    });

    describe('setName', () => {
        let bank;

        beforeEach(() => {
            bank = new Bank('Test Bank');
        });

        test('should set valid name', () => {
            bank.setName('New Bank Name');
            expect(bank.getName()).toBe('New Bank Name');
        });

        test('should throw ValidationError for empty name', () => {
            expect(() => {
                bank.setName('');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for whitespace-only name', () => {
            expect(() => {
                bank.setName('   ');
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for non-string name', () => {
            expect(() => {
                bank.setName(123);
            }).toThrow(ValidationError);
        });
    });

    describe('activate/deactivate', () => {
        let bank;

        beforeEach(() => {
            bank = new Bank('Test Bank');
        });

        test('should deactivate bank', () => {
            bank.deactivate();
            expect(bank.isBankActive()).toBe(false);
        });

        test('should activate bank', () => {
            bank.deactivate();
            bank.activate();
            expect(bank.isBankActive()).toBe(true);
        });

        test('should start as active by default', () => {
            expect(bank.isBankActive()).toBe(true);
        });
    });

    describe('getCreatedAt', () => {
        test('should return creation date', () => {
            const beforeCreation = new Date();
            const bank = new Bank('Test Bank');
            const afterCreation = new Date();

            const createdAt = bank.getCreatedAt();
            expect(createdAt).toBeInstanceOf(Date);
            expect(createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
            expect(createdAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
        });
    });

    describe('toJSON', () => {
        test('should return JSON representation', () => {
            const bank = new Bank('Test Bank');
            const json = bank.toJSON();

            expect(json).toHaveProperty('name', 'Test Bank');
            expect(json).toHaveProperty('createdAt');
            expect(json).toHaveProperty('isActive', true);
            expect(json.createdAt).toBeInstanceOf(Date);
        });

        test('should include correct active status after deactivation', () => {
            const bank = new Bank('Test Bank');
            bank.deactivate();
            const json = bank.toJSON();

            expect(json.isActive).toBe(false);
        });
    });
});
