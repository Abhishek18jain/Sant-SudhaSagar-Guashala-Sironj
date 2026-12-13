import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { AppRoutes } from '../App';
import { setAppLanguage } from '../i18n';

function renderAt(path: string) {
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

beforeEach(() => {
  setAppLanguage('hi');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const ok = (data: unknown) =>
        new Response(JSON.stringify({ success: true, data }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });

      if (url.includes('/api/auth/me')) {
        return new Response(JSON.stringify({ success: false, error: { code: 'UNAUTHORIZED', message: 'No' } }), {
          status: 401,
        });
      }
      if (url.includes('/api/settings/bootstrap')) {
        return ok({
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
      if (url.includes('/api/content/donation')) {
        return ok({
          key: 'donation',
          data: {
            intro: {
              title: { hi: 'हमारे कार्य में सहभागी बनें', en: 'Support Sant Sudhasagar Gaushala' },
              body: { hi: 'सहयोग विवरण', en: 'Donation instructions' },
            },
            bank: {
              bankName: { hi: 'स्टेट बैंक ऑफ इंडिया', en: 'State Bank of India (SBI)' },
              accountName: {
                hi: 'श्री दिगंबर जैन अतिशय क्षेत्र नसियां, सिरोंज',
                en: 'Shri Digambar Jain Atishay Kshetra Nasiyan, Sironj',
              },
              accountNumber: '37901148805',
              ifsc: 'SBIN0030077',
              branch: { hi: 'सिरोंज', en: 'Sironj' },
            },
            instructions: [],
            contacts: [{ name: { hi: 'आयुष जैन', en: 'Ayush Jain' }, phone: '+91-8827311747' }],
            whatsapp: { qr: null, link: 'https://wa.me/918827311747', label: { hi: 'WhatsApp', en: 'WhatsApp' } },
            upi: { qr: null, id: '' },
          },
        });
      }
      if (url.includes('/api/contact')) {
        return ok({ _id: 'msg1', received: true });
      }
      return ok([]);
    }),
  );
});

describe('Public Website & Bilingual Switching', () => {
  it('renders Donate page in Hindi by default and switches cleanly to English', async () => {
    const user = userEvent.setup();
    renderAt('/donate');

    expect(await screen.findByText('37901148805')).toBeInTheDocument();
    expect(screen.getByText('SBIN0030077')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'हमारे कार्य में सहभागी बनें' })).toBeInTheDocument();

    // Switch to English
    await user.click(screen.getAllByRole('button', { name: 'EN' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Support Sant Sudhasagar Gaushala' })).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('en');
    });
  });

  it('redirects unauthenticated /admin visits to /admin/login', async () => {
    renderAt('/admin');
    expect(await screen.findByRole('heading', { name: /एडमिन लॉगिन|Administrator Sign In/i })).toBeInTheDocument();
  });

  it('renders 404 page for unknown paths', async () => {
    renderAt('/does-not-exist-page');
    expect(await screen.findByText('404')).toBeInTheDocument();
  });

  it('validates and submits the Contact form', async () => {
    const user = userEvent.setup();
    renderAt('/contact?subject=volunteer');

    const submitBtn = await screen.findByRole('button', { name: /संदेश भेजें/i });
    await user.click(submitBtn);
    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);

    await user.type(screen.getByLabelText(/आपका नाम/i), 'संदीप जैन');
    await user.type(screen.getByLabelText(/मोबाइल नंबर/i), '+91 9826000011');
    await user.type(screen.getByLabelText(/आपका संदेश/i), 'मैं गौशाला में स्वयंसेवा से जुड़ना चाहता हूँ।');
    await user.click(submitBtn);

    expect(await screen.findByText('आपका संदेश प्राप्त हो गया है')).toBeInTheDocument();
  });
});
