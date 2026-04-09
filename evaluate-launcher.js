#!/usr/bin/env node

/**
 * OpenCLI Launcher for evaluate CLI
 *
 * This lightweight launcher handles dependency management and provides
 * seamless evaluate CLI execution through OpenCLI.
 *
 * Features:
 * - Auto-installs dependencies if missing
 * - Provides user feedback during installation
 * - Transparent passthrough to actual CLI
 * - OpenCLI-native execution
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ANSI color codes for output
const colors = {
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
  reset: '\x1b[0m'
};

// Path to actual evaluate CLI
const EVALUATE_CLI_PATH = path.join(__dirname, 'bin', 'evaluate.mjs');
const PACKAGE_JSON_PATH = path.join(__dirname, 'package.json');
const NODE_MODULES_PATH = path.join(__dirname, 'node_modules');

/**
 * Check if dependencies are installed
 */
function areDependenciesInstalled() {
  if (!fs.existsSync(NODE_MODULES_PATH)) {
    return false;
  }

  // Check for key dependencies
  const requiredDeps = ['langfuse', 'postgres', 'js-yaml', 'syllable'];
  for (const dep of requiredDeps) {
    if (!fs.existsSync(path.join(NODE_MODULES_PATH, dep))) {
      return false;
    }
  }

  return true;
}

/**
 * Install dependencies
 */
async function installDependencies() {
  console.log(`${colors.cyan}📦 Installing evaluate CLI dependencies...${colors.reset}`);

  return new Promise((resolve, reject) => {
    const npm = spawn('npm', ['install', '--production'], {
      cwd: __dirname,
      stdio: 'inherit'
    });

    npm.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`npm install failed with code ${code}`));
      } else {
        console.log(`${colors.green}✅ Dependencies installed successfully${colors.reset}`);
        resolve();
      }
    });

    npm.on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Run the evaluate CLI
 */
function runEvaluateCLI(args) {
  const evaluate = spawn('node', [EVALUATE_CLI_PATH, ...args], {
    stdio: 'inherit'
  });

  evaluate.on('error', (err) => {
    console.error(`${colors.red}Error running evaluate CLI: ${err.message}${colors.reset}`);
    process.exit(1);
  });

  evaluate.on('exit', (code) => {
    process.exit(code || 0);
  });
}

/**
 * Main execution
 */
async function main() {
  const args = process.argv.slice(2);

  // Check if evaluate CLI exists
  if (!fs.existsSync(EVALUATE_CLI_PATH)) {
    console.error(`${colors.red}Error: Evaluate CLI not found at ${EVALUATE_CLI_PATH}${colors.reset}`);
    process.exit(1);
  }

  // Check dependencies (skip for help commands)
  if (!args.includes('--help') && !args.includes('-h')) {
    if (!areDependenciesInstalled()) {
      try {
        await installDependencies();
      } catch (error) {
        console.error(`${colors.red}Failed to install dependencies: ${error.message}${colors.reset}`);
        process.exit(1);
      }
    }
  }

  // Run the CLI
  runEvaluateCLI(args);
}

// Handle errors
process.on('unhandledRejection', (err) => {
  console.error(`${colors.red}Unhandled error: ${err.message}${colors.reset}`);
  process.exit(1);
});

// Execute
main().catch((err) => {
  console.error(`${colors.red}Fatal error: ${err.message}${colors.reset}`);
  process.exit(1);
});