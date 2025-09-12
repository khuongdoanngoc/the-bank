const CustomerRepositoryInterface = require('../../src/interfaces/customer.repository.interface');

describe('CustomerRepositoryInterface', () => {
    let customerRepositoryInterface;

    beforeEach(() => {
        customerRepositoryInterface = new CustomerRepositoryInterface();
    });

    describe('Contract Testing - Interface Methods', () => {
        test('should have findById method', () => {
            expect(typeof customerRepositoryInterface.findById).toBe('function');
        });

        test('should have save method', () => {
            expect(typeof customerRepositoryInterface.save).toBe('function');
        });

        test('should have updateBalance method', () => {
            expect(typeof customerRepositoryInterface.updateBalance).toBe('function');
        });

        test('should have findAll method', () => {
            expect(typeof customerRepositoryInterface.findAll).toBe('function');
        });

        test('should have exists method', () => {
            expect(typeof customerRepositoryInterface.exists).toBe('function');
        });
    });

    describe('Error Testing - Methods throw NotImplemented errors', () => {
        test('findById should throw error when not implemented', async () => {
            await expect(customerRepositoryInterface.findById('123')).rejects.toThrow(
                'findById method must be implemented',
            );
        });

        test('save should throw error when not implemented', async () => {
            await expect(customerRepositoryInterface.save({})).rejects.toThrow('save method must be implemented');
        });

        test('updateBalance should throw error when not implemented', async () => {
            await expect(customerRepositoryInterface.updateBalance('123', 100)).rejects.toThrow(
                'updateBalance method must be implemented',
            );
        });

        test('findAll should throw error when not implemented', async () => {
            await expect(customerRepositoryInterface.findAll()).rejects.toThrow('findAll method must be implemented');
        });

        test('exists should throw error when not implemented', async () => {
            await expect(customerRepositoryInterface.exists('123')).rejects.toThrow(
                'exists method must be implemented',
            );
        });
    });

    describe('Implementation Testing - Mock implementations work correctly', () => {
        class MockCustomerRepository {
            async findById(customerId) {
                return { id: customerId, name: 'Test Customer' };
            }

            async save(customer) {
                return { ...customer, id: 'generated-id' };
            }

            async updateBalance(customerId, newBalance) {
                // Mock implementation
                return;
            }

            async findAll() {
                return [{ id: '1', name: 'Customer 1' }];
            }

            async exists(customerId) {
                return customerId === '123';
            }
        }

        let mockCustomerRepository;

        beforeEach(() => {
            mockCustomerRepository = new MockCustomerRepository();
        });

        test('mock implementation should work for findById', async () => {
            const result = await mockCustomerRepository.findById('123');
            expect(result).toEqual({ id: '123', name: 'Test Customer' });
        });

        test('mock implementation should work for save', async () => {
            const customer = { name: 'New Customer' };
            const result = await mockCustomerRepository.save(customer);
            expect(result.id).toBe('generated-id');
        });

        test('mock implementation should work for exists', async () => {
            expect(await mockCustomerRepository.exists('123')).toBe(true);
            expect(await mockCustomerRepository.exists('999')).toBe(false);
        });
    });
});
