import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  emptyLoc,
  HELP_LINKS,
  type AboutContent,
  type ContactContent,
  type ContentKey,
  type ContentMap,
  type DonationContent,
  type HomeContent,
  type MissionContent,
  type PrivacyContent,
  type SevaContent,
  type SocialContent,
} from '@jeevdaya/shared';
import { Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { PageMeta } from '../../components/ui/PageMeta';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Fields';
import { BilingualField } from '../../components/ui/BilingualField';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { ErrorState } from '../../components/ui/Primitives';
import { ContentEditorSkeleton } from '../../components/ui/Skeletons';

const TABS: { key: ContentKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'about', label: 'About' },
  { key: 'mission', label: 'Mission' },
  { key: 'seva', label: 'Seva' },
  { key: 'donation', label: 'Donation & QR' },
  { key: 'contact', label: 'Contact' },
  { key: 'social', label: 'Social Links' },
  { key: 'privacy', label: 'Privacy' },
];

export function AdminContentPage() {
  const query = useQuery({ queryKey: ['admin', 'content'], queryFn: api.getAllContent });

  if (query.isLoading) return <ContentEditorSkeleton />;
  if (query.isError || !query.data) return <ErrorState onRetry={() => void query.refetch()} />;

  return <AdminContentInner key={query.dataUpdatedAt} initial={query.data} />;
}

