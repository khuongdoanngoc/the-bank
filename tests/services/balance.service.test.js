const BalanceService = require('../../src/services/balance.service');
const TransactionService = require('../../src/services/transaction.service');
const CustomerRepositoryMock = require('../mocks/customer.repository.mock');
const TransactionRepositoryMock = require('../mocks/transaction.repository.mock');
const AmountValidator = require('../../src/validators/amount.validator');
const BalanceValidator = require('../../src/validators/balance.validator');
const Customer = require('../../src/models/customer.model');
const Transaction = require('../../src/models/transaction.model');
const {
    CustomerNotFoundError,
    InvalidAmountError,
    InsufficientFundsError,
} = require('../../src/errors/banking.errors');

describe('BalanceService', () => {
    let balanceService;
    let transactionService;
    let customerRepository;
    let transactionRepository;
    let customer;

    beforeEach(async () => {
        customerRepository = new CustomerRepositoryMock();
        transactionRepository = new TransactionRepositoryMock();
        transactionService = new TransactionService(transactionRepository);
        balanceService = new BalanceService(customerRepository, transactionService);

        // Create a test customer
        customer = new Customer('CUST001', 'John Doe', 1000);
        await customerRepository.save(customer);
    });

    afterEach(() => {
        customerRepository.clear();
        transactionRepository.clear();
    });

    describe('Constructor', () => {
        test('should create service with repository and transaction service', () => {
            expect(balanceService).toBeInstanceOf(BalanceService);
            expect(balanceService.customerRepository).toBe(customerRepository);
            expect(balanceService.transactionService).toBe(transactionService);
        });

        test('should create service with default validators', () => {
            expect(balanceService.amountValidator).toBeInstanceOf(AmountValidator);
            expect(balanceService.balanceValidator).toBeInstanceOf(BalanceValidator);
        });

        test('should create service with custom validators', () => {
            const customAmountValidator = new AmountValidator(5);
            const customBalanceValidator = new BalanceValidator();

            const service = new BalanceService(
                customerRepository,
                transactionService,
                customAmountValidator,
                customBalanceValidator,
            );

            expect(service.amountValidator).toBe(customAmountValidator);
            expect(service.balanceValidator).toBe(customBalanceValidator);
        });

        test('should throw error for invalid repository', () => {
            expect(() => {
                new BalanceService({}, transactionService);
            }).toThrow('Customer repository must implement CustomerRepositoryInterface');
        });
    });

    describe('deposit', () => {
        test('should deposit money successfully', async () => {
            const transaction = await balanceService.deposit('CUST001', 500, 'Test deposit');

            expect(transaction).toBeInstanceOf(Transaction);
            expect(transaction.getCustomerId()).toBe('CUST001');
            expect(transaction.getType()).toBe(Transaction.TYPES.DEPOSIT);
            expect(transaction.getAmount()).toBe(500);
            expect(transaction.getBalanceAfter()).toBe(1500);
            expect(transaction.getDescription()).toBe('Test deposit');

            // Verify customer balance updated
            const updatedCustomer = await customerRepository.findById('CUST001');
            expect(updatedCustomer.getBalance()).toBe(1500);
        });

        test('should deposit with default description', async () => {
            const transaction = await balanceService.deposit('CUST001', 500);

            expect(transaction.getDescription()).toBe('Deposit');
        });

        test('should throw InvalidAmountError for negative amount', async () => {
            await expect(balanceService.deposit('CUST001', -100)).rejects.toThrow(InvalidAmountError);

            // Verify balance unchanged
            const customer = await customerRepository.findById('CUST001');
            expect(customer.getBalance()).toBe(1000);
        });

        test('should throw InvalidAmountError for zero amount', async () => {
            await expect(balanceService.deposit('CUST001', 0)).rejects.toThrow(InvalidAmountError);
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(balanceService.deposit('NONEXISTENT', 500)).rejects.toThrow(CustomerNotFoundError);
        });

        test('should handle decimal amounts correctly', async () => {
            const transaction = await balanceService.deposit('CUST001', 123.45);

            expect(transaction.getAmount()).toBe(123.45);
            expect(transaction.getBalanceAfter()).toBe(1123.45);
        });
    });

    describe('withdraw', () => {
        test('should withdraw money successfully', async () => {
            const transaction = await balanceService.withdraw('CUST001', 300, 'Test withdrawal');

            expect(transaction).toBeInstanceOf(Transaction);
            expect(transaction.getCustomerId()).toBe('CUST001');
            expect(transaction.getType()).toBe(Transaction.TYPES.WITHDRAWAL);
            expect(transaction.getAmount()).toBe(-300); // Negative for withdrawal
            expect(transaction.getBalanceAfter()).toBe(700);
            expect(transaction.getDescription()).toBe('Test withdrawal');

            // Verify customer balance updated
            const updatedCustomer = await customerRepository.findById('CUST001');
            expect(updatedCustomer.getBalance()).toBe(700);
        });

        test('should withdraw with default description', async () => {
            const transaction = await balanceService.withdraw('CUST001', 300);

            expect(transaction.getDescription()).toBe('Withdrawal');
        });

        test('should withdraw entire balance', async () => {
            const transaction = await balanceService.withdraw('CUST001', 1000);

            expect(transaction.getBalanceAfter()).toBe(0);

            const updatedCustomer = await customerRepository.findById('CUST001');
            expect(updatedCustomer.getBalance()).toBe(0);
        });

        test('should throw InsufficientFundsError when withdrawal exceeds balance', async () => {
            await expect(balanceService.withdraw('CUST001', 1500)).rejects.toThrow(InsufficientFundsError);

            // Verify balance unchanged
            const customer = await customerRepository.findById('CUST001');
            expect(customer.getBalance()).toBe(1000);
        });

        test('should throw InvalidAmountError for negative amount', async () => {
            await expect(balanceService.withdraw('CUST001', -100)).rejects.toThrow(InvalidAmountError);
        });

        test('should throw InvalidAmountError for zero amount', async () => {
            await expect(balanceService.withdraw('CUST001', 0)).rejects.toThrow(InvalidAmountError);
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(balanceService.withdraw('NONEXISTENT', 500)).rejects.toThrow(CustomerNotFoundError);
        });

        test('should handle decimal amounts correctly', async () => {
            const transaction = await balanceService.withdraw('CUST001', 123.45);

            expect(transaction.getAmount()).toBe(-123.45);
            expect(transaction.getBalanceAfter()).toBe(876.55);
        });

        test('should prevent overdraft by 0.01', async () => {
            await expect(balanceService.withdraw('CUST001', 1000.01)).rejects.toThrow(InsufficientFundsError);
        });
    });

    describe('getBalance', () => {
        test('should return customer balance', async () => {
            const balance = await balanceService.getBalance('CUST001');

            expect(balance).toBe(1000);
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(balanceService.getBalance('NONEXISTENT')).rejects.toThrow(CustomerNotFoundError);
        });

        test('should return updated balance after deposit', async () => {
            await balanceService.deposit('CUST001', 500);
            const balance = await balanceService.getBalance('CUST001');

            expect(balance).toBe(1500);
        });

        test('should return updated balance after withdrawal', async () => {
            await balanceService.withdraw('CUST001', 300);
            const balance = await balanceService.getBalance('CUST001');

            expect(balance).toBe(700);
        });
    });

    describe('getCustomerById', () => {
        test('should return customer by id', async () => {
            const customer = await balanceService.getCustomerById('CUST001');
            expect(customer).toBeInstanceOf(Customer);
            expect(customer.getId()).toBe('CUST001');
            expect(customer.getName()).toBe('John Doe');
            expect(customer.getBalance()).toBe(1000);
            expect(customer.isCustomerActive()).toBe(true);
            expect(customer.getCreatedAt()).toBeInstanceOf(Date);
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(balanceService.getCustomerById('NONEXISTENT')).rejects.toThrow(CustomerNotFoundError);
        });
    });

    describe('Integration scenarios', () => {
        test('should handle multiple deposits and withdrawals', async () => {
            // Initial balance: 1000
            await balanceService.deposit('CUST001', 500); // 1500
            await balanceService.withdraw('CUST001', 200); // 1300
            await balanceService.deposit('CUST001', 300); // 1600
            await balanceService.withdraw('CUST001', 100); // 1500

            const finalBalance = await balanceService.getBalance('CUST001');
            expect(finalBalance).toBe(1500);

            // Verify transaction history
            const transactions = await transactionService.getCustomerTransactions('CUST001');
            expect(transactions).toHaveLength(4);
        });

        test('should handle customer with zero balance', async () => {
            // Create customer with zero balance
            const zeroBalanceCustomer = new Customer('CUST002', 'Jane Doe', 0);
            await customerRepository.save(zeroBalanceCustomer);

            // Should be able to deposit
            await balanceService.deposit('CUST002', 100);
            expect(await balanceService.getBalance('CUST002')).toBe(100);

            // Should not be able to withdraw more than balance
            await expect(balanceService.withdraw('CUST002', 200)).rejects.toThrow(InsufficientFundsError);

            // Should be able to withdraw exact balance
            await balanceService.withdraw('CUST002', 100);
            expect(await balanceService.getBalance('CUST002')).toBe(0);
        });

        test('should handle very large amounts', async () => {
            const largeAmount = 999999.99;
            const transaction = await balanceService.deposit('CUST001', largeAmount);

            expect(transaction.getAmount()).toBe(largeAmount);
            expect(transaction.getBalanceAfter()).toBe(1000 + largeAmount);
        });

        test('should handle very small amounts', async () => {
            const smallAmount = 0.01;
            const transaction = await balanceService.deposit('CUST001', smallAmount);

            expect(transaction.getAmount()).toBe(smallAmount);
            expect(transaction.getBalanceAfter()).toBe(1000.01);
        });
    });
});
