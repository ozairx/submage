import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';
import 'dotenv/config';

import packageJson from '../package.json' with { type: 'json' };
const { name, version } = packageJson;

const API_URL = 'https://api.opensubtitles.com/api/v1';

class Downloader {
  constructor() {
    this.apiKey = process.env.OPENSUBTITLES_API_KEY;
    if (!this.apiKey) {
      throw new Error('OPENSUBTITLES_API_KEY is not defined.');
    }
    this.api = axios.create({
      baseURL: API_URL,
      headers: { 
        'Api-Key': this.apiKey, 
        'Content-Type': 'application/json',
        'User-Agent': `${name} v${version}`
      }
    });
  }

  /**
   * Requests a download link from the API.
   * @param {number} fileId - The file_id of the subtitle.
   * @returns {Promise<string|null>} - The download link or null on failure.
   */
  async getDownloadLink(fileId) {
    try {
      const response = await this.api.post('/download', { file_id: fileId });
      return response.data.link;
    } catch (error) {
      console.error(`Failed to get download link:`, error.response?.data || error.message);
      return null;
    }
  }

  /**
   * Downloads a file from a URL and saves it to a destination.
   * @param {string} url - The URL to download from.
   * @param {string} videoPath - The path of the original video file.
   */
  async downloadFile(url, videoPath) {
    const parsedPath = path.parse(videoPath);
    const destPath = path.join(parsedPath.dir, `${parsedPath.name}.srt`);

    try {
      const response = await axios.get(url, { responseType: 'stream' });
      await fs.writeFile(destPath, response.data);
      return destPath;
    } catch (error) {
      console.error(`Failed to download or save subtitle:`, error.message);
      return null;
    }
  }
}

export const downloader = new Downloader();
