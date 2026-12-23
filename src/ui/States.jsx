import Mouth from './Mouth.jsx';
export const Loading = ({ children = 'Loading…' }) => <p className="loading" role="status"><span aria-hidden="true"><s /><s /><s /><s /><s /></span>{children}</p>;
export const Problem = ({ title, children, retry }) => <div className="problem" role="alert"><Mouth still zipped side="against" /><h2>{title}</h2><p>{children}</p>{retry && <button className="btn line" onClick={retry}>Try again</button>}</div>;
export const Empty = ({ title, children }) => <div className="empty"><Mouth still grin={1} side="for" /><h3>{title}</h3><p>{children}</p></div>;
export const ChainGhost = () => <main className="thread" aria-busy="true"><div className="stage-head"><Loading>Opening the conversation…</Loading></div><div className="chain" aria-hidden="true"><div className="ghost" /><div className="ghost right" /></div></main>;
