import { startScheduledTasks } from './lib/scheduled-tasks';

/**
 * Initialize server-side functionality
 * This is called when the Next.js server starts
 */
export function initializeServer() {
  // Start scheduled tasks
  startScheduledTasks();
}

// Export for use in Next.js config
export default initializeServer;
