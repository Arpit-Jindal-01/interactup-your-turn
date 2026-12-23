/** Big rows for things we offer. They fill with colour as you move over them. */
export default function Ledger({ rows, side = 'for' }) {
  return <ul className={`ledger ${side}`}>{rows.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul>;
}
