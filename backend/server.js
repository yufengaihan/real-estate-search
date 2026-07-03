require('dotenv').config();
const express = require('express');
const pool = require('./config/db');
const app = express();
const port = process.env.PORT || 5000;

app.get('/api/health', async (req, res) =>
{
  try{
    await pool.query('SELECT 1');
    res.status(200).json
    (
    {
      status:'ok',
      database:'connected'
    }

    );
  }
  catch(error)
  {

    res.status(500).json
    (
      {
        status: 'unhealthy',
        database:'disconnected',
        error: error.message || error.code || String(error)
      }
    );
  }
}
)
app.listen(port,()=>
{
  console.log(`server running on port ${port}`);
}

)