import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JobAlertsPanel } from '@/components/app/JobAlertsPanel';

const mocks = vi.hoisted(() => ({ update: vi.fn(), error: vi.fn(), success: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ session: { user: { id: 'student-test-id' } } }) }));
vi.mock('sonner', () => ({ toast: { error: mocks.error, success: mocks.success } }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => {
  const result = { data: table === 'profiles' ? { job_alert_categories: [], job_alerts_enabled: false, city: 'Mangaluru', availability: [] } : table === 'categories' ? [{ name: 'Catering' }] : [], error: null };
  const chain: Record<string, unknown> = {};
  for (const method of ['select', 'eq', 'order', 'limit']) chain[method] = () => chain;
  chain['single'] = async () => result;
  chain['then'] = (resolve: (value: unknown) => void) => Promise.resolve(result).then(resolve);
  chain['update'] = (input: unknown) => { mocks.update(input); return chain; };
  return chain;
} } }));

function openPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><JobAlertsPanel /></QueryClientProvider>);
}
beforeEach(() => vi.clearAllMocks());
describe('Student job interests', () => {
  it('does not enable matching without an interested job type', async () => {
    openPanel();
    fireEvent.click(await screen.findByLabelText('Save new matching jobs'));
    fireEvent.click(screen.getByRole('button', { name: 'Save job interests' }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('saves selected interests without requesting external messages', async () => {
    openPanel();
    fireEvent.click(await screen.findByLabelText('Catering'));
    fireEvent.click(screen.getByLabelText('Save new matching jobs'));
    fireEvent.click(screen.getByRole('button', { name: 'Save job interests' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith({ job_alert_categories: ['Catering'], job_alerts_enabled: true }));
  });
});
