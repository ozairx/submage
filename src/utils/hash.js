import fs from 'fs/promises';

const CHUNK_SIZE = 65536; // 64KB

/**
 * Calculates the OpenSubtitles hash for a given video file.
 * @param {string} filePath - The full path to the video file.
 * @returns {Promise<string>} - The hex-formatted movie hash.
 */
export async function calculateHash(filePath) {
  let fileHandle;
  try {
    fileHandle = await fs.open(filePath, 'r');
    const stats = await fileHandle.stat();
    const fileSize = BigInt(stats.size);

    let hash = fileSize;

    const buffer = Buffer.alloc(CHUNK_SIZE * 2);
    await fileHandle.read(buffer, 0, CHUNK_SIZE, 0); // Read head
    await fileHandle.read(buffer, CHUNK_SIZE, CHUNK_SIZE, Number(fileSize - BigInt(CHUNK_SIZE))); // Read tail

    for (let i = 0; i < buffer.length; i += 8) {
      const long = buffer.readBigUInt64LE(i);
      hash += long;
    }
    
    // Format to 16-character hexadecimal string, padded with leading zeros
    return hash.toString(16).padStart(16, '0');

  } finally {
    if (fileHandle) {
      await fileHandle.close();
    }
  }
}
