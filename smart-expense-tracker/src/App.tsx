import { useEffect, useMemo, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import './App.css'

type PageName = 'Overview' | 'Transactions' | 'Budgets' | 'Insights'
type Kind = 'expense' | 'income'
type FilterKind = 'All' | 'Expense' | 'Income'
type IconName = 'overview' | 'transactions' | 'budgets' | 'insights' | 'search' | 'plus' | 'chevron' | 'download' | 'close' | 'menu' | 'bell' | 'arrow' | 'wallet' | 'sparkle'

type Transaction = {
  id: string
  title: string
  category: string
  amount: number
  kind: Kind
  date: string
}

const icons: Record<IconName, ReactNode> = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  transactions: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>,
  budgets: <><path d="M12 3v18M17 7.5c0-1.4-1.7-2.5-4.5-2.5S8 6.1 8 7.5 9.8 10 12.5 10s4.5 1.1 4.5 2.5-1.7 2.5-4.5 2.5S8 16.1 8 17.5 9.8 20 12.5 20s4.5-1.1 4.5-2.5" /></>,
  insights: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  chevron: <path d="m8 10 4 4 4-4" />,
  download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M5 17v3h14v-3" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  arrow: <><path d="M7 17 17 7M8 7h9v9" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M3 9h18M16 14h2" /></>,
  sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></>,
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}

const categoryMeta: Record<string, { symbol: string; color: string }> = {
  Housing: { symbol: '⌂', color: '#7e8ee8' },
  Groceries: { symbol: '✳', color: '#55a982' },
  Dining: { symbol: '◒', color: '#e6a75d' },
  Transport: { symbol: '↗', color: '#6ba8cb' },
  Subscriptions: { symbol: '◉', color: '#a27dd0' },
  Shopping: { symbol: '◇', color: '#df7e83' },
  Health: { symbol: '+', color: '#d8799e' },
  Entertainment: { symbol: '✦', color: '#cf8c59' },
  Income: { symbol: '↙', color: '#55a982' },
  Other: { symbol: '•', color: '#8a9690' },
}

const budgetPlan = [
  { name: 'Housing', limit: 1500 },
  { name: 'Groceries', limit: 500 },
  { name: 'Dining', limit: 300 },
  { name: 'Transport', limit: 180 },
  { name: 'Subscriptions', limit: 120 },
  { name: 'Shopping', limit: 250 },
  { name: 'Health', limit: 150 },
  { name: 'Entertainment', limit: 200 },
]

const monthBudget = budgetPlan.reduce((sum, item) => sum + item.limit, 0)
const appLoadedAt = new Date()
const expenseCategories = budgetPlan.map((item) => item.name).concat('Other')

function localDate(year: number, month: number, day: number) {
  return String(year) + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0')
}

function dateThisMonth(day: number) {
  const now = appLoadedAt
  return localDate(now.getFullYear(), now.getMonth(), day)
}

function getSeedTransactions(): Transaction[] {
  return [
    { id: 'seed-1', title: 'Monthly rent', category: 'Housing', amount: 1280, kind: 'expense', date: dateThisMonth(2) },
    { id: 'seed-2', title: 'Electric + water', category: 'Housing', amount: 94.5, kind: 'expense', date: dateThisMonth(4) },
    { id: 'seed-3', title: 'Green Basket', category: 'Groceries', amount: 64.2, kind: 'expense', date: dateThisMonth(19) },
    { id: 'seed-4', title: 'Market Table', category: 'Groceries', amount: 82.54, kind: 'expense', date: dateThisMonth(20) },
    { id: 'seed-5', title: 'Morrow Coffee', category: 'Dining', amount: 9.75, kind: 'expense', date: dateThisMonth(21) },
    { id: 'seed-6', title: 'Dinner at Sumi', category: 'Dining', amount: 42.8, kind: 'expense', date: dateThisMonth(17) },
    { id: 'seed-7', title: 'Metro card', category: 'Transport', amount: 24.5, kind: 'expense', date: dateThisMonth(18) },
    { id: 'seed-8', title: 'Cloud storage', category: 'Subscriptions', amount: 12.99, kind: 'expense', date: dateThisMonth(7) },
    { id: 'seed-9', title: 'Music plan', category: 'Subscriptions', amount: 9.99, kind: 'expense', date: dateThisMonth(8) },
    { id: 'seed-10', title: 'New sneakers', category: 'Shopping', amount: 128, kind: 'expense', date: dateThisMonth(14) },
    { id: 'seed-11', title: 'Pharmacy', category: 'Health', amount: 18.25, kind: 'expense', date: dateThisMonth(15) },
    { id: 'seed-12', title: 'Live show', category: 'Entertainment', amount: 74, kind: 'expense', date: dateThisMonth(13) },
    { id: 'seed-13', title: 'Monthly pay', category: 'Income', amount: 4800, kind: 'income', date: dateThisMonth(1) },
    { id: 'seed-14', title: 'Freelance project', category: 'Income', amount: 620, kind: 'income', date: dateThisMonth(10) },
  ]
}

