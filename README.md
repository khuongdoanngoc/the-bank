# The Bank - Banking System Test Project

A comprehensive in-memory banking system implementation demonstrating clean architecture principles, SOLID design patterns, and Test-Driven Development (TDD). This project showcases a complete banking workflow with customer management, transactions, transfers, and comprehensive validation.

## Features

### Core Banking Operations
- **Customer Management**: Register customers with unique IDs and initial balances
- **Balance Operations**: Deposit and withdraw money with validation
- **Money Transfers**: Internal transfers between customers with transaction tracking
- **Transaction History**: Complete audit trail of all banking operations
- **Manager Reports**: Administrative views of customers and transactions
- **Error Handling**: Robust error management with custom banking exceptions

### Technical Highlights
- **Clean Architecture**: Separation of concerns with models, services, validators, and interfaces
- **SOLID Principles**: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion
- **Design Patterns**: Repository pattern, Strategy pattern, Interface-based design
- **Comprehensive Testing**: Unit tests, integration tests, and 100% code coverage
- **Docker Support**: Containerized environment for consistent development and testing

## Architecture Overview

The system follows a layered architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────┐
│                  Services Layer                     │
│  (Business Logic & Orchestration)                   │
│  - CustomerService, BalanceService, TransferService │
│  - TransactionService, ManagerService               │
└─────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────┐
│                 Validators Layer                    │
│  (Data Validation & Business Rules)                 │
│  - AmountValidator, BalanceValidator                │
│  - CustomerValidator                                │
└─────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────┐
│                  Models Layer                       │
│  (Data Entities & Basic Validation)                 │
│  - Bank, Customer, Transaction                      │
└─────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────┐
│              Interfaces & Errors                    │
│  (Contracts & Error Handling)                       │
│  - Repository Interfaces, Custom Errors             │
└─────────────────────────────────────────────────────┘
```

## Project Structure

```
the-bank/
├── src/                          # Source code
│   ├── models/                   # Data models (entities)
│   │   ├── bank.model.js         # Bank entity with basic info
│   │   ├── customer.model.js     # Customer entity with balance
│   │   └── transaction.model.js  # Transaction entity with types
│   │
│   ├── services/                 # Business logic layer
│   │   ├── customer.service.js   # Customer registration & management
│   │   ├── balance.service.js    # Deposit & withdrawal operations
│   │   ├── transfer.service.js   # Money transfer between customers
│   │   ├── transaction.service.js # Transaction recording & history
│   │   └── manager.service.js    # Administrative reports & analytics
│   │
│   ├── validators/               # Validation logic
│   │   ├── amount.validator.js   # Amount validation rules
│   │   ├── balance.validator.js  # Balance validation (sufficient funds)
│   │   └── customer.validator.js # Customer data validation
│   │
│   ├── interfaces/               # Abstract contracts
│   │   ├── customer.repository.interface.js    # Customer data access contract
│   │   ├── transaction.repository.interface.js # Transaction data access contract
│   │   └── validator.interface.js              # Validation contract
│   │
│   ├── errors/                   # Custom error handling
│   │   └── banking.errors.js     # Banking-specific exceptions
│   │
│   └── index.js                  # Main export file
│
├── tests/                        # Test suites
│   ├── models/                   # Model unit tests
│   ├── services/                 # Service unit tests
│   ├── validators/               # Validator unit tests
│   ├── interfaces/               # Interface contract tests
│   ├── errors/                   # Error handling tests
│   ├── mocks/                    # Mock implementations for testing
│   ├── integration/              # End-to-end integration tests
│   └── setup.js                  # Test configuration
│
├── scripts/                      # Utility scripts
│   └── test-menu.js             # Interactive test runner
│
├── coverage/                     # Test coverage reports
├── docker-compose.yml           # Docker Compose configuration
├── Dockerfile                   # Docker container definition
├── jest.config.js              # Jest testing framework configuration
└── package.json                # Project dependencies and scripts
```

## Banking Flows

### 1. Customer Registration Flow
```
User Request → CustomerValidator → CustomerService → CustomerRepository
                     ↓
             Create Customer Model → Store in Memory → Return Customer Object
```

### 2. Deposit Flow
```
Deposit Request → AmountValidator → BalanceService → CustomerRepository
                        ↓
                Get Customer → Update Balance → TransactionService → Create Transaction Record
```

### 3. Withdrawal Flow
```
Withdrawal Request → AmountValidator → BalanceValidator → BalanceService
                           ↓
                   Check Sufficient Funds → Update Balance → Record Transaction
```

### 4. Transfer Flow
```
Transfer Request → Validate Amount → Validate Customers → TransferService
                         ↓
              Check Sender Balance → Update Both Balances → Create Two Transactions
                         ↓
                (Transfer Out for Sender) + (Transfer In for Receiver)
```

### 5. Transaction History Flow
```
History Request → TransactionService → TransactionRepository → Filter by Customer
                         ↓
                 Return Chronological Transaction List