function AdminContentInner({ initial }: { initial: ContentMap }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<ContentKey>('home');
  const [draft, setDraft] = useState<ContentMap>(() => structuredClone(initial));

  const saveMutation = useMutation({
    mutationFn: async () => api.updateContent(activeTab, draft[activeTab]),
    onSuccess: () => {
      toast.success(t('admin.saved'));
      void qc.invalidateQueries({ queryKey: ['admin', 'content'] });
      void qc.invalidateQueries({ queryKey: ['content', activeTab] });
      void qc.invalidateQueries({ queryKey: ['site', 'bootstrap'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Save failed'),
  });

  const patch = <K extends ContentKey>(key: K, updater: (prev: ContentMap[K]) => ContentMap[K]) => {
    setDraft((prev) => ({ ...prev, [key]: updater(prev[key]) }));
  };

  return (
    <>
      <PageMeta title={`${t('admin.nav.content')} — ${t('admin.title')}`} />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl text-earth-deep">{t('admin.nav.content')}</h1>
          <Button loading={saveMutation.isPending} onClick={() => saveMutation.mutate()}>
            <Save className="h-4 w-4" />
            {saveMutation.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-sand pb-3">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'rounded-md px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer',
                activeTab === tab.key
                  ? 'bg-earth text-ivory'
                  : 'bg-white border border-sand text-earth hover:bg-cream',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-sand bg-white p-6 shadow-soft space-y-6">
          {activeTab === 'home' && <HomeEditor data={draft.home} onChange={(fn) => patch('home', fn)} />}
          {activeTab === 'about' && <AboutEditor data={draft.about} onChange={(fn) => patch('about', fn)} />}
          {activeTab === 'mission' && <MissionEditor data={draft.mission} onChange={(fn) => patch('mission', fn)} />}
          {activeTab === 'seva' && <SevaEditor data={draft.seva} onChange={(fn) => patch('seva', fn)} />}
          {activeTab === 'donation' && <DonationEditor data={draft.donation} onChange={(fn) => patch('donation', fn)} />}
          {activeTab === 'contact' && <ContactEditor data={draft.contact} onChange={(fn) => patch('contact', fn)} />}
          {activeTab === 'social' && <SocialEditor data={draft.social} onChange={(fn) => patch('social', fn)} />}
          {activeTab === 'privacy' && <PrivacyEditor data={draft.privacy} onChange={(fn) => patch('privacy', fn)} />}
        </div>
      </div>
    </>
  );
}

function HomeEditor({ data, onChange }: { data: HomeContent; onChange: (fn: (p: HomeContent) => HomeContent) => void }) {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl text-earth-deep">Hero Section</h2>
      <BilingualField label="Eyebrow" value={data.hero.eyebrow} onChange={(eyebrow) => onChange((p) => ({ ...p, hero: { ...p.hero, eyebrow } }))} />
      <BilingualField label="Hero Heading" value={data.hero.title} onChange={(title) => onChange((p) => ({ ...p, hero: { ...p.hero, title } }))} />
      <BilingualField label="Hero Subtitle" multiline rows={3} value={data.hero.subtitle} onChange={(subtitle) => onChange((p) => ({ ...p, hero: { ...p.hero, subtitle } }))} />
      <ImageUploader
        label="Hero Banner Image"
        folder="content"
        fit="contain"
        aspectClass="aspect-[1280/851]"
        value={data.hero.image}
        onChange={(image) => onChange((p) => ({ ...p, hero: { ...p.hero, image } }))}
      />

      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Introduction Section</h2>
      <BilingualField label="Title" value={data.intro.title} onChange={(title) => onChange((p) => ({ ...p, intro: { ...p.intro, title } }))} />
      <BilingualField label="Body" multiline rows={4} value={data.intro.body} onChange={(body) => onChange((p) => ({ ...p, intro: { ...p.intro, body } }))} />

      <hr className="border-sand" />
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-earth-deep">Statistics Band (Optional — Verify Before Showing)</h2>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-earth cursor-pointer">
          <input
            type="checkbox"
            checked={data.stats.visible}
            onChange={(e) => onChange((p) => ({ ...p, stats: { ...p.stats, visible: e.target.checked } }))}
            className="h-4 w-4 accent-saffron"
          />
          Show on Home Page
        </label>
      </div>
      <div className="space-y-3">
        {data.stats.items.map((st, idx) => (
          <div key={idx} className="grid gap-3 rounded-md border border-sand bg-ivory/40 p-3 sm:grid-cols-12 items-end">
            <div className="sm:col-span-3">
              <Input
                label="Value"
                value={st.value}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    stats: {
                      ...p.stats,
                      items: p.stats.items.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)),
                    },
                  }))
                }
              />
            </div>
            <div className="sm:col-span-8">
              <BilingualField
                label="Label"
                value={st.label}
                onChange={(label) =>
                  onChange((p) => ({
                    ...p,
                    stats: {
                      ...p.stats,
                      items: p.stats.items.map((x, i) => (i === idx ? { ...x, label } : x)),
                    },
                  }))
                }
              />
            </div>
            <div className="sm:col-span-1 flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    stats: { ...p.stats, items: p.stats.items.filter((_, i) => i !== idx) },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-terracotta" />
              </Button>
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange((p) => ({
              ...p,
              stats: { ...p.stats, items: [...p.stats.items, { value: '', label: emptyLoc() }] },
            }))
          }
        >
          <Plus className="h-4 w-4" /> Add Statistic
        </Button>
      </div>

      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Ways to Help Cards</h2>
      <BilingualField label="Section Title" value={data.helpWays.title} onChange={(title) => onChange((p) => ({ ...p, helpWays: { ...p.helpWays, title } }))} />
      <div className="space-y-3">
        {data.helpWays.items.map((item, idx) => (
          <div key={idx} className="space-y-3 rounded-md border border-sand bg-ivory/40 p-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase text-earth-muted">Card #{idx + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    helpWays: { ...p.helpWays, items: p.helpWays.items.filter((_, i) => i !== idx) },
                  }))
                }
              >
                <Trash2 className="h-4 w-4 text-terracotta" />
              </Button>
            </div>
            <BilingualField
              label="Title"
              value={item.title}
              onChange={(title) =>
                onChange((p) => ({
                  ...p,
                  helpWays: {
                    ...p.helpWays,
                    items: p.helpWays.items.map((x, i) => (i === idx ? { ...x, title } : x)),
                  },
                }))
              }
            />
            <BilingualField
              label="Description"
              multiline
              rows={2}
              value={item.body}
              onChange={(body) =>
                onChange((p) => ({
                  ...p,
                  helpWays: {
                    ...p.helpWays,
                    items: p.helpWays.items.map((x, i) => (i === idx ? { ...x, body } : x)),
                  },
                }))
              }
            />
            <Select
              label="Destination Page"
              value={item.link}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  helpWays: {
                    ...p.helpWays,
                    items: p.helpWays.items.map((x, i) =>
                      i === idx ? { ...x, link: e.target.value as HomeContent['helpWays']['items'][number]['link'] } : x,
                    ),
                  },
                }))
              }
            >
              {HELP_LINKS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </Select>
          </div>
        ))}
      </div>

      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Bottom Donation CTA Band</h2>
      <BilingualField label="CTA Title" value={data.ctaBand.title} onChange={(title) => onChange((p) => ({ ...p, ctaBand: { ...p.ctaBand, title } }))} />
      <BilingualField label="CTA Subtitle" multiline rows={2} value={data.ctaBand.body} onChange={(body) => onChange((p) => ({ ...p, ctaBand: { ...p.ctaBand, body } }))} />
    </div>
  );
}