function loadTransactions(): Transaction[] {
  try {
    const saved = window.localStorage.getItem('pace-transactions-v1')
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed as Transaction[]
    }
  } catch {
    // Keep the demo usable when browser storage is unavailable.
  }
  return getSeedTransactions()
}

function monthKey(date: string) {
  return date.slice(0, 7)
}

function money(value: number, compact = false) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: compact ? 0 : 2,
    minimumFractionDigits: compact ? 0 : 2,
  }).format(value)
}

function dateLabel(date: string) {
  const parts = date.split('-').map(Number)
  const parsed = new Date(parts[0], parts[1] - 1, parts[2])
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(parsed)
}

function CategoryMark({ category }: { category: string }) {
  const meta = categoryMeta[category] ?? categoryMeta.Other
  return <span className="category-mark" style={{ '--category-color': meta.color } as CSSProperties}>{meta.symbol}</span>
}

function BudgetLine({ name, spent, limit, compact = false }: { name: string; spent: number; limit: number; compact?: boolean }) {
  const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0
  const color = (categoryMeta[name] ?? categoryMeta.Other).color
  return (
    <div className={compact ? 'budget-line compact' : 'budget-line'}>
      <div className="budget-line-copy">
        <span className="budget-name"><CategoryMark category={name} />{name}</span>
        <span className="budget-amount">{money(spent, true)} <span>of {money(limit, true)}</span></span>
      </div>
      <div className="progress-track" aria-label={name + ' budget ' + percent + '% used'} role="img">
        <span style={{ width: percent + '%', backgroundColor: color }} />
      </div>
    </div>
  )
}

