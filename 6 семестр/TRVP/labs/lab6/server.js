const express = require('express');
const sql = require('mssql');
const config = require('./dbConfig');

const app = express();

app.use(express.json());

let poolPromise = sql.connect(config);


app.get('/celebrities', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .query('SELECT * FROM Celebrities');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch celebrities', details: err.message });
    }
});


app.get('/celebrities/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Id', sql.Int, req.params.id)
            .query('SELECT * FROM Celebrities WHERE Id = @Id');
        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Celebrity not found' });
        }
        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch celebrity', details: err.message });
    }
});


app.post('/celebrities', async (req, res) => {
    const { FullName, Nationality, ReqPhotoPath } = req.body;
    if (!FullName || !Nationality || !ReqPhotoPath) {
        return res.status(400).json({ error: 'FullName, Nationality, and ReqPhotoPath are required' });
    }
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('FullName', sql.NVarChar, FullName)
            .input('Nationality', sql.NVarChar, Nationality)
            .input('ReqPhotoPath', sql.NVarChar, ReqPhotoPath)
            .query(
                `INSERT INTO Celebrities (FullName, Nationality, ReqPhotoPath) OUTPUT INSERTED.* 
                 VALUES (@FullName, @Nationality, @ReqPhotoPath)`
            );
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to insert celebrity', details: err.message });
    }
});


app.put('/celebrities/:id', async (req, res) => {
    const { FullName, Nationality, ReqPhotoPath } = req.body;
    if (!FullName || !Nationality || !ReqPhotoPath) {
        return res.status(400).json({ error: 'FullName, Nationality, and ReqPhotoPath are required' });
    }
    try {
        const pool = await poolPromise;

        const existing = await pool.request()
            .input('Id', sql.Int, req.params.id)
            .query('SELECT * FROM Celebrities WHERE Id = @Id');
        if (existing.recordset.length === 0) {
            return res.status(404).json({ error: 'Celebrity not found' });
        }

        const result = await pool.request()
            .input('Id', sql.Int, req.params.id)
            .input('FullName', sql.NVarChar, FullName)
            .input('Nationality', sql.NVarChar, Nationality)
            .input('ReqPhotoPath', sql.NVarChar, ReqPhotoPath)
            .query(
                `UPDATE Celebrities 
                 SET FullName=@FullName, Nationality=@Nationality, ReqPhotoPath=@ReqPhotoPath
                 OUTPUT INSERTED.*
                 WHERE Id=@Id`
            );
        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update celebrity', details: err.message });
    }
});


app.delete('/celebrities/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        
        const existing = await pool.request()
            .input('Id', sql.Int, req.params.id)
            .query('SELECT * FROM Celebrities WHERE Id = @Id');
        if (existing.recordset.length === 0) {
            return res.status(404).json({ error: 'Celebrity not found' });
        }

        await pool.request()
            .input('Id', sql.Int, req.params.id)
            .query('DELETE FROM Celebrities WHERE Id = @Id');
        res.json({ message: 'Celebrity deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete celebrity', details: err.message });
    }
});


app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
//http://localhost:3000/celebrities get
//post  http://localhost:3000/celebrities
//{"FullName": "Keanu Reeves", "Nationality": "CA","ReqPhotoPath": "/photos/keanu.jpg"}
