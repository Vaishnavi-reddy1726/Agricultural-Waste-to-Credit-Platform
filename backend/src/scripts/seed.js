const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const initDatabase = require('../config/initDb');

const seedDatabase = async () => {
  try {
    console.log('Initializing database schema...');
    await initDatabase();
    console.log('Database schema initialized successfully!');

    console.log('Seeding database with demo data...');

    // Clear existing data
    await pool.query('TRUNCATE TABLE transactions, loans, marketplace_items, waste_submissions, tokens, farmers, fpos, users, ledger CASCADE');

    // Create Platform Admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminResult = await pool.query(
      `INSERT INTO users (email, password, role, name, phone) 
       VALUES ('admin@kisankredit.com', $1, 'platform_admin', 'Platform Admin', '9999999999') 
       RETURNING id`,
      [adminPassword]
    );
    const adminId = adminResult.rows[0].id;

    // Create FPOs
    const fpo1Result = await pool.query(
      `INSERT INTO fpos (name, registration_number, location) 
       VALUES ('Green Farmers FPO', 'FPO001', 'Punjab') 
       RETURNING id`
    );
    const fpo1Id = fpo1Result.rows[0].id;

    const fpo2Result = await pool.query(
      `INSERT INTO fpos (name, registration_number, location) 
       VALUES ('Organic Growers Cooperative', 'FPO002', 'Maharashtra') 
       RETURNING id`
    );
    const fpo2Id = fpo2Result.rows[0].id;

    // Create FPO Admins
    const fpoAdmin1Password = await bcrypt.hash('fpo123', 10);
    const fpoAdmin1Result = await pool.query(
      `INSERT INTO users (email, password, role, name, phone) 
       VALUES ('fpo1@kisankredit.com', $1, 'fpo_admin', 'FPO Admin 1', '8888888888') 
       RETURNING id`,
      [fpoAdmin1Password]
    );
    await pool.query('UPDATE fpos SET admin_id = $1 WHERE id = $2', [fpoAdmin1Result.rows[0].id, fpo1Id]);

    const fpoAdmin2Password = await bcrypt.hash('fpo123', 10);
    const fpoAdmin2Result = await pool.query(
      `INSERT INTO users (email, password, role, name, phone) 
       VALUES ('fpo2@kisankredit.com', $1, 'fpo_admin', 'FPO Admin 2', '7777777777') 
       RETURNING id`,
      [fpoAdmin2Password]
    );
    await pool.query('UPDATE fpos SET admin_id = $1 WHERE id = $2', [fpoAdmin2Result.rows[0].id, fpo2Id]);

    // Create Bank Officer
    const bankPassword = await bcrypt.hash('bank123', 10);
    await pool.query(
      `INSERT INTO users (email, password, role, name, phone) 
       VALUES ('bank@kisankredit.com', $1, 'bank_officer', 'Bank Officer', '6666666666')`,
      [bankPassword]
    );

    // Create Farmers
    const farmers = [
      { email: 'farmer1@kisankredit.com', name: 'Rajesh Kumar', phone: '1111111111', fpoId: fpo1Id, aadhaar: '123456789012', landSize: 5.5, address: 'Village 1, Punjab' },
      { email: 'farmer2@kisankredit.com', name: 'Suresh Patel', phone: '2222222222', fpoId: fpo1Id, aadhaar: '234567890123', landSize: 8.0, address: 'Village 2, Punjab' },
      { email: 'farmer3@kisankredit.com', name: 'Amit Singh', phone: '3333333333', fpoId: fpo1Id, aadhaar: '345678901234', landSize: 6.5, address: 'Village 3, Punjab' },
      { email: 'farmer4@kisankredit.com', name: 'Priya Sharma', phone: '4444444444', fpoId: fpo2Id, aadhaar: '456789012345', landSize: 7.0, address: 'Village 4, Maharashtra' },
      { email: 'farmer5@kisankredit.com', name: 'Vikram Desai', phone: '5555555555', fpoId: fpo2Id, aadhaar: '567890123456', landSize: 9.5, address: 'Village 5, Maharashtra' },
    ];

    const farmerIds = [];
    const farmerPassword = await bcrypt.hash('farmer123', 10);

    for (const farmer of farmers) {
      const userResult = await pool.query(
        `INSERT INTO users (email, password, role, name, phone) 
         VALUES ($1, $2, 'farmer', $3, $4) 
         RETURNING id`,
        [farmer.email, farmerPassword, farmer.name, farmer.phone]
      );

      const farmerResult = await pool.query(
        `INSERT INTO farmers (user_id, fpo_id, aadhaar_number, land_size, address) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING id`,
        [userResult.rows[0].id, farmer.fpoId, farmer.aadhaar, farmer.landSize, farmer.address]
      );

      farmerIds.push(farmerResult.rows[0].id);

      // Initialize token balance
      await pool.query('INSERT INTO tokens (farmer_id) VALUES ($1)', [farmerResult.rows[0].id]);
    }

    // Create waste submissions
    const wasteTypes = ['Rice Straw', 'Wheat Straw', 'Sugarcane Bagasse', 'Corn Stalks', 'Cotton Stalks'];
    const dates = [
      '2024-01-15', '2024-01-20', '2024-02-10', '2024-02-25',
      '2024-03-05', '2024-03-18', '2024-04-02', '2024-04-15'
    ];

    for (let i = 0; i < farmerIds.length; i++) {
      const farmerId = farmerIds[i];
      const fpoId = i < 3 ? fpo1Id : fpo2Id;

      // Create 3-5 waste submissions per farmer
      const numSubmissions = 3 + Math.floor(Math.random() * 3);
      for (let j = 0; j < numSubmissions; j++) {
        const wasteType = wasteTypes[Math.floor(Math.random() * wasteTypes.length)];
        const quantity = 0.5 + Math.random() * 4.5; // 0.5 to 5 tonnes
        const tokenValue = quantity * 500; // ₹500 per tonne

        await pool.query(
          `INSERT INTO waste_submissions 
           (farmer_id, fpo_id, waste_type, quantity_tonnes, submission_date, token_value, status, ledger_hash) 
           VALUES ($1, $2, $3, $4, $5, $6, 'approved', $7)`,
          [farmerId, fpoId, wasteType, quantity.toFixed(2), dates[j % dates.length], tokenValue, `hash_${farmerId}_${j}`]
        );

        // Update token balance
        await pool.query(
          `UPDATE tokens 
           SET balance = balance + $1, total_earned = total_earned + $1 
           WHERE farmer_id = $2`,
          [tokenValue, farmerId]
        );

        // Add transaction
        await pool.query(
          `INSERT INTO transactions (farmer_id, type, amount, description) 
           VALUES ($1, 'earned', $2, $3)`,
          [farmerId, tokenValue, `Waste submission: ${wasteType}`]
        );
      }
    }

    // Create marketplace items
    const marketplaceItems = [
      { name: 'Premium Rice Seeds', category: 'Seeds', price: 1500, description: 'High yield rice seeds', stock: 100 },
      { name: 'Wheat Seeds', category: 'Seeds', price: 1200, description: 'Quality wheat seeds', stock: 150 },
      { name: 'NPK Fertilizer', category: 'Fertilizers', price: 800, description: 'Balanced NPK fertilizer', stock: 200 },
      { name: 'Organic Compost', category: 'Fertilizers', price: 600, description: 'Natural organic compost', stock: 180 },
      { name: 'Tractor Attachment', category: 'Tools', price: 5000, description: 'Multi-purpose tractor tool', stock: 20 },
      { name: 'Irrigation System', category: 'Tools', price: 3000, description: 'Drip irrigation kit', stock: 30 },
      { name: 'Pesticide Sprayer', category: 'Tools', price: 2500, description: 'Electric pesticide sprayer', stock: 40 },
    ];

    for (const item of marketplaceItems) {
      await pool.query(
        `INSERT INTO marketplace_items (name, category, price_tokens, description, stock) 
         VALUES ($1, $2, $3, $4, $5)`,
        [item.name, item.category, item.price, item.description, item.stock]
      );
    }

    // Create some loan applications
    await pool.query(
      `INSERT INTO loans (fpo_id, farmer_id, amount, interest_rate, tenure_months, application_date, status) 
       VALUES ($1, $2, 50000, 8.5, 12, '2024-03-01', 'pending')`,
      [fpo1Id, farmerIds[0]]
    );

    await pool.query(
      `INSERT INTO loans (fpo_id, farmer_id, amount, interest_rate, tenure_months, application_date, status, approval_date) 
       VALUES ($1, $2, 75000, 9.0, 18, '2024-02-15', 'approved', '2024-02-20')`,
      [fpo1Id, farmerIds[1]]
    );

    await pool.query(
      `INSERT INTO loans (fpo_id, farmer_id, amount, interest_rate, tenure_months, application_date, status) 
       VALUES ($1, $2, 100000, 8.0, 24, '2024-04-01', 'pending')`,
      [fpo2Id, farmerIds[3]]
    );

    console.log('Database seeded successfully!');
    console.log('\nDemo Credentials:');
    console.log('Platform Admin: admin@kisankredit.com / admin123');
    console.log('FPO Admin 1: fpo1@kisankredit.com / fpo123');
    console.log('FPO Admin 2: fpo2@kisankredit.com / fpo123');
    console.log('Bank Officer: bank@kisankredit.com / bank123');
    console.log('Farmer 1: farmer1@kisankredit.com / farmer123');
    console.log('Farmer 2: farmer2@kisankredit.com / farmer123');
    console.log('Farmer 3: farmer3@kisankredit.com / farmer123');
    console.log('Farmer 4: farmer4@kisankredit.com / farmer123');
    console.log('Farmer 5: farmer5@kisankredit.com / farmer123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();

