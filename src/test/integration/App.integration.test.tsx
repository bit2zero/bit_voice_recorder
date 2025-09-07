import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../../App';
import { usePermissions } from '../../hooks/usePermissions';

// Mock hooks and components
jest.mock('../../hooks/usePermissions');
jest.mock('../../components/Recorder', () => ({ Recorder: () => <div data-testid="recorder" /> }));
jest.mock('../../components/RecordingList', () => ({ RecordingList: () => <div data-testid="recording-list" /> }));
jest.mock('../../components/PermissionPrompt', () => ({ PermissionPrompt: () => <div data-testid="permission-prompt" /> }));

const mockUsePermissions = usePermissions as jest.Mock;

describe('App Integration Test', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the main title', () => {
    mockUsePermissions.mockReturnValue({ microphone: 'granted' });
    render(<App />);
    expect(screen.getByText('app_name')).toBeInTheDocument(); // MODIFIED
    expect(screen.getByText('app_tagline')).toBeInTheDocument(); // MODIFIED
  });

  it('shows PermissionPrompt when permission is not granted', () => {
    mockUsePermissions.mockReturnValue({
      microphone: 'prompt',
      isChecking: false,
      error: null,
      requestMicrophonePermission: jest.fn(),
    });
    render(<App />);
    expect(screen.getByTestId('permission-prompt')).toBeInTheDocument();
    expect(screen.queryByTestId('recorder')).not.toBeInTheDocument();
    expect(screen.queryByTestId('recording-list')).not.toBeInTheDocument();
  });

  it('shows Recorder and RecordingList when permission is granted', () => {
    mockUsePermissions.mockReturnValue({
      microphone: 'granted',
      isChecking: false,
      error: null,
      requestMicrophonePermission: jest.fn(),
    });
    render(<App />);
    expect(screen.queryByTestId('permission-prompt')).not.toBeInTheDocument();
    expect(screen.getByTestId('recorder')).toBeInTheDocument();
    expect(screen.getByTestId('recording-list')).toBeInTheDocument();
  });
});