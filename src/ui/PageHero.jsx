/** Each page opens as one big speech bubble in its own colour. */
export default function PageHero({ title, lead, children, art, className = '' }) {
  return <header className={`phero ${className}`}><div><h1>{title}</h1>{lead && <p className="lead">{lead}</p>}{children}</div>{art && <div className="art">{art}</div>}</header>;
}
