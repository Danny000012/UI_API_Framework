import { logger } from '../utils/logger';

export default async function globalSetup(): Promise<void> {
  logger.info('═══════════════════════════════════════════════');
  logger.info('  Odd Rhymes (PTY) Ltd — Test Suite Starting   ');
  logger.info('═══════════════════════════════════════════════');
  logger.info(`Environment : ${process.env['ENV'] ?? 'dev'}`);
  logger.info(`API Base URL: ${process.env['API_BASE_URL'] ?? 'https://jsonplaceholder.typicode.com'}`);
  logger.info(`Timestamp   : ${new Date().toISOString()}`);
  logger.info('───────────────────────────────────────────────');
}
