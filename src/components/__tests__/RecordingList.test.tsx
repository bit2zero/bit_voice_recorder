import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { RecordingList } from '../RecordingList';
import * as db from '../../services/db';
import { Recording } from '../../types';

// Mock services and components
jest.mock('../../services/db');
jest.mock('../AudioPlayer', () => ({
  AudioPlayer: ({ recording }: { recording: Recording }) => (
    <div data-testid={`audio-player-${recording.id}`}>{recording.name}</div>
  ),
}));

describe('RecordingList Component', () => {
  const mockGetAllRecordings = db.getAllRecordings as jest.Mock;
  const mockDeleteRecording = db.deleteRecording as jest.Mock;
  const mockUpdateRecording = db.updateRecording as jest.Mock;

  const mockRecordings: Recording[] = [
    {
      id: '1',
      name: 'Recording 1',
      blob: new Blob(['a'], { type: 'audio/webm' }),
      duration: 10,
      timestamp: new Date('2023-01-01T10:00:00Z'),
      size: 1024,
    },
    {
      id: '2',
      name: 'Recording 2',
      blob: new Blob(['ab'], { type: 'audio/webm' }),
      duration: 20,
      timestamp: new Date('2023-01-02T11:00:00Z'),
      size: 2048,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn().mockReturnValue(true);
    mockGetAllRecordings.mockResolvedValue([]); // Default to no recordings
  });

  it('renders a list of recordings', async () => {
    mockGetAllRecordings.mockResolvedValue(mockRecordings);
    render(<RecordingList />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Recording 1' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Recording 2' })).toBeInTheDocument();
    });
  });

  it('deletes a recording after confirmation', async () => {
    mockGetAllRecordings.mockResolvedValue([...mockRecordings]);
    mockDeleteRecording.mockResolvedValue(undefined);
    render(<RecordingList />);
    const recordingItem = await screen.findByTestId('recording-item-1');
    const deleteButton = within(recordingItem).getByTitle('recording_list.button_delete'); // MODIFIED

    fireEvent.click(deleteButton);

    expect(window.confirm).toHaveBeenCalledWith('recording_list.confirm_delete'); // MODIFIED
    await waitFor(() => {
      expect(mockDeleteRecording).toHaveBeenCalledWith('1');
    });
    await waitFor(() => {
      expect(screen.queryByTestId('recording-item-1')).not.toBeInTheDocument();
    });
  });

  it('allows editing and saving a recording name', async () => {
    const updatedRecording = { ...mockRecordings[0], name: 'Updated Name' };
    mockGetAllRecordings.mockResolvedValue([...mockRecordings]);
    mockUpdateRecording.mockResolvedValue(updatedRecording);
    render(<RecordingList />);
    const recordingItem = await screen.findByTestId('recording-item-1');
    const editButton = within(recordingItem).getByTitle('recording_list.button_edit_name'); // MODIFIED

    fireEvent.click(editButton);

    const input = within(recordingItem).getByDisplayValue('Recording 1');
    fireEvent.change(input, { target: { value: 'Updated Name' } });
    const saveButton = within(recordingItem).getByTitle('recording_list.button_save'); // MODIFIED
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockUpdateRecording).toHaveBeenCalledWith('1', { name: 'Updated Name' });
    });
    await waitFor(() => {
        expect(within(recordingItem).getByRole('heading', { name: 'Updated Name' })).toBeInTheDocument();
    });
  });
});