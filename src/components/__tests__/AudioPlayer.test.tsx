import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AudioPlayer } from '../AudioPlayer';
import { Recording } from '../../types';
import { errorHandler } from '../../errors/errorHandler';

// Mock the error handler
jest.mock('../../errors/errorHandler', () => ({
  errorHandler: {
    handleError: jest.fn(),
  },
}));

describe('AudioPlayer Component', () => {
  const mockRecording: Recording = {
    id: '1',
    name: 'Test Recording',
    blob: new Blob(['test audio data'], { type: 'audio/webm' }),
    duration: 60,
    timestamp: new Date(),
    size: 12345,
  };

  // Mock the audio element methods we use
  beforeAll(() => {
    // @ts-ignore
    HTMLMediaElement.prototype.play = jest.fn(() => Promise.resolve());
    HTMLMediaElement.prototype.pause = jest.fn();
  });

  beforeEach(() => {
    // Clear mocks before each test
    (HTMLMediaElement.prototype.play as jest.Mock).mockClear();
    (HTMLMediaElement.prototype.pause as jest.Mock).mockClear();
  });

  it('renders audio player with initial state', () => {
    render(<AudioPlayer recording={mockRecording} />);

    expect(screen.getByTitle('Play')).toBeInTheDocument();
    expect(screen.getByLabelText('Seek')).toBeInTheDocument();
    expect(screen.getByLabelText('Volume')).toBeInTheDocument();
    expect(screen.getByText('0:00 / 1:00')).toBeInTheDocument();
  });

  it('toggles play/pause when button is clicked', async () => {
    render(<AudioPlayer recording={mockRecording} />);

    const playButton = screen.getByTitle('Play');
    fireEvent.click(playButton);
    await screen.findByTitle('Pause');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();

    const pauseButton = screen.getByTitle('Pause');
    fireEvent.click(pauseButton);
    await screen.findByTitle('Play');
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  it('seeks to new position when progress bar changes', () => {
    render(<AudioPlayer recording={mockRecording} />);
    const seekBar = screen.getByLabelText('Seek');
    fireEvent.change(seekBar, { target: { value: '30' } });
    // We can't directly test the currentTime property of the mock audio element in this setup,
    // but we can verify the change handler logic if we passed it as a prop.
    // For now, this test just ensures the change event doesn't crash.
    expect(seekBar).toHaveValue('30');
  });

  it('updates volume when volume slider changes', () => {
    render(<AudioPlayer recording={mockRecording} />);
    const volumeSlider = screen.getByLabelText('Volume');
    fireEvent.change(volumeSlider, { target: { value: '0.5' } });
    expect(volumeSlider).toHaveValue('0.5');
  });
});
