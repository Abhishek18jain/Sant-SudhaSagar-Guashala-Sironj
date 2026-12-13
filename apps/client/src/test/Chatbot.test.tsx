import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { AppRoutes } from '../App';
import { setAppLanguage } from '../i18n';

function renderAppAt(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

const okJson = (data: unknown) =>
  new Response(JSON.stringify({ success: true, data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });

function baseMockHandler(url: string) {
  if (url.includes('/api/auth/me')) {
    return new Response(JSON.stringify({ success: false, error: { code: 'UNAUTHORIZED', message: 'No' } }), {
      status: 401,
    });
  }
  if (url.includes('/api/settings/bootstrap')) {
    return okJson({
      settings: {
        siteName: { hi: 'संत सुधासागर गौशाला, सिरोंज', en: 'Sant Sudhasagar Gaushala, Sironj' },
        tagline: { hi: '', en: '' },
        defaultLanguage: 'hi',
        metaDescription: { hi: '', en: '' },
        ogImage: null,
      },
      contact: {
        address: { hi: 'सिरोंज, विदिशा', en: 'Sironj, Vidisha' },
        phones: [{ label: { hi: 'संपर्क', en: 'Contact' }, number: '+91 8827311747' }],
        email: 'Jinodayjeevdayakendrasironj@gmail.com',
        hours: { hi: '7-7', en: '7-7' },
        mapEmbedUrl: '',
      },
      social: { facebook: '', instagram: '', whatsappGroup: '', youtube: '' },
    });
  }
  if (url.includes('/api/chat/config')) {
    return okJson({
      enabled: true,
      aiConfigured: false,
      assistantName: { hi: 'गौशाला सेवा सहायक', en: 'Gaushala Seva Assistant' },
      quickActions: [
        { id: 'about', label: { hi: 'गौशाला के बारे में', en: 'About Gaushala' }, question: { hi: 'यह गौशाला क्या है?', en: 'What is this Gaushala?' } },
        { id: 'seva', label: { hi: 'गौ सेवा', en: 'Gau Seva' }, question: { hi: 'मैं गौ सेवा में कैसे सहयोग कर सकता हूँ?', en: 'How can I contribute to Gau Seva?' } },
        { id: 'donate', label: { hi: 'दान / सहयोग', en: 'Donation' }, question: { hi: 'गौशाला में दान कैसे करें?', en: 'How can I donate?' } },
        { id: 'location', label: { hi: 'स्थान / पता', en: 'Location' }, question: { hi: 'गौशाला कहाँ स्थित है?', en: 'Where is the Gaushala located?' } },
        { id: 'activities', label: { hi: 'सेवा गतिविधियाँ', en: 'Activities' }, question: { hi: 'गौशाला में कौन-कौन सी सेवा गतिविधियाँ होती हैं?', en: 'What activities does the Gaushala conduct?' } },
        { id: 'contact', label: { hi: 'संपर्क करें', en: 'Contact' }, question: { hi: 'गौशाला से संपर्क कैसे करें?', en: 'How can I contact the Gaushala?' } },
      ],
    });
  }
  if (url.includes('/api/content/privacy')) {
    return okJson({
      key: 'privacy',
      data: { title: { hi: 'गोपनीयता नीति', en: 'Privacy Policy' }, body: { hi: 'नीति विवरण', en: 'Policy details' } },
    });
  }
  return okJson([]);
}

beforeEach(() => {
  setAppLanguage('en');
});

describe('Gaushala Seva Assistant Widget', () => {
  it('opens and closes cleanly (including Escape key) and hides on /admin/login', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => baseMockHandler(String(input))));
    const user = userEvent.setup();

    const { unmount } = renderAppAt('/privacy');
    const launcher = await screen.findByRole('button', { name: /Open Gaushala Seva Assistant/i });
    await user.click(launcher);

    const dialog = screen.getByRole('dialog', { name: /Gaushala Seva Assistant/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText(/Namaste! 🙏 Gaushala mein aapka swagat hai/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'About Gaushala' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Donation' })).toBeInTheDocument();

    // Pressing Escape closes dialog and restores launcher
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Gaushala Seva Assistant/i })).not.toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Open Gaushala Seva Assistant/i })).toBeInTheDocument();
    unmount();

    // Must NOT appear on /admin/login
    renderAppAt('/admin/login');
    expect(await screen.findByRole('heading', { name: /Administrator Sign In/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Open Gaushala Seva Assistant/i })).not.toBeInTheDocument();
  });

  it('supports quick replies, typing indicator, free-text Enter send, and Reset conversation', async () => {
    let resolveChat: ((res: Response) => void) | null = null;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/chat') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as { message: string };
        return await new Promise<Response>((resolve) => {
          resolveChat = resolve;
          // Auto-resolve only for the second call (quick test) if needed
          if (body.message.includes('Sironj')) {
            resolve(
              okJson({
                answer: 'Sant Sudhasagar Gaushala is located in Sironj, Vidisha, MP.',
                language: 'en',
                mode: 'faq',
                sources: [{ title: 'Location & Contact Details', url: '/contact' }],
                suggestions: ['How can I donate?'],
                fallback: false,
                contact: { contactUrl: '/contact', phone: '+91 8827311747' },
              }),
            );
          }
        });
      }
      return baseMockHandler(url);
    });
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    renderAppAt('/privacy');

    await user.click(await screen.findByRole('button', { name: /Open Gaushala Seva Assistant/i }));

    // Click Quick Reply -> typing indicator appears while awaiting API
    await user.click(screen.getByRole('button', { name: 'Donation' }));
    expect(await screen.findByRole('status', { name: /Preparing verified answer/i })).toBeInTheDocument();

    // Send button is disabled while pending (prevents duplicate submissions)
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();

    // Resolve API response
    resolveChat!(
      okJson({
        answer: 'Donations go directly to SBI account 37901148805 (IFSC SBIN0030077).',
        language: 'en',
        mode: 'faq',
        sources: [{ title: 'Official Donation Information', url: '/donate' }],
        suggestions: ['Where is the Gaushala located?'],
        fallback: false,
        contact: null,
      }),
    );

    expect(await screen.findByText(/37901148805/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Official Donation Information/i })).toHaveAttribute('href', '/donate');

    // Free-text message sent with Enter key
    const input = screen.getByLabelText('Type your question');
    await user.type(input, 'Where in Sironj is it?{Enter}');
    expect(await screen.findByText(/located in Sironj, Vidisha/i)).toBeInTheDocument();

    // Reset conversation restores initial quick topics
    await user.click(screen.getByRole('button', { name: 'Reset conversation' }));
    expect(screen.queryByText(/37901148805/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'About Gaushala' })).toBeInTheDocument();
  });

  it('displays error alert on network failure and recovers via Retry button', async () => {
    let attempts = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/api/chat') && init?.method === 'POST') {
          attempts += 1;
          if (attempts === 1) {
            throw new TypeError('Failed to fetch');
          }
          return okJson({
            answer: 'Recovered verified Gaushala answer.',
            language: 'en',
            mode: 'faq',
            sources: [{ title: 'About Sant Sudhasagar Gaushala', url: '/about' }],
            suggestions: [],
            fallback: false,
            contact: null,
          });
        }
        return baseMockHandler(url);
      }),
    );

    const user = userEvent.setup();
    renderAppAt('/privacy');
    await user.click(await screen.findByRole('button', { name: /Open Gaushala Seva Assistant/i }));
    await user.click(screen.getByRole('button', { name: 'About Gaushala' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not reach the assistant/i);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Recovered verified Gaushala answer.')).toBeInTheDocument();
    expect(attempts).toBe(2);
  });
});