```

## Quick Start

### Using Docker (Recommended)

1. **Clone and navigate to the project:**
   ```bash
   git clone <repository-url>
   cd the-bank
   ```

2. **Run with Docker Compose:**
   ```bash
   docker compose run --rm the-bank
   ```
   
   This will:
   - Build the Docker image with Node.js 22 Alpine
   - Install all dependencies
   - Start the interactive test menu
   - Mount the current directory for development

3. **Interactive Test Menu Options:**
   - Run all tests
   - Run tests with coverage
   - Run integration tests  
   - Run tests in watch mode
   - Exit

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run tests:**
   ```bash
   # Interactive test menu (recommended)
   npm run test:menu
   
   # Run all tests
   npm test
   
   # Run with coverage
   npm run test:coverage
   
   # Run integration tests only
   npm run test:integration
   
   # Watch mode for development
   npm run test:watch
   ```

## Requirements Compliance

This project fully satisfies all specified requirements while adhering to the prescribed constraints:

### ✅ Core Requirements Implementation

#### **Customer Operations**
- **Join Bank**: `CustomerService.joinBank()` - Register customers with unique IDs and initial balance
- **Deposit Money**: `BalanceService.deposit()` - Add funds to customer accounts with validation
- **Withdraw Money**: `BalanceService.withdraw()` - Remove funds with overdraft protection
- **Check Balance**: `BalanceService.getBalance()` - Real-time balance inquiry
- **View Transactions**: `TransactionService.getCustomerTransactions()` - Complete transaction history

#### **Bank Manager Operations**
- **View Total Balance**: `ManagerService.getTotalBankBalance()` - Aggregate balance across all customers
- **See All Transactions**: `ManagerService.getAllTransactions()` - System-wide transaction monitoring

#### **Business Rules Enforcement**
- **No Overdrafts**: `BalanceValidator` prevents withdrawals exceeding available balance
- **Internal Transfers**: `TransferService.transfer()` enables customer-to-customer transfers with fund validation

### ✅ Architecture Constraints Compliance

#### **What We DIDN'T Build (Following Don'ts)**
- ❌ **No User Input Mechanisms**: Pure programmatic API, no console prompts or user interaction
- ❌ **No GUI**: Text-based testing only, no visual interfaces
- ❌ **No Persistence**: In-memory data storage using JavaScript objects and arrays
- ❌ **No CLI**: No command-line interface, only programmatic function calls
- ❌ **No React Frontend**: Backend-only implementation with comprehensive test coverage
- ❌ **No Client/Server**: Single-process architecture, no HTTP servers or network communication
- ❌ **No Personal Information**: Clean, anonymous codebase focused on functionality

#### **What We DID Build (Smart Simplicity)**
- ✅ **Clean Architecture**: Layered design without over-engineering
- ✅ **SOLID Principles**: Well-structured code that's maintainable and testable
- ✅ **Comprehensive Testing**: 100% coverage proving all requirements work correctly
- ✅ **In-Memory Implementation**: Fast, simple data storage perfect for testing and demonstration

### 🧪 Verification Through Tests

#### **Customer Workflow Verification**
- Complete customer journey testing in `tests/integration/banking.integration.test.js`
- Customer registration, deposits, withdrawals, balance checks, and transaction history
- End-to-end workflow validation ensuring all customer operations work correctly

#### **Manager Operations Verification**
- System-wide data access testing in `tests/services/manager.service.test.js`
- Total bank balance calculation across all customers
- Complete transaction monitoring and customer reporting capabilities

#### **Overdraft Protection Verification**
- Withdrawal validation testing prevents exceeding available balance
- InsufficientFundsError thrown when attempting invalid withdrawals
- Balance validation ensures financial integrity

#### **Transfer Validation**
- Fund transfer testing between customers with proper validation
- Dual transaction creation (transfer out/transfer in) for complete audit trail
- Transfer only proceeds when sender has sufficient funds

## Usage Examples

### Running Specific Test Suites
```bash
# Verify customer requirements
npm test tests/services/customer.service.test.js
npm test tests/services/balance.service.test.js

# Verify manager requirements  
npm test tests/services/manager.service.test.js

# Verify business rules
npm test tests/validators/
npm test tests/integration/
```

### Demonstrating Core Functionality
```bash
# See complete banking workflow in action
npm test tests/integration/banking.integration.test.js

# Verify overdraft protection
npm test tests/services/balance.service.test.js

# Check transfer capabilities
npm test tests/services/transfer.service.test.js
```

## Test Coverage

The project maintains 100% test coverage across all components:

- **Unit Tests**: Individual component testing
- **Integration Tests**: Complete banking workflow testing  
- **Interface Tests**: Contract compliance verification
- **Error Handling Tests**: Exception scenario coverage

View detailed coverage report:
```bash
npm run test:coverage
open coverage/lcov-report/index.html
```

## Design Patterns Used

1. **Repository Pattern**: Abstracts data access layer
2. **Strategy Pattern**: Pluggable validation strategies
3. **Factory Pattern**: Transaction creation
4. **Dependency Injection**: Service composition
5. **Interface Segregation**: Focused contracts

## License

ISC License - see package.json for details
