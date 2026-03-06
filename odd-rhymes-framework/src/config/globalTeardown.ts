import { logger } from '../utils/logger';

export default async function globalTeardown(): Promise<void> {
  logger.info('───────────────────────────────────────────────');
  logger.info('  Odd Rhymes (PTY) Ltd — Test Suite Complete   ');
  logger.info(`  Finished at: ${new Date().toISOString()}      `);
  logger.info('═══════════════════════════════════════════════');
}
