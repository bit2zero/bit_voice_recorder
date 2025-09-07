import { renderHook, act, waitFor } from '@testing-library/react';
import { useRecorder } from '../useRecorder';
import * as db from '../../services/db';
import { errorHandler } from '../../errors/errorHandler';
import * as usePermissionsModule from '../usePermissions'; // usePermissionsをインポート

// Mock dependencies
jest.mock('../../services/db');
jest.mock('../../errors/errorHandler', () => ({
  errorHandler: {
    handleError: jest.fn(),
    createError: jest.fn((code, msg) => new Error(msg)),
  },
}));

// usePermissionsフックをモック
jest.mock('../usePermissions', () => ({
  usePermissions: jest.fn(() => ({
    microphone: 'granted', // 常に'granted'を返すようにモック
    isChecking: false,
    error: undefined,
    requestMicrophonePermission: jest.fn(),
    checkPermissions: jest.fn(),
    testMicrophoneAccess: jest.fn(),
  })),
}));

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
  createAnalyser: () => ({
    fftSize: 256,
    frequencyBinCount: 128,
    getByteFrequencyData: jest.fn(function(array: Uint8Array) {
      for (let i = 0; i < array.length; i++) {
        array[i] = 128; // Fill with some data
      }
    }),
    connect: jest.fn(),
  }),
  close: jest.fn(),
})) as any;

describe('useRecorder Hook', () => {
  const mockSaveRecording = db.saveRecording as jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    Object.assign(mockMediaRecorder, {
        start: jest.fn(),
        stop: jest.fn(),
        pause: jest.fn(),
        resume: jest.fn(),
        ondataavailable: null,
        onstop: null,
    });
    // usePermissionsのモックをリセット
    (usePermissionsModule.usePermissions as jest.Mock).mockClear();
    (usePermissionsModule.usePermissions as jest.Mock).mockReturnValue({
      microphone: 'granted',
      isChecking: false,
      error: undefined,
      requestMicrophonePermission: jest.fn(),
      checkPermissions: jest.fn(),
      testMicrophoneAccess: jest.fn(),
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should start recording successfully', async () => {
    const { result } = renderHook(() => useRecorder());

    await act(async () => {
      await result.current.startRecording();
    });

    expect(result.current.isRecording).toBe(true);
  });

  it('should stop recording, save, and reset state', async () => {
    mockSaveRecording.mockResolvedValue(undefined);
    const { result } = renderHook(() => useRecorder());
    await act(async () => { await result.current.startRecording(); });

    act(() => { jest.advanceTimersByTime(5000); });
    await act(async () => { await result.current.stopRecording(); });

    expect(mockMediaRecorder.stop).toHaveBeenCalled();

    // Manually trigger onstop and set duration
    act(() => {
      result.current.duration = 5;
      if (mockMediaRecorder.onstop) {
        mockMediaRecorder.onstop();
      }
    });

    await waitFor(() => {
        expect(mockSaveRecording).toHaveBeenCalledWith(expect.objectContaining({ duration: 5 }));
    });
    expect(result.current.isRecording).toBe(false);
  });
});