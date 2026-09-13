jest.mock('../config/db', () => ({ query: jest.fn() }));

const request = require('supertest');
const express = require('express');
const pool = require('../config/db');
const propertiesRouter = require('./properties');

function buildApp() {
    const app = express();
    app.use(express.json());
    app.use('/api/properties', propertiesRouter);
    return app;
}

const app = buildApp();

beforeEach(() => {
    pool.query.mockReset();
});

describe('GET /api/properties', () => {
    test('200 returns total, limit, offset and results', async () => {
        pool.query
            .mockResolvedValueOnce([[{ total: 2 }]])
            .mockResolvedValueOnce([[{ L_ListingID: '1' }, { L_ListingID: '2' }]]);

        const res = await request(app).get('/api/properties');

        expect(res.status).toBe(200);
        expect(res.body.total).toBe(2);
        expect(res.body.limit).toBe(20);
        expect(res.body.offset).toBe(0);
        expect(res.body.results).toHaveLength(2);
    });

    test('passes limit and offset through to the data query', async () => {
        pool.query
            .mockResolvedValueOnce([[{ total: 100 }]])
            .mockResolvedValueOnce([[]]);

        const res = await request(app).get('/api/properties?limit=5&offset=10');

        expect(res.status).toBe(200);
        expect(res.body.limit).toBe(5);
        expect(res.body.offset).toBe(10);
        expect(pool.query.mock.calls[1][1]).toEqual(expect.arrayContaining([5, 10]));
    });

    test.each([
        ['city', 'city=Austin', 'L_City', 'Austin'],
        ['zipcode', 'zipcode=90210', 'L_Zip', '90210'],
        ['minPrice', 'minPrice=100000', 'L_SystemPrice >=', 100000],
        ['maxPrice', 'maxPrice=500000', 'L_SystemPrice <=', 500000],
        ['beds', 'beds=3', 'L_Keyword2', 3],
        ['baths', 'baths=2', 'LM_Dec_3', 2],
    ])('filters by %s', async (_name, qs, sqlFragment, value) => {
        pool.query
            .mockResolvedValueOnce([[{ total: 1 }]])
            .mockResolvedValueOnce([[{ L_ListingID: '1' }]]);

        const res = await request(app).get(`/api/properties?${qs}`);

        expect(res.status).toBe(200);
        const [dataSql, dataParams] = pool.query.mock.calls[1];
        expect(dataSql).toContain(sqlFragment);
        expect(dataParams).toContain(value);
    });

    test('sortBy adds an ORDER BY using the whitelisted column', async () => {
        pool.query
            .mockResolvedValueOnce([[{ total: 1 }]])
            .mockResolvedValueOnce([[]]);

        const res = await request(app).get('/api/properties?sortBy=price&sortOrder=desc');

        expect(res.status).toBe(200);
        expect(pool.query.mock.calls[1][0]).toContain('ORDER BY L_SystemPrice DESC');
    });

    test('400 when sortBy is not in the whitelist', async () => {
        const res = await request(app).get('/api/properties?sortBy=hacker');

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/sortBy/i);
        expect(pool.query).not.toHaveBeenCalled();
    });

    test('400 when limit is not a number', async () => {
        const res = await request(app).get('/api/properties?limit=abc');

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/limit/i);
    });

    test('400 when minPrice is negative', async () => {
        const res = await request(app).get('/api/properties?minPrice=-5');

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/minPrice/i);
    });

    test('400 when minPrice is greater than maxPrice', async () => {
        const res = await request(app).get('/api/properties?minPrice=500&maxPrice=100');

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/price range/i);
    });

    test('500 when the database query throws', async () => {
        pool.query.mockRejectedValueOnce(new Error('db down'));

        const res = await request(app).get('/api/properties');

        expect(res.status).toBe(500);
        expect(res.body.message).toMatch(/Failed to fetch properties/i);
    });
});

describe('GET /api/properties/:id', () => {
    test('200 returns the property row', async () => {
        pool.query.mockResolvedValueOnce([[{ L_ListingID: '123', L_City: 'Austin' }]]);

        const res = await request(app).get('/api/properties/123');

        expect(res.status).toBe(200);
        expect(res.body.L_ListingID).toBe('123');
    });

    test('404 when the property does not exist', async () => {
        pool.query.mockResolvedValueOnce([[]]);

        const res = await request(app).get('/api/properties/999');

        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/not found/i);
    });

    test('400 on a non-numeric id without hitting the database', async () => {
        const res = await request(app).get('/api/properties/abc');

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/Invalid ID/i);
        expect(pool.query).not.toHaveBeenCalled();
    });
});

describe('GET /api/properties/:id/openhouses', () => {
    test('200 returns open house events', async () => {
        pool.query
            .mockResolvedValueOnce([[{ L_ListingID: '123' }]])
            .mockResolvedValueOnce([[{ OpenHouseDate: '2026-01-01' }]]);

        const res = await request(app).get('/api/properties/123/openhouses');

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
    });

    test('200 with an empty array when there are no open houses', async () => {
        pool.query
            .mockResolvedValueOnce([[{ L_ListingID: '123' }]])
            .mockResolvedValueOnce([[]]);

        const res = await request(app).get('/api/properties/123/openhouses');

        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    test('404 when the property is unknown', async () => {
        pool.query.mockResolvedValueOnce([[]]);

        const res = await request(app).get('/api/properties/999/openhouses');

        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/not found/i);
    });

    test('400 on a non-numeric id without hitting the database', async () => {
        const res = await request(app).get('/api/properties/abc/openhouses');

        expect(res.status).toBe(400);
        expect(pool.query).not.toHaveBeenCalled();
    });
});
