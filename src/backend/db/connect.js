import sql from 'mssql';

const config = {
  user: 'sa',
  password: 'Imspl@123#',
  server: 'PMO-SERVER\\PMOSERVER', // or your server name/IP
  database: 'RMS_Demo',
  options: {
    encrypt: false, // true for Azure
    trustServerCertificate: true, // for self-signed
  },
};

export async function connectToDB() {
  try {
    const pool = await sql.connect(config);
    console.log("✅ Connected to SQL Server");
    return pool;
  } catch (err) {
    console.error("❌ Database connection failed", err);
    throw err;
  }
}
