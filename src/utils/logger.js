import chalk from 'chalk';

let isVerbose = false;

const logger = {
  /**
   * Sets up the logger configuration.
   * @param {object} options - The command line options.
   * @param {boolean} options.verbose - Whether verbose mode is enabled.
   */
  setup: (options) => {
    isVerbose = !!options.verbose;
  },

  /**
   * Logs a debug message, only if in verbose mode.
   * @param {string} message - The message to log.
   */
  debug: (message) => {
    if (isVerbose) {
      console.log(message);
    }
  },

  /**
   * Logs an informational message.
   * @param {string} message - The message to log.
   */
  info: (message) => {
    console.log(message);
  },

  /**
   * Logs a success message.
   * @param {string} message - The message to log.
   */
  success: (message) => {
    console.log(chalk.green(message));
  },

  /**
   * Logs a warning message.
   * @param {string} message - The message to log.
   */
  warn: (message) => {
    console.log(chalk.yellow(message));
  },

  /**
   * Logs an error message.
   * @param {string} message - The message to log.
   */
  error: (message) => {
    console.error(chalk.red(message));
  },
};

export default logger;
