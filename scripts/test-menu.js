#!/usr/bin/env node

const inquirer = require('inquirer');
const { spawn } = require('child_process');

const testOptions = [
    {
        name: 'Run all tests',
        value: 'all',
        command: 'npm test',
    },
    {
        name: 'Run tests with coverage',
        value: 'coverage',
        command: 'npm run test:coverage',
    },
    {
        name: 'Run integration tests (cover requirements)',
        value: 'integration',
        command: 'npm run test:integration',
    },
    {
        name: 'Run tests in watch mode',
        value: 'watch',
        command: 'npm run test:watch',
    },
    {
        name: 'Exit',
        value: 'exit',
    },
];

async function showTestMenu() {
    try {
        const answer = await inquirer.prompt([
            {
                type: 'list',
                name: 'testChoice',
                message: 'Select test option:',
                choices: testOptions,
                pageSize: 10,
            },
        ]);

        const selectedOption = testOptions.find(option => option.value === answer.testChoice);

        if (answer.testChoice === 'exit') {
            process.exit(0);
        }

        // Run the selected command
        const [command, ...args] = selectedOption.command.split(' ');
        const childProcess = spawn(command, args, {
            stdio: 'inherit',
            shell: true,
        });

        childProcess.on('close', code => {
            askToRunAgain();
        });

        childProcess.on('error', error => {
            console.error(`Error running test: ${error.message}`);
            askToRunAgain();
        });
    } catch (error) {
        if (error.isTtyError) {
            console.error('Terminal does not support interactive prompts');
        } else {
            console.error('An error occurred:', error.message);
        }
        process.exit(1);
    }
}

async function askToRunAgain() {
    try {
        const answer = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'runAgain',
                message: 'Run another test?',
                default: true,
            },
        ]);

        if (answer.runAgain) {
            showTestMenu();
        } else {
            process.exit(0);
        }
    } catch (error) {
        console.error('An error occurred:', error.message);
        process.exit(1);
    }
}

// Start the menu
showTestMenu();
