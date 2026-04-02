const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupEnv() {
  console.log('=== KisanKredit Backend Environment Setup ===\n');
  console.log('Please provide the following information:');
  console.log('(Press Enter to use default values shown in brackets)\n');

  const port = await question('Backend Port [5000]: ') || '5000';
  const jwtSecret = await question('JWT Secret Key [kisankredit-secret-key-2024]: ') || 'kisankredit-secret-key-2024';
  const dbHost = await question('Database Host [localhost]: ') || 'localhost';
  const dbPort = await question('Database Port [5432]: ') || '5432';
  const dbName = await question('Database Name [kisankredit]: ') || 'kisankredit';
  const dbUser = await question('Database User [postgres]: ') || 'postgres';
  const dbPassword = await question('Database Password [postgres]: ') || 'postgres';

  const envContent = `PORT=${port}
JWT_SECRET=${jwtSecret}
DB_HOST=${dbHost}
DB_PORT=${dbPort}
DB_NAME=${dbName}
DB_USER=${dbUser}
DB_PASSWORD=${dbPassword}
`;

  const envPath = path.join(__dirname, '.env');
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('\n✅ .env file created successfully at:', envPath);
    console.log('\nYou can now run: npm run seed');
  } catch (error) {
    console.error('\n❌ Error creating .env file:', error.message);
    console.log('\nPlease create .env file manually with the following content:');
    console.log('\n' + envContent);
  }

  rl.close();
}

setupEnv();

