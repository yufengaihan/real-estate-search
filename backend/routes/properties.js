const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/',async(req,res) =>
{
    try
    {
        
        const {
            city,
            zipcode,
            minPrice,
            maxPrice,
            beds,
            baths
         } = req.query;

         function isNonNegativeNumber(value)
         {
            return value!== undefined && !isNaN(value) && Number(value)>=0;
         }

         if(req.query.limit && !isNonNegativeNumber(req.query.limit))
         {
            return res.status(400).json({
                message: 'Invalid limit. Limit must be a positive number.'
            });
         }

         if(req.query.offset && !isNonNegativeNumber(req.query.offset))
         {
            return res.status(400).json({
                message: 'Invalid offset. offset must be a positive number.'
            });
        }

        if (minPrice && !isNonNegativeNumber(minPrice)) {
            return res.status(400).json({
            message: 'Invalid minPrice. minPrice must be a positive number.'

        });

        }

        if (maxPrice && !isNonNegativeNumber(maxPrice)) {
        return res.status(400).json({
        message: 'Invalid maxPrice. maxPrice must be a positive number.'
        });
        }


        if (beds && !isNonNegativeNumber(beds)) {
        return res.status(400).json({
        message: 'Invalid beds. beds must be a positive number.'
        });
        }

        if (baths && !isNonNegativeNumber(baths)) {
        return res.status(400).json({
        message: 'Invalid baths. baths must be a positive number.'
        }); 
        }

        if(minPrice && maxPrice && Number(minPrice)>Number(maxPrice))
        {
            return res.status(400).json({
                message: 'Invalid price range. minPrice cannot be greater than maxPrice'
            });
        }

        const limit = parseInt(req.query.limit)||20;
        const offset = parseInt(req.query.offset)||0;
        const conditions = [];
        const values = [];

         if(city)
         {
            conditions.push('LOWER(TRIM(L_City)) = LOWER(TRMI(?))');
            values.push(city);
         }
         if (zipcode) 
            {
             conditions.push('L_Zip = ?');
             values.push(zipcode);
            }

         if (minPrice) {
             conditions.push('L_SystemPrice >= ?');
             values.push(Number(minPrice))
         }

         if (maxPrice) {
             conditions.push('L_SystemPrice <= ?');
             values.push(Number(maxPrice));

         }

        if (beds) {
             conditions.push('L_Keyword2 >= ?');
             values.push(Number(beds));
        }

        if (baths) {
             conditions.push('LM_Dec_3 >= ?');
             values.push(Number(baths));
        }

        let whereClause = '';
        if(conditions.length>0)
        {
            whereClause = 'WHERE ' + conditions.join(' AND ');
        }

        const[countTotal] = await pool.query(`SELECT COUNT(*) AS total FROM rets_property ${whereClause}`,values);
        const [data] = await pool.query(`SELECT * FROM rets_property ${whereClause} limit ? offset ?`,[...values, limit, offset]
        );
       

        res.status(200).json({
            total: countTotal[0].total,
            limit,
            offset,
            results:data
        });
    }
    catch(error)
    {
        res.status(500).json({
            message: 'Failed to fetch properties',
            error: error.message||error.code
        });
    }
})

function isValidID(id)
{
    return typeof(id) == 'string'&&id&&id.trim().length<=225&&id.trim().length >0&&/^\d+$/.test(id);
}

router.get('/:id/openhouses',async(req,res)=>
{
    try
    {
        const id = req.params.id;
        if(!isValidID(id))
        {
            return res.status(400).json({
                message: 'Invalid ID'
            });
        }
        const[propertyRow] = await pool.query('SELECT * FROM rets_property WHERE L_ListingID = ?',[id]);
        if(propertyRow.length == 0)
        {
            return res.status(404).json({
                message: 'Property not found'
            });
        }
        const[eventRow] = await pool.query('SELECT * FROM rets_openhouse WHERE L_ListingID = ? ORDER BY OpenHouseDate ASC,OH_StartTime',[id]);
        res.status(200).json(eventRow);
    }
    catch(error)
    {
        res.status(500).json(
            {
                message: 'Failed to fetch open houses',
                error:error.message||error.code
            }
        );
    }
})

router.get('/:id',async(req,res) =>
{
    try
    {
        const id = req.params.id; // const{id} = req.params;
        if(!isValidID(id))
        {
            return res.status(400).json({
                message: 'Invalid ID'
            });
        }
        const [rows] = await pool.query('SELECT * FROM rets_property WHERE L_ListingID = ?',[id]);
        if(rows.length == 0)
        {
            return res.status(404).json({
                message: 'Property not found'
            });
        }
        res.status(200).json(rows[0]);
    }
    catch(error)
    {
        res.status(500).json(
            {
                message: 'Failed to fetch property',
                error: error.message||error.code
            }
        );
    }
})

module.exports = router;