function AboutEditor({ data, onChange }: { data: AboutContent; onChange: (fn: (p: AboutContent) => AboutContent) => void }) {
  return (
    <div className="space-y-6">
      <BilingualField label="Hero Title" value={data.hero.title} onChange={(title) => onChange((p) => ({ ...p, hero: { ...p.hero, title } }))} />
      <BilingualField label="Hero Subtitle" multiline rows={2} value={data.hero.subtitle} onChange={(subtitle) => onChange((p) => ({ ...p, hero: { ...p.hero, subtitle } }))} />
      <ImageUploader label="Hero Photo" folder="content" value={data.hero.image} onChange={(image) => onChange((p) => ({ ...p, hero: { ...p.hero, image } }))} />
      <hr className="border-sand" />
      <BilingualField label="History Heading" value={data.intro.title} onChange={(title) => onChange((p) => ({ ...p, intro: { ...p.intro, title } }))} />
      <BilingualField label="History & Introduction (separate paragraphs with blank lines)" multiline rows={10} value={data.intro.body} onChange={(body) => onChange((p) => ({ ...p, intro: { ...p.intro, body } }))} />
      <hr className="border-sand" />
      <BilingualField label="Story Heading" value={data.story.title} onChange={(title) => onChange((p) => ({ ...p, story: { ...p.story, title } }))} />
      <BilingualField label="Story Body" multiline rows={4} value={data.story.body} onChange={(body) => onChange((p) => ({ ...p, story: { ...p.story, body } }))} />
      <hr className="border-sand" />
      <BilingualField label="Group Photos Caption" value={data.photos.caption} onChange={(caption) => onChange((p) => ({ ...p, photos: { ...p.photos, caption } }))} />
    </div>
  );
}

