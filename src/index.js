// Models
const Bank = require('./models/bank.model');
const Customer = require('./models/customer.model');
const Transaction = require('./models/transaction.model');

// Services
const CustomerService = require('./services/customer.service');
const BalanceService = require('./services/balance.service');
const TransactionService = require('./services/transaction.service');
const TransferService = require('./services/transfer.service');
const ManagerService = require('./services/manager.service');

// Validators
const AmountValidator = require('./validators/amount.validator');
const BalanceValidator = require('./validators/balance.validator');
const CustomerValidator = require('./validators/customer.validator');

// Interfaces
const CustomerRepositoryInterface = require('./interfaces/customer.repository.interface');
const TransactionRepositoryInterface = require('./interfaces/transaction.repository.interface');
const ValidatorInterface = require('./interfaces/validator.interface');

// Errors
const BankingErrors = require('./errors/banking.errors');

module.exports = {
    // Models
    Bank,
    Customer,
    Transaction,

    // Services
    CustomerService,
    BalanceService,
    TransactionService,
    TransferService,
    ManagerService,

    // Validators
    AmountValidator,
    BalanceValidator,
    CustomerValidator,

    // Interfaces
    CustomerRepositoryInterface,
    TransactionRepositoryInterface,
    ValidatorInterface,

    // Errors
    BankingErrors,
};
