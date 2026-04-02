const crypto = require('crypto');
const pool = require('../config/database');

// Mock blockchain implementation using hash chaining
class MockBlockchain {
  static async getLastHash() {
    const result = await pool.query(
      'SELECT current_hash FROM ledger ORDER BY id DESC LIMIT 1'
    );
    return result.rows.length > 0 ? result.rows[0].current_hash : '0';
  }

  static generateHash(data, previousHash) {
    const dataString = JSON.stringify(data) + previousHash;
    return crypto.createHash('sha256').update(dataString).digest('hex');
  }

  static async addBlock(data) {
    try {
      const previousHash = await this.getLastHash();
      const currentHash = this.generateHash(data, previousHash);

      const result = await pool.query(
        'INSERT INTO ledger (previous_hash, current_hash, data) VALUES ($1, $2, $3) RETURNING *',
        [previousHash, currentHash, JSON.stringify(data)]
      );

      return {
        hash: currentHash,
        previousHash,
        data,
        timestamp: result.rows[0].timestamp
      };
    } catch (error) {
      console.error('Error adding block to ledger:', error);
      throw error;
    }
  }

  static async verifyChain() {
    const result = await pool.query('SELECT * FROM ledger ORDER BY id ASC');
    const blocks = result.rows;

    for (let i = 1; i < blocks.length; i++) {
      const currentBlock = blocks[i];
      const previousBlock = blocks[i - 1];

      if (currentBlock.previous_hash !== previousBlock.current_hash) {
        return false;
      }

      const calculatedHash = this.generateHash(
        currentBlock.data,
        currentBlock.previous_hash
      );

      if (calculatedHash !== currentBlock.current_hash) {
        return false;
      }
    }

    return true;
  }

  static async getLedger() {
    const result = await pool.query('SELECT * FROM ledger ORDER BY id ASC');
    return result.rows;
  }
}

module.exports = MockBlockchain;

