import type {Demo} from './types';

const Checkbox = ({selected, x, y, color}: {selected: boolean; x: number; y: number; color: string}) => (
  <svg width="26" height="26" viewBox="0 0 26 26" style={{position: 'absolute', left: x, top: y}}>
    <rect x="1" y="1" width="24" height="24" rx="4" fill={selected ? color : 'white'} stroke={selected ? color : '#5d6269'} strokeWidth="2" />
    {selected ? <path d="m6 13 5 5 10-11" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
  </svg>
);

// 这是合成示例；实际项目按页面证据替换内容与布局。
export const CustomScene = ({state, demo}: {time: number; state: Record<string, unknown>; demo: Demo}) => {
  const selected = state.selected === true;
  const accent = demo.appearance.accent;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 20, overflow: 'hidden', color: '#202124', fontFamily: demo.appearance.fontFamily}}>
      <div style={{height: 58, borderBottom: '1px solid #d9dde2', display: 'flex', alignItems: 'center', paddingInline: 28, gap: 12}}>
        <div style={{width: 13, height: 13, borderRadius: '50%', background: '#4285f4'}} />
        <div style={{width: 170, height: 8, borderRadius: 8, background: '#d4d8dd'}} />
      </div>
      <div style={{position: 'absolute', left: 68, top: 130, width: 390}}>
        <svg width="45" height="45" viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="36" rx="12" fill="#edf2fc" /><path d="m16 25 6 6 12-15" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{fontSize: 35, lineHeight: 1.25, marginTop: 20}}>Demo wants access<br />to your account</div>
        <div style={{fontSize: 19, lineHeight: 1.6, color: '#777f8a', marginTop: 22}}>Choose the permissions<br />you want to share.</div>
      </div>
      <div style={{position: 'absolute', left: 560, top: 132, fontSize: 26}}>Select what Demo can access</div>
      <Checkbox selected={selected} x={562} y={196} color={accent} />
      <div style={{position: 'absolute', left: 609, top: 196, fontSize: 25}}>Select all</div>
      {[0, 1, 2].map((i) => {
        const y = 255 + i * 125;
        return <div key={i} style={{position: 'absolute', left: 560, top: y, width: 630, height: 125, borderTop: '1px solid #d9dde2'}}>
          <svg style={{position: 'absolute', left: 0, top: 30}} width="28" height="28" viewBox="0 0 28 28">
            {i < 2 ? <><rect x="3" y="6" width="22" height="17" rx="3" fill="#e9effc" /><path d="m4 8 10 8L24 8M4 22V8M24 22V8" fill="none" stroke={i ? '#e45a50' : '#4285f4'} strokeWidth="3" strokeLinejoin="round" /></> : <><circle cx="14" cy="9" r="5" fill="#4285f4" /><path d="M5 26v-3a9 9 0 0 1 18 0v3" fill="#4285f4" /></>}
          </svg>
          {[{w: 340, y: 29}, {w: 260, y: 53}, {w: 195, y: 77}].map((bar, j) => <div key={j} style={{position: 'absolute', left: 54, top: bar.y, width: bar.w - i * 12, height: 10, borderRadius: 6, background: '#d2d6db'}} />)}
          <Checkbox selected={selected} x={594} y={30} color={accent} />
        </div>;
      })}
    </div>
  );
};
