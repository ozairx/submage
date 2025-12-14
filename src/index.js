#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import pLimit from 'p-limit';

import { scanForVideos } from './scanner.js';
import { calculateHash } from './utils/hash.js';
import { subtitleProvider } from './provider.js';
import { downloader } from './downloader.js';
import logger from './utils/logger.js';

const program = new Command();

program
  .name('submage')
  .version('1.0.0', '-v, --version', 'output the current version')
  .description('A CLI to recursively scan a folder for video files and download pt-BR subtitles.')
  .argument('<path>', 'the path to the folder to scan')
  .option('--dry', 'simulates execution without downloading anything')
  .option('-c, --concurrency <number>', 'controls simultaneous downloads', '1')
  .option('-V, --verbose', 'output detailed information for debugging')
  .action(async (dirPath, options) => {
    logger.setup(options);
    logger.info(`Scanning folder: ${dirPath}`);

    try {
      const videos = await scanForVideos(dirPath);
      if (videos.length === 0) {
        logger.success('All video files already have subtitles.');
        return;
      }

      logger.info(`Found ${videos.length} video(s) without subtitles.`);
      
      const concurrency = parseInt(options.concurrency, 10);
      const limit = pLimit(concurrency);

      let successCount = 0;
      let errorCount = 0;

      const tasks = videos.map(videoPath => {
        return limit(async () => {
          const result = await processVideo(videoPath, options);
          if (result.success) {
            successCount++;
          } else {
            errorCount++;
          }
        });
      });

      await Promise.all(tasks);
      logger.info(chalk.bold('\nFinished processing all videos!'));
      logger.success(`Successfully processed: ${successCount} video(s)`);
      logger.error(`Failed to process: ${errorCount} video(s)`);

    } catch (error) {
      logger.error(`An error occurred: ${error.message}`);
    }
  });

async function processVideo(videoPath, options) {
  const filename = path.basename(videoPath);
  logger.info(`\nProcessing: ${chalk.white(filename)}`);
  
  try {
    const hash = await calculateHash(videoPath);
    logger.debug(`  - Hash: ${chalk.gray(hash)}`);

    const subtitleInfo = await subtitleProvider.findSubtitle({ hash, filename });

    if (subtitleInfo) {
      const releaseName = subtitleInfo.attributes.release || 'Unknown release';
      logger.success(`  - Found subtitle: ${releaseName}`);

      if (options.dry) {
        logger.warn(`  - (Dry run) Would download this file.`);
        return { success: true };
      } else {
        const fileId = subtitleInfo.attributes.files[0]?.file_id;
        if (!fileId) {
          logger.error(`  - Subtitle information is missing a file ID.`);
          return { success: false, error: 'Missing file ID' };
        }
        const link = await downloader.getDownloadLink(fileId);
        if (link) {
          const savedPath = await downloader.downloadFile(link, videoPath);
          if (savedPath) {
            logger.success(`  - Successfully downloaded to: ${savedPath}`);
            return { success: true };
          } else {
            logger.error(`  - Download failed.`);
            return { success: false, error: 'Download failed' };
          }
        } else {
          logger.error(`  - Could not retrieve download link.`);
          return { success: false, error: 'Could not retrieve download link' };
        }
      }
    } else {
      logger.warn(`  - No pt-br subtitle found.`);
      return { success: false, error: 'No subtitle found' };
    }
  } catch (err) {
     logger.error(`  - Error processing ${filename}: ${err.message}`);
     return { success: false, error: err.message };
  }
}

program.parse(process.argv);
