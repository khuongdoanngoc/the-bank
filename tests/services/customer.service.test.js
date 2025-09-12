const CustomerService = require('../../src/services/customer.service');
const CustomerRepositoryMock = require('../mocks/customer.repository.mock');
const CustomerValidator = require('../../src/validators/customer.validator');
const Customer = require('../../src/models/customer.model');
const { CustomerAlreadyExistsError, CustomerNotFoundError } = require('../../src/errors/banking.errors');

describe('CustomerService', () => {
    let customerService;
    let customerRepository;
    let customerValidator;

    beforeEach(() => {
        customerRepository = new CustomerRepositoryMock();
        customerValidator = new CustomerValidator();
        customerService = new CustomerService(customerRepository, customerValidator);
    });

    afterEach(() => {
        customerRepository.clear();
    });

    describe('Constructor', () => {
        test('should create service with repository and validator', () => {
            expect(customerService).toBeInstanceOf(CustomerService);
            expect(customerService.customerRepository).toBe(customerRepository);
            expect(customerService.customerValidator).toBe(customerValidator);
        });

        test('should create service with default validator', () => {
            const service = new CustomerService(customerRepository);
            expect(service.customerValidator).toBeInstanceOf(CustomerValidator);
        });

        test('should throw error for invalid repository', () => {
            expect(() => {
                new CustomerService({});
            }).toThrow('Customer repository must implement CustomerRepositoryInterface');
        });
    });

    describe('joinBank', () => {
        test('should create new customer successfully', async () => {
            const customer = await customerService.joinBank('CUST001', 'John Doe', 1000);

            expect(customer).toBeInstanceOf(Customer);
            expect(customer.getId()).toBe('CUST001');
            expect(customer.getName()).toBe('John Doe');
            expect(customer.getBalance()).toBe(1000);
            expect(customerRepository.getCustomerCount()).toBe(1);
        });

        test('should create customer with default balance', async () => {
            const customer = await customerService.joinBank('CUST001', 'John Doe');

            expect(customer.getBalance()).toBe(0);
        });

        test('should throw CustomerAlreadyExistsError for duplicate ID', async () => {
            await customerService.joinBank('CUST001', 'John Doe', 1000);

            await expect(customerService.joinBank('CUST001', 'Jane Doe', 500)).rejects.toThrow(
                CustomerAlreadyExistsError,
            );

            expect(customerRepository.getCustomerCount()).toBe(1);
        });

        test('should validate customer data before creation', async () => {
            await expect(customerService.joinBank('', 'John Doe', 1000)).rejects.toThrow();

            await expect(customerService.joinBank('CUST001', '', 1000)).rejects.toThrow();

            await expect(customerService.joinBank('CUST001', 'John Doe', -100)).rejects.toThrow();
        });
    });

    describe('getCustomer', () => {
        beforeEach(async () => {
            await customerService.joinBank('CUST001', 'John Doe', 1000);
        });

        test('should return existing customer', async () => {
            const customer = await customerService.getCustomer('CUST001');

            expect(customer).toBeInstanceOf(Customer);
            expect(customer.getId()).toBe('CUST001');
            expect(customer.getName()).toBe('John Doe');
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(customerService.getCustomer('NONEXISTENT')).rejects.toThrow(CustomerNotFoundError);
        });
    });

    describe('getAllCustomers', () => {
        test('should return empty array when no customers', async () => {
            const customers = await customerService.getAllCustomers();
            expect(customers).toEqual([]);
        });

        test('should return all customers', async () => {
            await customerService.joinBank('CUST001', 'John Doe', 1000);
            await customerService.joinBank('CUST002', 'Jane Doe', 2000);

            const customers = await customerService.getAllCustomers();
            expect(customers).toHaveLength(2);
            expect(customers[0].getId()).toBe('CUST001');
            expect(customers[1].getId()).toBe('CUST002');
        });
    });

    describe('deactivateCustomer', () => {
        beforeEach(async () => {
            await customerService.joinBank('CUST001', 'John Doe', 1000);
        });

        test('should deactivate existing customer', async () => {
            await customerService.deactivateCustomer('CUST001');

            const customer = await customerService.getCustomer('CUST001');
            expect(customer.isCustomerActive()).toBe(false);
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(customerService.deactivateCustomer('NONEXISTENT')).rejects.toThrow(CustomerNotFoundError);
        });
    });

    describe('activateCustomer', () => {
        beforeEach(async () => {
            await customerService.joinBank('CUST001', 'John Doe', 1000);
            await customerService.deactivateCustomer('CUST001');
        });

        test('should activate deactivated customer', async () => {
            await customerService.activateCustomer('CUST001');

            const customer = await customerService.getCustomer('CUST001');
            expect(customer.isCustomerActive()).toBe(true);
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(customerService.activateCustomer('NONEXISTENT')).rejects.toThrow(CustomerNotFoundError);
        });
    });

    describe('customerExists', () => {
        beforeEach(async () => {
            await customerService.joinBank('CUST001', 'John Doe', 1000);
        });

        test('should return true for existing customer', async () => {
            const exists = await customerService.customerExists('CUST001');
            expect(exists).toBe(true);
        });

        test('should return false for non-existing customer', async () => {
            const exists = await customerService.customerExists('NONEXISTENT');
            expect(exists).toBe(false);
        });
    });

    describe('Integration scenarios', () => {
        test('should handle multiple customers with different operations', async () => {
            // Create multiple customers
            await customerService.joinBank('CUST001', 'John Doe', 1000);
            await customerService.joinBank('CUST002', 'Jane Smith', 2000);
            await customerService.joinBank('CUST003', "O'Connor", 0);

            // Verify all customers exist
            expect(await customerService.customerExists('CUST001')).toBe(true);
            expect(await customerService.customerExists('CUST002')).toBe(true);
            expect(await customerService.customerExists('CUST003')).toBe(true);

            // Deactivate one customer
            await customerService.deactivateCustomer('CUST002');

            // Get all customers and verify states
            const customers = await customerService.getAllCustomers();
            expect(customers).toHaveLength(3);

            const activeCustomers = customers.filter(c => c.isCustomerActive());
            expect(activeCustomers).toHaveLength(2);
        });

        test('should handle edge cases in customer names', async () => {
            const edgeCaseNames = ['Mary-Jane', "O'Connor", 'José María'];

            for (let i = 0; i < edgeCaseNames.length; i++) {
                await customerService.joinBank(`CUST00${i + 1}`, edgeCaseNames[i], 1000);
            }

            const customers = await customerService.getAllCustomers();
            expect(customers).toHaveLength(3);
            expect(customers.map(c => c.getName())).toEqual(edgeCaseNames);
        });
    });
});
