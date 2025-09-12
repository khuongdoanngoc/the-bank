const TransferService = require('../../src/services/transfer.service');
const TransactionService = require('../../src/services/transaction.service');
const CustomerRepositoryMock = require('../mocks/customer.repository.mock');
const TransactionRepositoryMock = require('../mocks/transaction.repository.mock');
const AmountValidator = require('../../src/validators/amount.validator');
const BalanceValidator = require('../../src/validators/balance.validator');
const Customer = require('../../src/models/customer.model');
const Transaction = require('../../src/models/transaction.model');
const {
    CustomerNotFoundError,
    ValidationError,
    InvalidAmountError,
    InsufficientFundsError,
} = require('../../src/errors/banking.errors');

describe('TransferService', () => {
    let transferService;
    let transactionService;
    let customerRepository;
    let transactionRepository;
    let fromCustomer;
    let toCustomer;

    beforeEach(async () => {
        customerRepository = new CustomerRepositoryMock();
        transactionRepository = new TransactionRepositoryMock();
        transactionService = new TransactionService(transactionRepository);
        transferService = new TransferService(customerRepository, transactionService);

        // Create test customers
        fromCustomer = new Customer('FROM001', 'John Doe', 1000);
        toCustomer = new Customer('TO001', 'Jane Smith', 500);
        await customerRepository.save(fromCustomer);
        await customerRepository.save(toCustomer);
    });

    afterEach(() => {
        customerRepository.clear();
        transactionRepository.clear();
    });

    describe('Constructor', () => {
        test('should create service with repositories and services', () => {
            expect(transferService).toBeInstanceOf(TransferService);
            expect(transferService.customerRepository).toBe(customerRepository);
            expect(transferService.transactionService).toBe(transactionService);
        });

        test('should create service with default validators', () => {
            expect(transferService.amountValidator).toBeInstanceOf(AmountValidator);
            expect(transferService.balanceValidator).toBeInstanceOf(BalanceValidator);
        });

        test('should create service with custom validators', () => {
            const customAmountValidator = new AmountValidator(5);
            const customBalanceValidator = new BalanceValidator();

            const service = new TransferService(
                customerRepository,
                transactionService,
                customAmountValidator,
                customBalanceValidator
            );

            expect(service.amountValidator).toBe(customAmountValidator);
            expect(service.balanceValidator).toBe(customBalanceValidator);
        });

        test('should throw error for invalid repository', () => {
            expect(() => {
                new TransferService({}, transactionService);
            }).toThrow('Customer repository must implement CustomerRepositoryInterface');
        });
    });

    describe('transfer', () => {
        test('should transfer money successfully', async () => {
            const result = await transferService.transfer('FROM001', 'TO001', 300, 'Test transfer');

            expect(result).toHaveProperty('fromTransaction');
            expect(result).toHaveProperty('toTransaction');

            // Check from transaction
            expect(result.fromTransaction).toBeInstanceOf(Transaction);
            expect(result.fromTransaction.getCustomerId()).toBe('FROM001');
            expect(result.fromTransaction.getType()).toBe(Transaction.TYPES.TRANSFER_OUT);
            expect(result.fromTransaction.getAmount()).toBe(-300);
            expect(result.fromTransaction.getBalanceAfter()).toBe(700);
            expect(result.fromTransaction.getDescription()).toBe('Test transfer to Jane Smith');

            // Check to transaction
            expect(result.toTransaction).toBeInstanceOf(Transaction);
            expect(result.toTransaction.getCustomerId()).toBe('TO001');
            expect(result.toTransaction.getType()).toBe(Transaction.TYPES.TRANSFER_IN);
            expect(result.toTransaction.getAmount()).toBe(300);
            expect(result.toTransaction.getBalanceAfter()).toBe(800);
            expect(result.toTransaction.getDescription()).toBe('Test transfer from John Doe');

            // Verify customer balances updated
            const updatedFromCustomer = await customerRepository.findById('FROM001');
            const updatedToCustomer = await customerRepository.findById('TO001');
            expect(updatedFromCustomer.getBalance()).toBe(700);
            expect(updatedToCustomer.getBalance()).toBe(800);
        });

        test('should transfer with default description', async () => {
            const result = await transferService.transfer('FROM001', 'TO001', 200);

            expect(result.fromTransaction.getDescription()).toBe('Internal Transfer to Jane Smith');
            expect(result.toTransaction.getDescription()).toBe('Internal Transfer from John Doe');
        });

        test('should handle transfers with entire balance', async () => {
            const result = await transferService.transfer('FROM001', 'TO001', 1000);

            expect(result.fromTransaction.getBalanceAfter()).toBe(0);
            expect(result.toTransaction.getBalanceAfter()).toBe(1500);

            const updatedFromCustomer = await customerRepository.findById('FROM001');
            expect(updatedFromCustomer.getBalance()).toBe(0);
        });

        test('should throw InsufficientFundsError when transfer exceeds balance', async () => {
            await expect(transferService.transfer('FROM001', 'TO001', 1500))
                .rejects.toThrow(InsufficientFundsError);

            // Verify balances unchanged
            const fromCustomer = await customerRepository.findById('FROM001');
            const toCustomer = await customerRepository.findById('TO001');
            expect(fromCustomer.getBalance()).toBe(1000);
            expect(toCustomer.getBalance()).toBe(500);
        });

        test('should throw ValidationError for negative amount', async () => {
            await expect(transferService.transfer('FROM001', 'TO001', -100))
                .rejects.toThrow(ValidationError);
        });

        test('should throw ValidationError for zero amount', async () => {
            await expect(transferService.transfer('FROM001', 'TO001', 0))
                .rejects.toThrow(ValidationError);
        });

        test('should throw CustomerNotFoundError for non-existing from customer', async () => {
            await expect(transferService.transfer('NONEXISTENT', 'TO001', 100))
                .rejects.toThrow(CustomerNotFoundError);
        });

        test('should throw CustomerNotFoundError for non-existing to customer', async () => {
            await expect(transferService.transfer('FROM001', 'NONEXISTENT', 100))
                .rejects.toThrow(CustomerNotFoundError);
        });

        test('should handle decimal amounts correctly', async () => {
            const result = await transferService.transfer('FROM001', 'TO001', 123.45);

            expect(result.fromTransaction.getAmount()).toBe(-123.45);
            expect(result.fromTransaction.getBalanceAfter()).toBe(876.55);
            expect(result.toTransaction.getAmount()).toBe(123.45);
            expect(result.toTransaction.getBalanceAfter()).toBe(623.45);
        });
    });

    describe('validateTransferInputs', () => {
        test('should pass validation for valid inputs', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', 100);
            }).not.toThrow();
        });

        test('should throw ValidationError for invalid fromCustomerId - null', () => {
            expect(() => {
                transferService.validateTransferInputs(null, 'TO001', 100);
            }).toThrow(ValidationError);
            
            expect(() => {
                transferService.validateTransferInputs(null, 'TO001', 100);
            }).toThrow('From customer ID is required and must be a string');
        });

        test('should throw ValidationError for invalid fromCustomerId - undefined', () => {
            expect(() => {
                transferService.validateTransferInputs(undefined, 'TO001', 100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid fromCustomerId - empty string', () => {
            expect(() => {
                transferService.validateTransferInputs('', 'TO001', 100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid fromCustomerId - number', () => {
            expect(() => {
                transferService.validateTransferInputs(123, 'TO001', 100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid toCustomerId - null', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', null, 100);
            }).toThrow(ValidationError);
            
            expect(() => {
                transferService.validateTransferInputs('FROM001', null, 100);
            }).toThrow('To customer ID is required and must be a string');
        });

        test('should throw ValidationError for invalid toCustomerId - undefined', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', undefined, 100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid toCustomerId - empty string', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', '', 100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid toCustomerId - number', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 123, 100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for same customer transfer', () => {
            expect(() => {
                transferService.validateTransferInputs('SAME001', 'SAME001', 100);
            }).toThrow(ValidationError);
            
            expect(() => {
                transferService.validateTransferInputs('SAME001', 'SAME001', 100);
            }).toThrow('Cannot transfer to the same customer');
        });

        test('should throw ValidationError for invalid amount - string', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', 'invalid');
            }).toThrow(ValidationError);
            
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', 'invalid');
            }).toThrow('Transfer amount must be a positive number');
        });

        test('should throw ValidationError for invalid amount - negative', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', -100);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid amount - zero', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', 0);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid amount - null', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', null);
            }).toThrow(ValidationError);
        });

        test('should throw ValidationError for invalid amount - object', () => {
            expect(() => {
                transferService.validateTransferInputs('FROM001', 'TO001', {});
            }).toThrow(ValidationError);
        });
    });

    describe('getCustomerById', () => {
        test('should return customer by id', async () => {
            const customer = await transferService.getCustomerById('FROM001');
            expect(customer).toBeInstanceOf(Customer);
            expect(customer.getId()).toBe('FROM001');
            expect(customer.getName()).toBe('John Doe');
        });

        test('should throw CustomerNotFoundError for non-existing customer', async () => {
            await expect(transferService.getCustomerById('NONEXISTENT'))
                .rejects.toThrow(CustomerNotFoundError);
        });
    });

    describe('Integration scenarios', () => {
        test('should handle multiple transfers correctly', async () => {
            // Initial: FROM001=1000, TO001=500
            await transferService.transfer('FROM001', 'TO001', 200); // FROM001=800, TO001=700
            await transferService.transfer('TO001', 'FROM001', 100); // FROM001=900, TO001=600
            await transferService.transfer('FROM001', 'TO001', 300); // FROM001=600, TO001=900

            const finalFromCustomer = await customerRepository.findById('FROM001');
            const finalToCustomer = await customerRepository.findById('TO001');

            expect(finalFromCustomer.getBalance()).toBe(600);
            expect(finalToCustomer.getBalance()).toBe(900);

            // Verify transaction history
            const allTransactions = await transactionService.getAllTransactions();
            expect(allTransactions).toHaveLength(6); // 3 transfers × 2 transactions each
        });

        test('should handle transfers with very small amounts', async () => {
            const result = await transferService.transfer('FROM001', 'TO001', 0.01);

            expect(result.fromTransaction.getAmount()).toBe(-0.01);
            expect(result.fromTransaction.getBalanceAfter()).toBe(999.99);
            expect(result.toTransaction.getAmount()).toBe(0.01);
            expect(result.toTransaction.getBalanceAfter()).toBe(500.01);
        });

        test('should handle transfers with large amounts', async () => {
            // Set up customer with large balance
            const richCustomer = new Customer('RICH001', 'Rich Person', 999999.99);
            await customerRepository.save(richCustomer);

            const result = await transferService.transfer('RICH001', 'TO001', 500000);

            expect(result.fromTransaction.getBalanceAfter()).toBe(499999.99);
            expect(result.toTransaction.getBalanceAfter()).toBe(500500);
        });

        test('should maintain transaction order and integrity', async () => {
            await transferService.transfer('FROM001', 'TO001', 100);
            await transferService.transfer('FROM001', 'TO001', 200);

            const fromTransactions = await transactionService.getCustomerTransactions('FROM001');
            const toTransactions = await transactionService.getCustomerTransactions('TO001');

            expect(fromTransactions).toHaveLength(2);
            expect(toTransactions).toHaveLength(2);

            // All FROM001 transactions should be TRANSFER_OUT with negative amounts
            fromTransactions.forEach(transaction => {
                expect(transaction.getType()).toBe(Transaction.TYPES.TRANSFER_OUT);
                expect(transaction.getAmount()).toBeLessThan(0);
            });

            // All TO001 transactions should be TRANSFER_IN with positive amounts
            toTransactions.forEach(transaction => {
                expect(transaction.getType()).toBe(Transaction.TYPES.TRANSFER_IN);
                expect(transaction.getAmount()).toBeGreaterThan(0);
            });
        });

        test('should prevent overdraft protection', async () => {
            await expect(transferService.transfer('FROM001', 'TO001', 1000.01))
                .rejects.toThrow(InsufficientFundsError);

            // Verify balances are unchanged
            const fromCustomer = await customerRepository.findById('FROM001');
            const toCustomer = await customerRepository.findById('TO001');
            expect(fromCustomer.getBalance()).toBe(1000);
            expect(toCustomer.getBalance()).toBe(500);
        });
    });
});