function TransactionTable({ items, emptyText }: { items: Transaction[]; emptyText: string }) {
  if (!items.length) return <div className="empty-state"><span className="empty-icon"><Icon name="wallet" size={22} /></span><strong>No transactions here yet</strong><p>{emptyText}</p></div>
  return (
    <div className="table-scroll">
      <table className="transaction-table">
        <thead><tr><th scope="col">Transaction</th><th scope="col">Category</th><th scope="col">Date</th><th scope="col" className="amount-column">Amount</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td><div className="transaction-name"><CategoryMark category={item.kind === 'income' ? 'Income' : item.category} /><span><strong>{item.title}</strong><small>{item.kind === 'income' ? 'Income' : 'Expense'}</small></span></div></td>
              <td><span className="category-label">{item.category}</span></td>
              <td className="date-cell">{dateLabel(item.date)}</td>
              <td className={item.kind === 'income' ? 'amount-cell income' : 'amount-cell'}>{item.kind === 'income' ? '+' : '−'}{money(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TrendChart() {
  const bars = [31, 44, 37, 56, 48, 63, 51, 69, 57, 77, 64, 86]
  const labels = ['1', '3', '5', '7', '9', '11', '13', '15', '17', '19', '21', '23']
  return (
    <div className="trend-chart" role="img" aria-label="Illustrative spending trend for the month">
      <div className="chart-guides"><span /><span /><span /><span /></div>
      <div className="chart-bars">
        {bars.map((height, index) => <div className="chart-column" key={labels[index]}><span className="chart-bar" style={{ height: height + '%' }} /><small>{labels[index]}</small></div>)}
      </div>
      <div className="chart-y-labels"><span>$2.4k</span><span>$1.6k</span><span>$800</span><span>$0</span></div>
    </div>
  )
}

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions)
  const [activePage, setActivePage] = useState<PageName>('Overview')
  const [monthOffset, setMonthOffset] = useState(0)
  const [search, setSearch] = useState('')
  const [kindFilter, setKindFilter] = useState<FilterKind>('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [draftKind, setDraftKind] = useState<Kind>('expense')
  const [toast, setToast] = useState('')
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem('pace-transactions-v1', JSON.stringify(transactions))
    } catch {
      // The in-memory demo still works when storage is unavailable.
    }
  }, [transactions])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setModalOpen(false)
        setNavOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const now = appLoadedAt
  const activeMonthDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)
  const activeMonth = String(activeMonthDate.getFullYear()) + '-' + String(activeMonthDate.getMonth() + 1).padStart(2, '0')
  const activeMonthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(activeMonthDate)

  const monthTransactions = useMemo(() => transactions.filter((item) => monthKey(item.date) === activeMonth), [transactions, activeMonth])
  const sortedTransactions = useMemo(() => [...monthTransactions].sort((a, b) => b.date.localeCompare(a.date)), [monthTransactions])
  const totalSpent = monthTransactions.filter((item) => item.kind === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const totalIncome = monthTransactions.filter((item) => item.kind === 'income').reduce((sum, item) => sum + item.amount, 0)
  const remaining = Math.max(0, monthBudget - totalSpent)
  const spentPercent = Math.min(100, Math.round((totalSpent / monthBudget) * 100))
  const categoryStats = budgetPlan.map((item) => ({
    ...item,
    spent: monthTransactions.filter((transaction) => transaction.kind === 'expense' && transaction.category === item.name).reduce((sum, transaction) => sum + transaction.amount, 0),
  }))
  const searchQuery = search.trim().toLowerCase()
  const filteredTransactions = sortedTransactions.filter((item) => {
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery) || item.category.toLowerCase().includes(searchQuery)
    const matchesKind = kindFilter === 'All' || item.kind === kindFilter.toLowerCase()
    return matchesSearch && matchesKind
  })
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const title = activePage === 'Overview' ? greeting + ', Alex' : activePage
  const subtitle: Record<PageName, string> = {
    Overview: 'A little more clarity for your everyday money.',
    Transactions: 'Every move, in one easy-to-follow list.',
    Budgets: 'Simple guardrails for the things you care about.',
    Insights: 'Small patterns can make a big difference.',
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const titleValue = String(formData.get('title') ?? '').trim()
    const amountValue = Number(formData.get('amount'))
    const dateValue = String(formData.get('date') ?? '')
    const categoryValue = draftKind === 'income' ? 'Income' : String(formData.get('category') ?? 'Other')
    if (!titleValue || !Number.isFinite(amountValue) || amountValue <= 0 || !dateValue) return
    const next: Transaction = {
      id: String(Date.now()),
      title: titleValue,
      category: categoryValue,
      amount: amountValue,
      kind: draftKind,
      date: dateValue,
    }
    setTransactions((previous) => [next, ...previous])
    setModalOpen(false)
    setToast('Transaction saved')
  }

  function exportCSV() {
    const rows = [['Date', 'Description', 'Category', 'Type', 'Amount']].concat(
      sortedTransactions.map((item) => [item.date, item.title, item.category, item.kind, String(item.amount)]),
    )
    const csv = rows.map((row) => row.map((value) => '"' + value.replaceAll('"', '""') + '"').join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'pace-transactions-' + activeMonth + '.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setToast('Your CSV is ready')
  }

  function changePage(page: PageName) {
    setActivePage(page)
    setNavOpen(false)
  }

  return (
    <div className="app-shell">
      <aside className={navOpen ? 'sidebar is-open' : 'sidebar'}>
        <a className="brand" href="#overview" onClick={(event) => { event.preventDefault(); changePage('Overview') }}>
          <span className="brand-mark"><Icon name="wallet" size={20} /></span><span>pace<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-card">
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy"><strong>Alex Dawson</strong><small>Personal space</small></span>
          <Icon name="chevron" size={15} />
        </div>
        <p className="nav-caption">YOUR MONEY</p>
        <nav className="primary-nav" aria-label="Main navigation">
          {([
            ['Overview', 'overview'],
            ['Transactions', 'transactions'],
            ['Budgets', 'budgets'],
            ['Insights', 'insights'],
          ] as [PageName, IconName][]).map(([page, icon]) => (
            <button type="button" className={activePage === page ? 'nav-link active' : 'nav-link'} key={page} onClick={() => changePage(page)} aria-current={activePage === page ? 'page' : undefined}>
              <Icon name={icon} size={18} /><span>{page}</span>{page === 'Transactions' && <span className="nav-count">{monthTransactions.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-tip">
          <span className="tip-icon"><Icon name="sparkle" size={17} /></span>
          <strong>Little steps add up.</strong>
          <p>You're building a clearer picture every time you check in.</p>
        </div>
        <div className="sidebar-foot"><span className="online-dot" />All data stays on this device</div>
      </aside>
      {navOpen && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} />}

      <div className="app-main">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label="Open navigation" onClick={() => setNavOpen(true)}><Icon name="menu" /></button>
          <label className="global-search"><Icon name="search" size={18} /><input aria-label="Search transactions" placeholder="Search transactions" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>/</kbd></label>
          <div className="topbar-actions"><button className="icon-button notification-button" type="button" aria-label="Notifications"><Icon name="bell" size={18} /><span /></button><button className="profile-button" type="button" aria-label="Alex Dawson profile"><span>AD</span></button></div>
        </header>

        <main className="main-content">
          <div className="page-heading">
            <div><p className="eyebrow">PERSONAL FINANCE</p><h1>{title}</h1><p className="page-subtitle">{subtitle[activePage]}</p></div>
            <div className="heading-actions">
              <div className="month-picker" aria-label="Selected month">
                <button type="button" aria-label="Previous month" onClick={() => setMonthOffset((value) => value - 1)}>‹</button>
                <span>{activeMonthLabel}</span>
                <button type="button" aria-label="Next month" onClick={() => setMonthOffset((value) => value + 1)}>›</button>
              </div>
              {activePage === 'Transactions' && <button className="button button-secondary export-button" type="button" onClick={exportCSV}><Icon name="download" size={16} /><span>Export</span></button>}
              <button className="button button-primary" type="button" onClick={() => { setDraftKind('expense'); setModalOpen(true) }}><Icon name="plus" size={17} /><span>Add transaction</span></button>
            </div>
          </div>

          {activePage === 'Overview' && (
            <>
              <section className="overview-layout" aria-label="Monthly summary">
                <article className="balance-card">
                  <div className="balance-card-decoration" />
                  <div className="balance-top"><div><span className="balance-label">MONTHLY SPENDING</span><span className="balance-amount">{money(totalSpent)}</span></div><span className="balance-icon"><Icon name="wallet" size={20} /></span></div>
                  <div className="balance-progress"><div><span>Budget used</span><strong>{spentPercent}%</strong></div><div className="balance-track"><span style={{ width: spentPercent + '%' }} /></div></div>
                  <div className="balance-bottom"><div><span>Monthly plan</span><strong>{money(monthBudget, true)}</strong></div><div><span>Left to spend</span><strong>{money(remaining)}</strong></div></div>
                </article>
                <div className="metric-grid">
                  <article className="metric-card income-card"><div className="metric-heading"><span className="metric-icon income-icon">↙</span><span>INCOME</span><Icon name="arrow" size={16} /></div><strong>{money(totalIncome)}</strong><small>Money in this month</small><div className="metric-sparkline income-sparkline"><i /><i /><i /><i /><i /><i /><i /></div></article>
                  <article className="metric-card count-card"><div className="metric-heading"><span className="metric-icon count-icon">↗</span><span>TRANSACTIONS</span><Icon name="arrow" size={16} /></div><strong>{String(monthTransactions.length).padStart(2, '0')}</strong><small>Tracked with care</small><div className="metric-dots"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
                </div>
              </section>

              <section className="dashboard-grid">
                <article className="panel trend-panel">
                  <div className="panel-heading"><div><p className="eyebrow">AT A GLANCE</p><h2>Spending rhythm</h2></div><span className="panel-pill"><span className="tiny-dot" />This month</span></div>
                  <div className="trend-summary"><strong>{money(totalSpent, true)}</strong><span>spent so far</span><span className="trend-change"><Icon name="arrow" size={14} />steady pace</span></div>
                  <TrendChart />
                  <div className="chart-legend"><span><i className="legend-spend" />Spending</span><span><i className="legend-income" />Income</span><span className="chart-date-label">1 — 23 {activeMonthDate.toLocaleDateString('en-US', { month: 'short' })}</span></div>
                </article>
                <article className="panel budgets-panel">
                  <div className="panel-heading"><div><p className="eyebrow">YOUR PLAN</p><h2>Budget check-in</h2></div><button className="text-link" type="button" onClick={() => changePage('Budgets')}>See all <span>→</span></button></div>
                  <div className="budget-overview-copy"><span>{money(totalSpent, true)} <small>spent</small></span><span>{money(monthBudget, true)} <small>planned</small></span></div>
                  <div className="budget-overview-track"><span style={{ width: spentPercent + '%' }} /></div>
                  <p className="budget-overview-note"><span className="status-dot" />{spentPercent}% of your plan used. You're right on track.</p>
                  <div className="budget-list">
                    {categoryStats.filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent).slice(0, 4).map((item) => <BudgetLine key={item.name} name={item.name} spent={item.spent} limit={item.limit} compact />)}
                  </div>
                </article>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading transaction-heading"><div><p className="eyebrow">THE LATEST</p><h2>Recent transactions</h2></div><button className="text-link" type="button" onClick={() => changePage('Transactions')}>All transactions <span>→</span></button></div>
                <TransactionTable items={filteredTransactions.slice(0, 5)} emptyText="Add a transaction to see it here." />
              </section>
            </>
          )}

          {activePage === 'Transactions' && (
            <section className="panel transactions-panel all-transactions">
              <div className="panel-heading transaction-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>{monthTransactions.length} transactions</h2></div><div className="filter-tabs" role="group" aria-label="Filter transaction type">{(['All', 'Expense', 'Income'] as FilterKind[]).map((filter) => <button type="button" key={filter} className={kindFilter === filter ? 'filter-tab selected' : 'filter-tab'} onClick={() => setKindFilter(filter)} aria-pressed={kindFilter === filter}>{filter}</button>)}</div></div>
              <TransactionTable items={filteredTransactions} emptyText={search ? 'Try a different search or filter.' : 'Add a transaction to start your list.'} />
            </section>
          )}

          {activePage === 'Budgets' && (
            <div className="budgets-page">
              <section className="budget-hero"><div><p className="eyebrow">MONTHLY PLAN</p><h2>A plan that leaves room to live.</h2><p>Give every dollar a little direction, then adjust as life happens.</p></div><div className="budget-total"><span>Total planned</span><strong>{money(monthBudget, true)}</strong><small>{money(totalSpent, true)} used · {money(remaining, true)} left</small></div></section>
              <div className="budget-page-grid">{categoryStats.map((item) => <article className="panel budget-card" key={item.name}><div className="budget-card-top"><span className="large-category-mark" style={{ '--category-color': (categoryMeta[item.name] ?? categoryMeta.Other).color } as CSSProperties}><CategoryMark category={item.name} /></span><span className="budget-card-percent">{item.limit > 0 ? Math.min(100, Math.round(item.spent / item.limit * 100)) : 0}%</span></div><h3>{item.name}</h3><div className="budget-card-numbers"><strong>{money(item.spent)}</strong><span>of {money(item.limit)} planned</span></div><BudgetLine name={item.name} spent={item.spent} limit={item.limit} /></article>)}</div>
            </div>
          )}

          {activePage === 'Insights' && (
            <div className="insights-page">
              <section className="insight-highlight"><span className="highlight-icon"><Icon name="sparkle" size={21} /></span><div><p className="eyebrow">A THOUGHT FOR THIS MONTH</p><h2>{categoryStats.filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent)[0]?.name ?? 'Your money'} is your biggest category.</h2><p>You have spent {money(categoryStats.filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent)[0]?.spent ?? 0)} there so far. Keeping an eye on your biggest category makes the rest feel simpler.</p></div></section>
              <section className="dashboard-grid insights-grid"><article className="panel trend-panel"><div className="panel-heading"><div><p className="eyebrow">MONTHLY FLOW</p><h2>Spending rhythm</h2></div><span className="panel-pill">Illustrative trend</span></div><div className="trend-summary"><strong>{money(totalSpent, true)}</strong><span>expenses recorded</span></div><TrendChart /><div className="chart-legend"><span><i className="legend-spend" />Spending</span><span className="chart-date-label">{activeMonthLabel}</span></div></article><article className="panel insight-stats"><div className="panel-heading"><div><p className="eyebrow">YOUR SNAPSHOT</p><h2>At a glance</h2></div></div><div className="insight-stat-row"><span>Income this month</span><strong>{money(totalIncome)}</strong></div><div className="insight-stat-row"><span>Spent this month</span><strong>{money(totalSpent)}</strong></div><div className="insight-stat-row"><span>Left in your plan</span><strong>{money(remaining)}</strong></div><div className="insight-stat-row"><span>Budget used</span><strong>{spentPercent}%</strong></div><div className="insight-note"><span className="status-dot" />Your saved data stays in this browser.</div></article></section>
            </div>
          )}

          <footer className="page-footer"><span><span className="online-dot" />Demo data is stored in this browser</span><span>Made for calmer money days <span className="footer-heart">♥</span></span></footer>
        </main>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false) }}>
          <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-header"><div><p className="eyebrow">KEEP YOUR PICTURE CLEAR</p><h2 id="modal-title">Add a transaction</h2></div><button className="icon-button close-button" type="button" aria-label="Close dialog" onClick={() => setModalOpen(false)}><Icon name="close" /></button></div>
            <form onSubmit={handleAdd}>
              <div className="kind-toggle" role="group" aria-label="Transaction type"><button type="button" className={draftKind === 'expense' ? 'kind-option selected' : 'kind-option'} aria-pressed={draftKind === 'expense'} onClick={() => setDraftKind('expense')}>Expense</button><button type="button" className={draftKind === 'income' ? 'kind-option selected' : 'kind-option'} aria-pressed={draftKind === 'income'} onClick={() => setDraftKind('income')}>Income</button></div>
              <label className="form-field"><span>Description</span><input name="title" type="text" placeholder="e.g. Weekly groceries" maxLength={60} required /></label>
              <div className="form-row"><label className="form-field"><span>Amount</span><div className="amount-input"><span>$</span><input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required /></div></label><label className="form-field"><span>Date</span><input name="date" type="date" defaultValue={localDate(activeMonthDate.getFullYear(), activeMonthDate.getMonth(), 1)} required /></label></div>
              {draftKind === 'expense' && <label className="form-field"><span>Category</span><select name="category" defaultValue="Groceries">{expenseCategories.map((category) => <option value={category} key={category}>{category}</option>)}</select></label>}
              <p className="modal-footnote">This entry is saved only in your current browser.</p>
              <div className="modal-actions"><button className="button button-secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</button><button className="button button-primary" type="submit">Save transaction <span>→</span></button></div>
            </form>
          </section>
        </div>
      )}
      {toast && <div className="toast" role="status"><span className="toast-check">✓</span>{toast}</div>}
    </div>
  )
}

export default App
