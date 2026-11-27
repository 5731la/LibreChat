import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InlinePromptsView from '../InlinePromptsView';

const mockUseHasAccess = jest.fn();
let mockRoles: Record<string, unknown> | undefined;

jest.mock('@librechat/client', () => ({
  Spinner: () => <div data-testid="spinner" />,
}));

jest.mock('~/hooks', () => ({
  useLocalize: () => (key: string) => key,
  useHasAccess: (...args: unknown[]) => mockUseHasAccess(...args),
  useAuthContext: () => ({ user: { id: 'user-1', role: 'USER' }, roles: mockRoles }),
}));

jest.mock('../../forms/PromptForm', () => ({ promptId }: { promptId?: string }) => (
  <div data-testid="prompt-form">{promptId}</div>
));

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/prompts/:promptId" element={<InlinePromptsView />} />
        <Route path="/c/new" element={<div data-testid="new-chat" />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('InlinePromptsView', () => {
  beforeEach(() => {
    mockUseHasAccess.mockReset();
    mockRoles = undefined;
  });

  it('waits for roles on a fresh load instead of redirecting to chat', () => {
    mockUseHasAccess.mockReturnValue(false);

    renderAt('/prompts/group-1');

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.queryByTestId('new-chat')).not.toBeInTheDocument();
  });

  it('shows the prompt once roles load with access', () => {
    mockRoles = { USER: {} };
    mockUseHasAccess.mockReturnValue(true);

    renderAt('/prompts/group-1');

    expect(screen.getByTestId('prompt-form')).toHaveTextContent('group-1');
  });

  it('redirects to chat once roles load without access', () => {
    mockRoles = { USER: {} };
    mockUseHasAccess.mockReturnValue(false);

    renderAt('/prompts/group-1');

    expect(screen.getByTestId('new-chat')).toBeInTheDocument();
  });
});
