/**
 * Extracts a clean movie title and year from a video filename.
 * @param {string} filename - The original filename.
 * @returns {{title: string, year: string|null}} - The cleaned title and year.
 */
export function parseFilename(filename) {
  // Remove extension
  let cleanedName = filename.substring(0, filename.lastIndexOf('.')) || filename;

  // Replace dots, underscores, and other separators with spaces
  cleanedName = cleanedName.replace(/[._\-\[\]()]/g, ' ');

  // Attempt to extract year (a 4-digit number between 1900 and 2099)
  const yearMatch = cleanedName.match(/(19[0-9]{2}|20[0-9]{2})/);
  const year = yearMatch ? yearMatch[0] : null;

  // Remove the year and everything after it
  if (year) {
    cleanedName = cleanedName.substring(0, cleanedName.indexOf(year)).trim();
  }

  // Remove common release tags
  const tags = [
    '1080p', '720p', '480p', '4k', 'uhd', 'bluray', 'web-dl', 'webrip', 'hdrip', 'brrip', 
    'x264', 'h264', 'x265', 'hevc', 'aac', 'dts', 'ac3', '5 1', '7 1', 'dual', 'audio',
    'rarbg', 'mkv cage', 'bone', 'neoir', 'rmteam', 'proper'
  ];
  const tagsRegex = new RegExp(`\\b(${tags.join('|')})\\b`, 'gi');
  cleanedName = cleanedName.replace(tagsRegex, '').trim();

  // Clean up multiple spaces
  cleanedName = cleanedName.replace(/\s+/g, ' ').trim();

  return { title: cleanedName, year };
}
