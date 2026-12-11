import { Download } from 'lucide-react'
import { Spinner } from '../../components/ui/controls'
import { money } from '../../data/format'
import { useAsync } from '../../hooks/useAsync'
import { errorText } from '../../services/api'
import { adminApi } from '../../services/admin'
import { btn, ErrorNote, PageHeader, Panel, td, th } from './shared'

export function Customers() {
  const { data, loading, error, reload } = useAsync(adminApi.customers, [])
  return (
    <>
      <PageHeader title="Customers" sub={`${data?.length ?? 0} registered customers`} />
      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Name</th>
                  <th className={th}>Email</th>
                  <th className={th}>Joined</th>
                  <th className={th}>Orders</th>
                  <th className={`${th} text-right`}>Lifetime value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data?.map((c) => (
                  <tr key={c.id}>
                    <td className={td}>
                      <span className="mr-3 inline-grid h-8 w-8 place-items-center rounded-full bg-graphite text-xs">
                        {c.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </span>
                      {c.name}
                    </td>
                    <td className={`${td} text-mute`}>{c.email}</td>
                    <td className={`${td} text-mute`}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</td>
                    <td className={`${td} tabular-nums`}>{c.orders_count ?? 0}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(Number(c.orders_sum_total ?? 0))}</td>
                  </tr>
                ))}
                {data?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-mute">
                      No customers yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  )
}

export function Subscribers() {
  const { data, loading, error, reload } = useAsync(adminApi.subscribers, [])

  const exportCsv = () => {
    const csv = ['email,subscribed_at', ...(data ?? []).map((s) => `${s.email},${s.created_at}`)].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'aio-subscribers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="Subscribers" sub={`${data?.length ?? 0} people on the newsletter list`}>
        <button onClick={exportCsv} disabled={!data?.length} className={btn.ghost}>
          <Download size={14} /> Export CSV
        </button>
      </PageHeader>
      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <Panel>
          <ul className="divide-y divide-line">
            {data?.map((s) => (
              <li key={s.id} className="flex justify-between px-5 py-3 text-sm">
                <span>{s.email}</span>
                <span className="text-mute">{new Date(s.created_at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  )
}
