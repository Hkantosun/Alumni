import { buttonVariants } from '@/components/ui/button'
import { StatusBadge } from '@/components/StatusBadge'
import { ROLE_LABELS, displayName } from '@/components/AppShell'
import type { PanelUser, RoleProfile } from '@/lib/types'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-1.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

const dash = (v: string | number | null | undefined) => (v === null || v === undefined || v === '' ? '-' : String(v))

function roleRows(user: PanelUser, p: RoleProfile) {
  const dept = p.department_code ? `${p.department_code} — ${p.department_name ?? ''}` : '-'
  if (user.role === 'alumni') {
    return (
      <>
        <Row label="Bölüm">{dept}</Row>
        <Row label="Mezuniyet">{`${dash(p.graduation_year)} • ${dash(p.degree)}`}</Row>
        <Row label="Pozisyon">{`${dash(p.current_job_title)} @ ${dash(p.current_company)}`}</Row>
        <Row label="Şehir">{dash(p.current_city)}</Row>
        <Row label="Mentörlük">
          <StatusBadge
            status={p.available_for_mentorship ? 'active' : 'inactive'}
            label={p.available_for_mentorship ? 'Mentörlüğe Açık' : 'Kapalı'}
          />
        </Row>
      </>
    )
  }
  if (user.role === 'student') {
    return (
      <>
        <Row label="Bölüm">{dept}</Row>
        <Row label="Öğrenci No">{dash(p.student_number)}</Row>
        <Row label="Eğitim dönemi">{`${dash(p.enrollment_year)} – ${dash(p.expected_graduation_year)} (${dash(p.degree)})`}</Row>
        <Row label="İlgi alanları">{dash(p.interests)}</Row>
      </>
    )
  }
  if (user.role === 'academic_staff') {
    return (
      <>
        <Row label="Bölüm">{dept}</Row>
        <Row label="Unvan">{dash(p.academic_title)}</Row>
        <Row label="Ofis / Oda">{dash(p.office_location)}</Row>
        <Row label="Araştırma">{dash(p.research_areas)}</Row>
      </>
    )
  }
  return null
}

export function ProfileSummary({ user, roleProfile }: { user: PanelUser; roleProfile: RoleProfile | null }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm" aria-labelledby="profile-summary-title">
      <h2 id="profile-summary-title" className="mb-2 text-base font-semibold">
        Hesap ve rol profilim
      </h2>
      <dl className="divide-y divide-border">
        <Row label="Ad Soyad">{displayName(user)}</Row>
        <Row label="E-posta">{user.email}</Row>
        <Row label="Rol">{ROLE_LABELS[user.role] ?? user.role}</Row>
        {roleProfile ? (
          roleRows(user, roleProfile)
        ) : (
          <div className="py-2 text-sm text-muted-foreground">Rol profili tanımlanmamış</div>
        )}
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={`/users/${user.id}/edit`} className={buttonVariants({ variant: 'outline' })}>
          Profili Düzenle
        </a>
        <a href={`/users/${user.id}`} className={buttonVariants({ variant: 'primary' })}>
          Genel Profilim
        </a>
      </div>
    </section>
  )
}
