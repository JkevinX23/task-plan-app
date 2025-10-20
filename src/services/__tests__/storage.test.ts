import { storage } from '../storage';

describe('Storage Service', () => {
  beforeEach(async () => {
    // Clear storage before each test
    await storage.clear();
  });

  it('should store and retrieve string values', async () => {
    const key = 'test-key';
    const value = 'test-value';

    await storage.setItem(key, value);
    const retrieved = await storage.getItem(key);

    expect(retrieved).toBe(value);
  });

  it('should store and retrieve object values', async () => {
    const key = 'test-object';
    const value = { name: 'Test', age: 25 };

    await storage.setItem(key, value);
    const retrieved = await storage.getItem(key);

    expect(retrieved).toEqual(value);
  });

  it('should return null for non-existent keys', async () => {
    const retrieved = await storage.getItem('non-existent');
    expect(retrieved).toBeNull();
  });

  it('should remove items', async () => {
    const key = 'test-remove';
    const value = 'test-value';

    await storage.setItem(key, value);
    await storage.removeItem(key);
    const retrieved = await storage.getItem(key);

    expect(retrieved).toBeNull();
  });

  it('should clear all items', async () => {
    await storage.setItem('key1', 'value1');
    await storage.setItem('key2', 'value2');
    await storage.clear();

    expect(await storage.getItem('key1')).toBeNull();
    expect(await storage.getItem('key2')).toBeNull();
  });
});
