import fs from 'fs/promises';
import path from 'path';

const VIDEO_EXTENSIONS = ['.mkv', '.mp4', '.avi', '.mov', '.wmv', '.webm'];

/**
 * Checks if a subtitle file exists for a given video file.
 * @param {string} videoPath - The full path to the video file.
 * @returns {Promise<boolean>} - True if a subtitle file exists, false otherwise.
 */
async function hasSubtitle(videoPath) {
  const parsedPath = path.parse(videoPath);
  const subtitlePath = path.join(parsedPath.dir, `${parsedPath.name}.srt`);
  try {
    await fs.access(subtitlePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Recursively scans a directory for video files that do not have subtitles.
 * @param {string} dirPath - The directory to scan.
 * @returns {Promise<string[]>} - A list of video file paths that need subtitles.
 */
export async function scanForVideos(dirPath) {
  const videosToProcess = [];
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const nestedVideos = await scanForVideos(fullPath);
      videosToProcess.push(...nestedVideos);
    } else if (entry.isFile()) {
      const extension = path.extname(entry.name).toLowerCase();
      if (VIDEO_EXTENSIONS.includes(extension)) {
        if (!(await hasSubtitle(fullPath))) {
          videosToProcess.push(fullPath);
        }
      }
    }
  }

  return videosToProcess;
}
