export const Xis = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
export const Seta = () => <svg className="seta" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
export const Flecha = ({ volta }: { volta?: boolean }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={volta ? { transform: "scaleX(-1)" } : undefined}><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
);
export const Virar = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5" /></svg>;
/** A agulha é a haste e a linha é o braço: juntas, formam o T. O mesmo desenho está em app/icon.svg. */
export const Logo = () => (
  <svg className="logo" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
    <path fill="currentColor" fillRule="evenodd" d="M16 0c2.100 0 3 1.700 3 4.200 0 9.300-1.300 19-3 27.800-1.700-8.800-3-18.500-3-27.800C13 1.700 13.900 0 16 0Zm0 2.700c-.7 0-1 .6-1 1.500v8.300c0 .9.300 1.500 1 1.500s1-.6 1-1.500V4.200c0-.9-.3-1.500-1-1.500Z" />
    <path fill="none" stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" d="M1.800 11.500C4.500 5 10 4.300 16 8.300s11.500 3.300 14.200-3.300" />
  </svg>
);
export const Mais = () => <svg className="mais" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