function MissionEditor({ data, onChange }: { data: MissionContent; onChange: (fn: (p: MissionContent) => MissionContent) => void }) {
  return (
    <div className="space-y-6">
      <BilingualField label="Hero Title" value={data.hero.title} onChange={(title) => onChange((p) => ({ ...p, hero: { ...p.hero, title } }))} />
      <BilingualField label="Hero Subtitle" multiline rows={2} value={data.hero.subtitle} onChange={(subtitle) => onChange((p) => ({ ...p, hero: { ...p.hero, subtitle } }))} />
      <ImageUploader label="Hero Photo" folder="content" value={data.hero.image} onChange={(image) => onChange((p) => ({ ...p, hero: { ...p.hero, image } }))} />
      <hr className="border-sand" />
      <BilingualField label="Purpose Heading" value={data.intro.title} onChange={(title) => onChange((p) => ({ ...p, intro: { ...p.intro, title } }))} />
      <BilingualField label="Purpose Body" multiline rows={4} value={data.intro.body} onChange={(body) => onChange((p) => ({ ...p, intro: { ...p.intro, body } }))} />
      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Mission Pillars</h2>
      {data.points.items.map((pt, idx) => (
        <div key={idx} className="space-y-3 rounded-md border border-sand bg-ivory/40 p-4">
          <div className="flex justify-between">
            <span className="text-xs font-semibold uppercase text-earth-muted">Pillar #{idx + 1}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange((p) => ({ ...p, points: { ...p.points, items: p.points.items.filter((_, i) => i !== idx) } }))}>
              <Trash2 className="h-4 w-4 text-terracotta" />
            </Button>
          </div>
          <BilingualField label="Title" value={pt.title} onChange={(title) => onChange((p) => ({ ...p, points: { ...p.points, items: p.points.items.map((x, i) => (i === idx ? { ...x, title } : x)) } }))} />
          <BilingualField label="Body" multiline rows={2} value={pt.body} onChange={(body) => onChange((p) => ({ ...p, points: { ...p.points, items: p.points.items.map((x, i) => (i === idx ? { ...x, body } : x)) } }))} />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange((p) => ({ ...p, points: { ...p.points, items: [...p.points.items, { title: emptyLoc(), body: emptyLoc() }] } }))}>
        <Plus className="h-4 w-4" /> Add Pillar
      </Button>
      <hr className="border-sand" />
      <BilingualField label="Why Gau Seva Title" value={data.whyGauSeva.title} onChange={(title) => onChange((p) => ({ ...p, whyGauSeva: { ...p.whyGauSeva, title } }))} />
      <BilingualField label="Why Gau Seva Body" multiline rows={3} value={data.whyGauSeva.body} onChange={(body) => onChange((p) => ({ ...p, whyGauSeva: { ...p.whyGauSeva, body } }))} />
      <BilingualField label="Cultural Quote" value={data.whyGauSeva.quote.text} onChange={(text) => onChange((p) => ({ ...p, whyGauSeva: { ...p.whyGauSeva, quote: { ...p.whyGauSeva.quote, text } } }))} />
      <BilingualField label="Quote Meaning" value={data.whyGauSeva.quote.meaning} onChange={(meaning) => onChange((p) => ({ ...p, whyGauSeva: { ...p.whyGauSeva, quote: { ...p.whyGauSeva.quote, meaning } } }))} />
    </div>
  );
}

function SevaEditor({ data, onChange }: { data: SevaContent; onChange: (fn: (p: SevaContent) => SevaContent) => void }) {
  return (
    <div className="space-y-6">
      <BilingualField label="Hero Title" value={data.hero.title} onChange={(title) => onChange((p) => ({ ...p, hero: { ...p.hero, title } }))} />
      <BilingualField label="Hero Subtitle" multiline rows={2} value={data.hero.subtitle} onChange={(subtitle) => onChange((p) => ({ ...p, hero: { ...p.hero, subtitle } }))} />
      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Seva Activities</h2>
      {data.activities.map((act, idx) => (
        <div key={idx} className="space-y-4 rounded-md border border-sand bg-ivory/40 p-4">
          <div className="flex justify-between">
            <span className="text-xs font-semibold uppercase text-earth-muted">Activity #{idx + 1}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange((p) => ({ ...p, activities: p.activities.filter((_, i) => i !== idx) }))}>
              <Trash2 className="h-4 w-4 text-terracotta" />
            </Button>
          </div>
          <BilingualField label="Title" value={act.title} onChange={(title) => onChange((p) => ({ ...p, activities: p.activities.map((x, i) => (i === idx ? { ...x, title } : x)) }))} />
          <BilingualField label="Description" multiline rows={3} value={act.body} onChange={(body) => onChange((p) => ({ ...p, activities: p.activities.map((x, i) => (i === idx ? { ...x, body } : x)) }))} />
          <ImageUploader label="Photograph" folder="content" value={act.image} onChange={(image) => onChange((p) => ({ ...p, activities: p.activities.map((x, i) => (i === idx ? { ...x, image } : x)) }))} />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange((p) => ({ ...p, activities: [...p.activities, { title: emptyLoc(), body: emptyLoc(), image: null }] }))}>
        <Plus className="h-4 w-4" /> Add Seva Activity
      </Button>
    </div>
  );
}

function DonationEditor({ data, onChange }: { data: DonationContent; onChange: (fn: (p: DonationContent) => DonationContent) => void }) {
  return (
    <div className="space-y-6">
      <BilingualField label="Page Title" value={data.intro.title} onChange={(title) => onChange((p) => ({ ...p, intro: { ...p.intro, title } }))} />
      <BilingualField label="Page Introduction" multiline rows={3} value={data.intro.body} onChange={(body) => onChange((p) => ({ ...p, intro: { ...p.intro, body } }))} />
      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Official Bank Details</h2>
      <BilingualField label="Bank Name" value={data.bank.bankName} onChange={(bankName) => onChange((p) => ({ ...p, bank: { ...p.bank, bankName } }))} />
      <BilingualField label="Account Holder Name" value={data.bank.accountName} onChange={(accountName) => onChange((p) => ({ ...p, bank: { ...p.bank, accountName } }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Account Number" value={data.bank.accountNumber} onChange={(e) => onChange((p) => ({ ...p, bank: { ...p.bank, accountNumber: e.target.value } }))} />
        <Input label="IFSC Code" value={data.bank.ifsc} onChange={(e) => onChange((p) => ({ ...p, bank: { ...p.bank, ifsc: e.target.value.toUpperCase() } }))} />
      </div>
      <BilingualField label="Branch" value={data.bank.branch} onChange={(branch) => onChange((p) => ({ ...p, bank: { ...p.bank, branch } }))} />

      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">WhatsApp Contact QR</h2>
      <Input label="WhatsApp Direct Link" value={data.whatsapp.link} onChange={(e) => onChange((p) => ({ ...p, whatsapp: { ...p.whatsapp, link: e.target.value } }))} />
      <BilingualField label="WhatsApp Caption" value={data.whatsapp.label} onChange={(label) => onChange((p) => ({ ...p, whatsapp: { ...p.whatsapp, label } }))} />
      <ImageUploader label="WhatsApp QR Image" folder="content" value={data.whatsapp.qr} aspectClass="aspect-square max-w-[240px]" onChange={(qr) => onChange((p) => ({ ...p, whatsapp: { ...p.whatsapp, qr } }))} />

      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Official UPI Details (Optional — Leave blank if unavailable)</h2>
      <Input label="Official Trust UPI ID" value={data.upi.id} onChange={(e) => onChange((p) => ({ ...p, upi: { ...p.upi, id: e.target.value } }))} placeholder="e.g. gaushala@sbi" />
      <ImageUploader label="Official UPI QR Image" folder="content" value={data.upi.qr} aspectClass="aspect-square max-w-[240px]" onChange={(qr) => onChange((p) => ({ ...p, upi: { ...p.upi, qr } }))} />
    </div>
  );
}

function ContactEditor({ data, onChange }: { data: ContactContent; onChange: (fn: (p: ContactContent) => ContactContent) => void }) {
  return (
    <div className="space-y-6">
      <BilingualField label="Gaushala Address" multiline rows={2} value={data.address} onChange={(address) => onChange((p) => ({ ...p, address }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Official Email" type="email" value={data.email} onChange={(e) => onChange((p) => ({ ...p, email: e.target.value }))} />
        <Input label="Verified Google Maps Embed URL (optional)" value={data.mapEmbedUrl} onChange={(e) => onChange((p) => ({ ...p, mapEmbedUrl: e.target.value }))} hint="Must start with https://www.google.com/maps/embed?" />
      </div>
      <BilingualField label="Visiting Hours" value={data.hours} onChange={(hours) => onChange((p) => ({ ...p, hours }))} />
      <hr className="border-sand" />
      <h2 className="font-display text-xl text-earth-deep">Phone Numbers</h2>
      {data.phones.map((ph, idx) => (
        <div key={idx} className="grid gap-3 rounded-md border border-sand bg-ivory/40 p-3 sm:grid-cols-12 items-end">
          <div className="sm:col-span-6">
            <BilingualField label="Contact Label" value={ph.label} onChange={(label) => onChange((p) => ({ ...p, phones: p.phones.map((x, i) => (i === idx ? { ...x, label } : x)) }))} />
          </div>
          <div className="sm:col-span-5">
            <Input label="Phone Number" value={ph.number} onChange={(e) => onChange((p) => ({ ...p, phones: p.phones.map((x, i) => (i === idx ? { ...x, number: e.target.value } : x)) }))} />
          </div>
          <div className="sm:col-span-1 flex justify-end">
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange((p) => ({ ...p, phones: p.phones.filter((_, i) => i !== idx) }))}>
              <Trash2 className="h-4 w-4 text-terracotta" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange((p) => ({ ...p, phones: [...p.phones, { label: emptyLoc(), number: '+91 ' }] }))}>
        <Plus className="h-4 w-4" /> Add Phone
      </Button>
    </div>
  );
}

function SocialEditor({ data, onChange }: { data: SocialContent; onChange: (fn: (p: SocialContent) => SocialContent) => void }) {
  return (
    <div className="space-y-4">
      <Input label="Facebook URL" value={data.facebook} onChange={(e) => onChange((p) => ({ ...p, facebook: e.target.value }))} />
      <Input label="Instagram URL" value={data.instagram} onChange={(e) => onChange((p) => ({ ...p, instagram: e.target.value }))} />
      <Input label="WhatsApp Community / Group URL" value={data.whatsappGroup} onChange={(e) => onChange((p) => ({ ...p, whatsappGroup: e.target.value }))} />
      <Input label="YouTube URL (optional)" value={data.youtube} onChange={(e) => onChange((p) => ({ ...p, youtube: e.target.value }))} />
    </div>
  );
}

function PrivacyEditor({ data, onChange }: { data: PrivacyContent; onChange: (fn: (p: PrivacyContent) => PrivacyContent) => void }) {
  return (
    <div className="space-y-5">
      <BilingualField label="Privacy Policy Heading" value={data.title} onChange={(title) => onChange((p) => ({ ...p, title }))} />
      <BilingualField label="Privacy Policy Text" multiline rows={12} value={data.body} onChange={(body) => onChange((p) => ({ ...p, body }))} />
    </div>
  );
}
