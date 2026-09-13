jest.mock('../config/db', () => ({ query: jest.fn() }));
jest.mock('../services/naturalSearch', () => ({
    extractFilters: jest.fn(),
    validateFilters: jest.fn(),
}));

const request = require('supertest');
const express = require('express');
const pool = require('../config/db');
const { extractFilters, validateFilters } = require('../services/naturalSearch');
const searchRouter = require('./search');

function buildApp() {
    const app = express();
    app.use(express.json());
    app.use('/api/search', searchRouter);
    return app;
}

const app = buildApp();

beforeEach(() => {
    pool.query.mockReset();
    extractFilters.mockReset();
    validateFilters.mockReset();
    jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    console.error.mockRestore();
});

describe('POST /api/search/natural', () => {
    test('400 when the query is missing or blank', async () => {
        const res = await request(app).post('/api/search/natural').send({ query: '   ' });
        expect(res.status).toBe(400);
        expect(extractFilters).not.toHaveBeenCalled();
    });

    test('200 with a friendly message when the model output is not JSON', async () => {
        extractFilters.mockRejectedValueOnce(new SyntaxError('bad json'));
        const res = await request(app).post('/api/search/natural').send({ query: 'gibberish' });
        expect(res.status).toBe(200);
        expect(res.body.results).toEqual([]);
        expect(res.body.message).toBeDefined();
    });

    test('503 when the Anthropic API fails', async () => {
        const apiError = Object.assign(new Error('rate limit'), { status: 429 });
        extractFilters.mockRejectedValueOnce(apiError);
        const res = await request(app).post('/api/search/natural').send({ query: 'homes in portland' });
        expect(res.status).toBe(503);
    });

    test('200 with a helpful message when no filters could be extracted', async () => {
        extractFilters.mockResolvedValueOnce({});
        validateFilters.mockReturnValueOnce({});
        const res = await request(app).post('/api/search/natural').send({ query: 'something nice' });
        expect(res.status).toBe(200);
        expect(res.body.results).toEqual([]);
        expect(res.body.interpretedFilters).toEqual({});
    });

    test('200 with results when filters are extracted', async () => {
        extractFilters.mockResolvedValueOnce({ city: 'Portland' });
        validateFilters.mockReturnValueOnce({ city: 'Portland' });
        pool.query
            .mockResolvedValueOnce([[{ total: 1 }]])
            .mockResolvedValueOnce([[{ L_ListingID: '1' }]]);
        const res = await request(app).post('/api/search/natural').send({ query: 'homes in portland' });
        expect(res.status).toBe(200);
        expect(res.body.total).toBe(1);
        expect(res.body.results).toHaveLength(1);
        expect(res.body.interpretedFilters).toEqual({ city: 'Portland' });
    });

    test('500 when the database query throws', async () => {
        extractFilters.mockResolvedValueOnce({ city: 'Portland' });
        validateFilters.mockReturnValueOnce({ city: 'Portland' });
        pool.query.mockRejectedValueOnce(new Error('db down'));
        const res = await request(app).post('/api/search/natural').send({ query: 'homes in portland' });
        expect(res.status).toBe(500);
    });
});
