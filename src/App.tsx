import { useState } from 'react';
import { EntryEditor } from '@/components/editor/EntryEditor';
import { Picker } from '@/components/editor/Picker';
import { GuideView } from '@/components/guide/GuideView';
import { Header } from '@/components/layout/Header';
import { DropOverlay, Toast } from '@/components/layout/Overlays';
import { ScriptaPromo } from '@/components/layout/ScriptaPromo';
import { Sidebar } from '@/components/layout/Sidebar';
import { Preview } from '@/components/preview/Preview';
import { ProgressView } from '@/components/progress/ProgressView';
import { useGlobalDrop } from '@/hooks/hooks';
import { importFiles } from '@/state/commands';
import { useStore } from '@/state/store';

type Pane = 'list' | 'edit' | 'preview';

const PANES: Array<[Pane, string]> = [
  ['list', 'Daftar'],
  ['edit', 'Isi'],
  ['preview', 'Pratinjau'],
];

export default function App() {
  const entries = useStore((s) => s.entries);
  const selectedId = useStore((s) => s.selectedId);
  const profile = useStore((s) => s.profile);
  const view = useStore((s) => s.view);
  const [pane, setPane] = useState<Pane>('edit');
  const drop = useGlobalDrop((files) => {
    void importFiles(files);
    setPane('edit');
  });

  const entry = entries.find((e) => e.id === selectedId) ?? null;
  const show = (p: Pane) => (pane === p ? 'flex' : 'hidden lg:flex');

  return (
    <div className="flex h-full flex-col">
      <Header />
      {view === 'progress' || view === 'guide' ? (
        <main className="scroll-thin min-h-0 flex-1 overflow-auto bg-paper">{view === 'progress' ? <ProgressView /> : <GuideView />}</main>
      ) : (
        <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[300px_minmax(420px,540px)_minmax(0,1fr)]">
          <div className={`${show('list')} min-h-0 flex-col`}>
            <Sidebar onOpen={() => setPane('edit')} />
          </div>
          <section className={`${show('edit')} scroll-thin min-h-0 flex-col overflow-auto bg-paper px-5 pt-5`} aria-label="Isi formulir">
            {entry ? <EntryEditor key={entry.id} entry={entry} /> : <Picker hasEntries={entries.length > 0} />}
          </section>
          <section className={`${show('preview')} min-h-0 flex-col border-l border-line`} aria-label="Pratinjau">
            <Preview profile={profile} entry={entry} />
          </section>
        </main>
      )}

      {view === 'form' && (
        <nav className="flex border-t-2 border-ink bg-sheet lg:hidden" aria-label="Panel">
          {PANES.map(([p, label]) => (
            <button key={p} type="button" aria-current={pane === p ? 'page' : undefined} onClick={() => setPane(p)} className={`flex-1 py-2.5 text-[13px] font-semibold ${pane === p ? 'bg-sun text-ink' : 'text-muted'}`}>
              {label}
            </button>
          ))}
        </nav>
      )}

      <DropOverlay active={drop === 'global'} />
      <ScriptaPromo />
      <Toast />
    </div>
  );
}
