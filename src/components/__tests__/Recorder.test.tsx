import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Recorder } from '../Recorder';
import { useRecorder } from '../../hooks/useRecorder';
import { errorHandler } from '../../errors/errorHandler';

// Mock the useRecorder hook
jest.mock('../../hooks/useRecorder');
const mockUseRecorder = useRecorder as jest.Mock;

// Mock the error handler
jest.mock('../../errors/errorHandler', () => ({
  errorHandler: {
    handleError: jest.fn(),
  },
}));

describe('Recorder Component', () => {
  const mockStartRecording = jest.fn();
  const mockPauseRecording = jest.fn();
  const mockResumeRecording = jest.fn();
  const mockStopRecording = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRecorder.mockReturnValue({
      isRecording: false,
      isPaused: false,
      duration: 0,
      audioLevel: 0,
      startRecording: mockStartRecording,
      pauseRecording: mockPauseRecording,
      resumeRecording: mockResumeRecording,
      stopRecording: mockStopRecording,
    });
  });

  it('renders initial state correctly', () => {
    render(<Recorder />);
    expect(screen.getByText('00:00')).toBeInTheDocument();
    expect(screen.getByText('recorder.status_ready')).toBeInTheDocument(); // MODIFIED
    expect(screen.getByTitle('recorder.button_record')).toBeInTheDocument(); // MODIFIED
  });

  it('calls startRecording when record button is clicked', () => {
    render(<Recorder />);
    fireEvent.click(screen.getByTitle('recorder.button_record')); // MODIFIED
    expect(mockStartRecording).toHaveBeenCalled();
  });

  it('shows recording state when isRecording is true', () => {
    mockUseRecorder.mockReturnValueOnce({
      ...mockUseRecorder(),
      isRecording: true,
      duration: 5,
      audioLevel: 50,
    });
    render(<Recorder />);
    expect(screen.getByText('recorder.status_recording')).toBeInTheDocument(); // MODIFIED
    expect(screen.getByText('00:05')).toBeInTheDocument();
    expect(screen.getByTitle('recorder.button_pause')).toBeInTheDocument(); // MODIFIED
    expect(screen.getByTitle('recorder.button_stop')).toBeInTheDocument(); // MODIFIED
    // Check for audio level indicator
    const indicator = screen.getByRole('progressbar');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveAttribute('aria-valuenow', '50');
  });

  it('shows paused state when isPaused is true', () => {
    mockUseRecorder.mockReturnValueOnce({
      ...mockUseRecorder(),
      isRecording: true,
      isPaused: true,
      duration: 10,
    });
    render(<Recorder />);
    expect(screen.getByText('recorder.status_paused')).toBeInTheDocument(); // MODIFIED
    expect(screen.getByText('00:10')).toBeInTheDocument();
    expect(screen.getByTitle('recorder.button_resume')).toBeInTheDocument(); // MODIFIED
  });

  it('calls pauseRecording and resumeRecording', () => {
    mockUseRecorder.mockReturnValueOnce({ ...mockUseRecorder(), isRecording: true });
    const { rerender } = render(<Recorder />);
    fireEvent.click(screen.getByTitle('recorder.button_pause')); // MODIFIED
    expect(mockPauseRecording).toHaveBeenCalled();

    // Rerender with paused state
    mockUseRecorder.mockReturnValueOnce({ ...mockUseRecorder(), isRecording: true, isPaused: true });
    rerender(<Recorder />);
    fireEvent.click(screen.getByTitle('recorder.button_resume')); // MODIFIED
    expect(mockResumeRecording).toHaveBeenCalled();
  });

  it('calls stopRecording', () => {
    mockUseRecorder.mockReturnValueOnce({ ...mockUseRecorder(), isRecording: true });
    render(<Recorder />);
    fireEvent.click(screen.getByTitle('recorder.button_stop')); // MODIFIED
    expect(mockStopRecording).toHaveBeenCalled();
  });

  it('handles errors when calling recorder functions', async () => {
    const startError = new Error('Start failed');
    mockStartRecording.mockRejectedValueOnce(startError);

    render(<Recorder />);
    fireEvent.click(screen.getByTitle('recorder.button_record')); // MODIFIED

    await waitFor(() => {
      expect(errorHandler.handleError).toHaveBeenCalledWith(startError, {
        component: 'Recorder',
        action: 'start',
      });
    });
  });
});