import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import App from '../../App';
import { usePermissions } from '../../hooks/usePermissions';

// Mock dependencies
jest.mock('../../hooks/usePermissions');

// Mock browser APIs
const mockMediaRecorder = {
  start: jest.fn(),
  stop: jest.fn(),
  pause: jest.fn(),
  resume: jest.fn(),
  ondataavailable: null as ((event: { data: Blob }) => void) | null,
  onstop: null as (() => void) | null,
};

const mockStream = { getTracks: () => [{ stop: jest.fn() }] };
const mockGetUserMedia = jest.fn().mockResolvedValue(mockStream);
navigator.mediaDevices.getUserMedia = mockGetUserMedia;

global.MediaRecorder = jest.fn().mockImplementation(() => mockMediaRecorder) as any;
global.AudioContext = jest.fn().mockImplementation(() => ({
  createMediaStreamSource: () => ({ connect: jest.fn() }),
  createAnalyser: () => ({ fftSize: 256, getByteFrequencyData: jest.fn() }),
  close: jest.fn(),
})) as any;

describe('Full Recording Workflow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (usePermissions as jest.Mock).mockReturnValue({ microphone: 'granted' });
    window.confirm = jest.fn().mockReturnValue(true);
    // Reset the mock recorder state for each test
    Object.assign(mockMediaRecorder, {
        start: jest.fn(),
        stop: jest.fn(),
        pause: jest.fn(),
        resume: jest.fn(),
        ondataavailable: null,
        onstop: null,
    });
  });

  it('should record, save, display, edit, and delete a recording', async () => {
    render(<App />);

    // 1. Initial State: No recordings
    await waitFor(() => {
      expect(screen.getByText('recording_list.no_recordings_yet')).toBeInTheDocument(); // MODIFIED
    });

    // 2. Start Recording
    fireEvent.click(screen.getByTitle('recorder.button_record')); // MODIFIED
    await waitFor(() => expect(mockMediaRecorder.start).toHaveBeenCalled());
    expect(screen.getByText('recorder.status_recording')).toBeInTheDocument(); // MODIFIED

    // 3. Stop Recording
    fireEvent.click(screen.getByTitle('recorder.button_stop')); // MODIFIED
    await waitFor(() => expect(mockMediaRecorder.stop).toHaveBeenCalled());

    // 4. Simulate media recorder finalization and check for new recording in the list
    await act(async () => {
      if (mockMediaRecorder.ondataavailable) {
        mockMediaRecorder.ondataavailable({ data: new Blob(['audio chunk'], { type: 'audio/webm' }) });
      }
      if (mockMediaRecorder.onstop) {
        mockMediaRecorder.onstop();
      }
    });

    // 5. Verify recording appears in the list
    await waitFor(() => {
      expect(screen.getByText(/Recording /)).toBeInTheDocument();
    });

    // 6. Edit the recording name
    fireEvent.click(screen.getByTitle('recording_list.button_edit_name')); // MODIFIED
    const input = screen.getByDisplayValue(/Recording /);
    fireEvent.change(input, { target: { value: 'My First Recording' } });
    fireEvent.click(screen.getByTitle('recording_list.button_save')); // MODIFIED

    await waitFor(() => {
      expect(screen.getByText('My First Recording')).toBeInTheDocument();
    });

    // 7. Delete the recording
    fireEvent.click(screen.getByTitle('recording_list.button_delete')); // MODIFIED
    expect(window.confirm).toHaveBeenCalledWith('recording_list.confirm_delete'); // MODIFIED

    await waitFor(() => {
      expect(screen.getByText('recording_list.no_recordings_yet')).toBeInTheDocument(); // MODIFIED
    });
  });
});