import './tension-balance.css'

type Props = {
  tensionLabel: string
  tension: string
  balanceLabel: string
  balance: string
  /** Shorter band with larger text, for a sentence of a few words. */
  statement?: boolean
}

export function TensionBalance({ tensionLabel, tension, balanceLabel, balance, statement = false }: Props) {
  return (
    <div className={statement ? 'tension-balance tension-balance--statement' : 'tension-balance'}>
      <svg className="tension-balance-wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H50C63 0 63 50 50 50C37 50 37 100 50 100H0Z" />
      </svg>
      <svg className="tension-balance-tall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H100V50C100 58 50 58 50 50C50 42 0 42 0 50Z" />
      </svg>
      <span className="tension-balance-dot tension-balance-dot--light" aria-hidden="true" />
      <span className="tension-balance-dot tension-balance-dot--dark" aria-hidden="true" />
      <section className="tension-balance-half tension-balance-half--tension">
        <h2>{tensionLabel}</h2>
        <p>{tension}</p>
      </section>
      <section className="tension-balance-half tension-balance-half--balance">
        <h2>{balanceLabel}</h2>
        <p>{balance}</p>
      </section>
    </div>
  )
}
