require('dotenv').config();
const express = require('express');
const pool = require('./config/db');
const app = express();
const port = process.env.PORT || 5001;
const propertiesRouter = require('./routes/properties');
const searchRouter = require('./routes/search');

// Parse JSON request bodies (required for POST /api/search/natural).
app.use(express.json());

app.use((req,res,next)=>
{
  const start = Date.now();
  const timestamp = new Date().toISOString();
  res.on('finish',()=>{
    const duration = Date.now()-start;
    console.log(`${timestamp} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  })

    next();
});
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

app.use('/api/properties',propertiesRouter);
app.use('/api/search',searchRouter);

app.listen(port,()=>
{
  console.log(`server running on port ${port}`);
}

)
