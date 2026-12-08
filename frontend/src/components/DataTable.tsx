import { useId, useMemo, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { StateBlock } from '@/components/StateBlock'
import { cn } from '@/lib/utils'

export interface Column<T> {
  /** Stable key; also the default cell value when `render` is omitted. */
  key: string
  header: string
  render?: (row: T) => ReactNode
  className?: string
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  /** Row fields matched by the search box. Omit to hide the search box. */
  searchKeys?: (keyof T & string)[]
  pageSize?: number
  /** Accessible table name, rendered as a visually hidden caption. */
  caption: string
  emptyText?: string
  /** Used for React keys; defaults to the row index. */
  getRowId?: (row: T) => string | number
}

function cellValue<T>(col: Column<T>, row: T): ReactNode {
  if (col.render) return col.render(row)
  const v = (row as Record<string, unknown>)[col.key]
  return v === null || v === undefined ? '' : String(v)
}

export function DataTable<T extends object>({
  columns,
  rows,
  searchKeys,
  pageSize = 10,
  caption,
  emptyText = 'Gösterilecek kayıt yok.',
  getRowId,
}: DataTableProps<T>) {
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    if (!q || !searchKeys?.length) return rows
    return rows.filter((row) =>
      searchKeys.some((k) => String(row[k] ?? '').toLocaleLowerCase('tr').includes(q)),
    )
  }, [rows, query, searchKeys])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount - 1)
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize)
  const from = filtered.length === 0 ? 0 : current * pageSize + 1
  const to = current * pageSize + visible.length

  return (
    <div className="flex flex-col gap-3">
      {searchKeys && searchKeys.length > 0 && (
        <div>
          <label htmlFor={searchId} className="sr-only">
            Ara: {caption}
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            placeholder="Ara…"
            className="min-h-11 w-full rounded-lg border border-border bg-card px-3 text-sm sm:max-w-xs lg:min-h-9"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <StateBlock state="empty" message={query ? 'Aramanızla eşleşen kayıt yok.' : emptyText} />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-max border-collapse text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-muted text-xs text-muted-foreground">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} scope="col" className={cn('px-3 py-2.5 font-medium whitespace-nowrap', col.className)}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row, i) => (
                <tr key={getRowId ? getRowId(row) : current * pageSize + i} className="border-t border-border">
                  {columns.map((col) => (
                    <td key={col.key} className={cn('px-3 py-2.5 align-middle', col.className)}>
                      {cellValue(col, row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > pageSize && (
        <nav aria-label={`${caption} sayfalama`} className="flex items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground" aria-live="polite">
            {from}–{to} / {filtered.length}
          </p>
          <div className="flex gap-2">
            <Button onClick={() => setPage(current - 1)} disabled={current === 0}>
              Önceki
            </Button>
            <Button onClick={() => setPage(current + 1)} disabled={current >= pageCount - 1}>
              Sonraki
            </Button>
          </div>
        </nav>
      )}
    </div>
  )
}
