import axios from 'axios';
import 'dotenv/config';
import chalk from 'chalk';
import axiosRetry from 'axios-retry';

import packageJson from '../package.json' with { type: 'json' };
import { parseFilename } from './utils/filename-parser.js';
import logger from './utils/logger.js';

const { name, version } = packageJson;
const API_URL = 'https://api.opensubtitles.com/api/v1';

class OpenSubtitlesProvider {
  constructor() {
    this.apiKey = process.env.OPENSUBTITLES_API_KEY;
    if (!this.apiKey) {
      throw new Error('OPENSUBTITLES_API_KEY is not defined in the environment variables.');
    }
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Api-Key': this.apiKey,
        'Content-Type': 'application/json',
        'User-Agent': `${name} v${version}`
      }
    });

    axiosRetry(this.api, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return error.response?.status === 429 || error.response?.status >= 500;
      },
      onRetry: (retryCount, error, requestConfig) => {
        const searchParams = new URLSearchParams(requestConfig.params);
        logger.warn(`  - API rate limit hit. Retrying request for ${searchParams.get('query') || searchParams.get('moviehash')} (attempt ${retryCount})...`);
      }
    });
  }

  selectBestSubtitle(subtitles, originalTitle) {
    if (!subtitles || subtitles.length === 0) return null;

    const titleKeywords = originalTitle.toLowerCase().split(' ').filter(k => k.length > 1);
    const relevantSubtitles = subtitles.filter(s => {
      const releaseName = s.attributes.release.toLowerCase();
      const matchedKeywords = titleKeywords.filter(keyword => releaseName.includes(keyword));
      return matchedKeywords.length / titleKeywords.length >= 0.5;
    });

    if (relevantSubtitles.length === 0) {
      logger.debug(chalk.yellow(`  - Info: Found subtitles, but none seemed relevant to "${originalTitle}".`));
      return null;
    }

    const nonHI = relevantSubtitles.filter(s => !s.attributes.hearing_impaired);
    const hi = relevantSubtitles.filter(s => s.attributes.hearing_impaired);
    const sortByDownloads = (a, b) => b.attributes.download_count - a.attributes.download_count;

    if (nonHI.length > 0) {
      return nonHI.sort(sortByDownloads)[0];
    }
    return hi.sort(sortByDownloads)[0];
  }

  async findSubtitle(videoInfo) {
    try {
      const hashResponse = await this.api.get('/subtitles', { params: { moviehash: videoInfo.hash, languages: 'pt-br' } });

      if (hashResponse.data && hashResponse.data.data.length > 0) {
        logger.debug(`  - ${chalk.green('Success:')} Found matching subtitle by hash.`);
        const { title } = parseFilename(videoInfo.filename);
        return this.selectBestSubtitle(hashResponse.data.data, title);
      }

      logger.debug(`  - ${chalk.yellow('Info:')} No subtitle found by hash. Falling back to search by name.`);
      const { title, year } = parseFilename(videoInfo.filename);
      let query = title;

      if (query.length < 3 && year) {
        query = `${title} ${year}`;
        logger.debug(`  - ${chalk.yellow('Info:')} Title is short. Using year to refine search.`);
      }

      logger.debug(`  - Trying to search by name: "${chalk.white(query)}" (Year: ${year || 'N/A'})`);
      
      if (!query || query.length < 3) {
        logger.warn(`  - Query "${query}" is still too short for searching.`);
        return null;
      }

      const queryResponse = await this.api.get('/subtitles', { params: { query, year, languages: 'pt-br' } });

      if (queryResponse.data && queryResponse.data.data.length > 0) {
        logger.debug(`  - ${chalk.green('Success:')} Found potential subtitles by name query. Checking relevance...`);
        return this.selectBestSubtitle(queryResponse.data.data, title);
      }

      return null;

    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.statusText || error.message;
      logger.error(`  - Error searching for subtitle: ${errorMsg}`);
      return null;
    }
  }
}

export const subtitleProvider = new OpenSubtitlesProvider();