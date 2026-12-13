import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import type { TeamMemberDTO } from '@jeevdaya/shared';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { EmptyState, ErrorState } from '../../components/ui/Primitives';
import { TeamGridSkeleton } from '../../components/ui/Skeletons';

function MemberCard({ member, lang, priority = false }: { member: TeamMemberDTO; lang: 'hi' | 'en'; priority?: boolean }) {
  const name = tLoc(member.name, lang);
  const designation = tLoc(member.designation, lang);

  return (
    <article className="group overflow-hidden rounded-md border border-sand bg-white shadow-soft transition-colors hover:border-saffron/70">
      <div className="aspect-[4/5] w-full overflow-hidden bg-cream">
        <SmartImage
          src={member.photo?.url}
          alt={designation ? `${name} — ${designation}` : name}
          width={640}
          priority={priority}
          objectPosition="center top"
          fallbackLabel={name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
      <div className="border-t border-sand/60 p-4">
        {designation && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-saffron-dark">
            {designation}
          </p>
        )}
        <h3 className="mt-1 font-display text-lg font-bold text-earth-deep leading-snug">{name}</h3>
      </div>
    </article>
  );
}

export function TeamPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const query = useQuery({ queryKey: ['team', 'public'], queryFn: api.listPublicTeam });

  const all = query.data ?? [];
  const isVolunteerRole = (m: TeamMemberDTO) =>
    m.designation.hi.includes('गौसेवक') || m.designation.en.toLowerCase().includes('gau sevak');
  const officeBearers = all.filter((m) => !isVolunteerRole(m));
  const volunteers = all.filter(isVolunteerRole);

  return (
    <>
      <PageMeta title={`${t('team.title')} — ${t('brand.name')}`} description={t('team.subtitle')} />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{t('team.eyebrow')}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-earth-deep sm:text-5xl">{t('team.title')}</h1>
          <p className="mt-4 text-lg leading-relaxed text-earth-muted">{t('team.subtitle')}</p>
        </div>
      </section>

      <section className="bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {query.isLoading ? (
            <TeamGridSkeleton />
          ) : query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : all.length === 0 ? (
            <EmptyState title={t('common.noResults')} />
          ) : (
            <>
              {/* Managing Committee & Office Bearers */}
              {officeBearers.length > 0 && (
                <div>
                  <div className="mb-7 flex items-center gap-4">
                    <h2 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">
                      {t('team.officeBearers')}
                    </h2>
                    <span className="h-px flex-1 bg-sand" aria-hidden="true" />
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {officeBearers.map((member, idx) => (
                      <MemberCard key={member._id} member={member} lang={lang} priority={idx < 4} />
                    ))}
                  </div>
                </div>
              )}

              {/* Dedicated Gau Sevaks */}
              {volunteers.length > 0 && (
                <div>
                  <div className="mb-7 flex items-center gap-4">
                    <h2 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">
                      {t('team.volunteers')}
                    </h2>
                    <span className="h-px flex-1 bg-sand" aria-hidden="true" />
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {volunteers.map((member) => (
                      <MemberCard key={member._id} member={member} lang={lang} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Volunteer Invitation */}
          <div className="rounded-md border border-sand bg-white p-7 sm:p-10 shadow-soft">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">
                  {t('team.volunteerBannerTitle')}
                </h2>
                <p className="mt-2 text-base leading-relaxed text-earth-muted">{t('team.volunteerBannerBody')}</p>
              </div>
              <Link
                to="/contact?subject=volunteer"
                className="inline-flex shrink-0 items-center gap-2 rounded bg-earth px-5 py-3 text-sm font-semibold text-ivory hover:bg-earth-deep transition-colors"
              >
                {t('team.volunteerCta')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
