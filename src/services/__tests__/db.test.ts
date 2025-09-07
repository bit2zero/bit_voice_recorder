import * as db from '../db';
import { Recording } from '../../types';
import { errorHandler } from '../../errors/errorHandler';

describe('Database Service', () => {
  beforeEach(async () => {
    // Clear all recordings before each test
    await db.clearAllRecordings();
    // Reset mocks
    jest.clearAllMocks();
  });

  const newRecording: Omit<Recording, 'id'> = {
    name: 'Test Recording',
    blob: new Blob(['test'], { type: 'audio/webm' }),
    duration: 10,
    timestamp: new Date(),
    size: 4,
  };

  it('should save a recording and return it with an id', async () => {
    const saved = await db.saveRecording(newRecording);
    expect(saved.id).toBeDefined();
    expect(saved.name).toBe('Test Recording');
  });

  it('should get a specific recording by id', async () => {
    const saved = await db.saveRecording(newRecording);
    const fetched = await db.getRecording(saved.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.id).toBe(saved.id);
    expect(fetched?.name).toBe(newRecording.name);
  });

  it('should get all recordings, sorted by timestamp descending', async () => {
    await db.saveRecording({ ...newRecording, name: 'Rec 1', timestamp: new Date('2023-01-01') });
    await db.saveRecording({ ...newRecording, name: 'Rec 2', timestamp: new Date('2023-01-03') });
    await db.saveRecording({ ...newRecording, name: 'Rec 3', timestamp: new Date('2023-01-02') });

    const all = await db.getAllRecordings();
    expect(all).toHaveLength(3);
    expect(all[0].name).toBe('Rec 2');
    expect(all[1].name).toBe('Rec 3');
    expect(all[2].name).toBe('Rec 1');
  });

  it('should delete a recording', async () => {
    const saved = await db.saveRecording(newRecording);
    let all = await db.getAllRecordings();
    expect(all).toHaveLength(1);

    await db.deleteRecording(saved.id);
    all = await db.getAllRecordings();
    expect(all).toHaveLength(0);
  });

  it('should update a recording', async () => {
    const saved = await db.saveRecording(newRecording);
    const updates = { name: 'Updated Name' };
    const updated = await db.updateRecording(saved.id, updates);

    expect(updated).not.toBeNull();
    expect(updated?.name).toBe('Updated Name');

    const fetched = await db.getRecording(saved.id);
    expect(fetched?.name).toBe('Updated Name');
  });

  it('should clear all recordings', async () => {
    await db.saveRecording(newRecording);
    await db.saveRecording(newRecording);
    let all = await db.getAllRecordings();
    expect(all).toHaveLength(2);

    await db.clearAllRecordings();
    all = await db.getAllRecordings();
    expect(all).toHaveLength(0);
  });
});
