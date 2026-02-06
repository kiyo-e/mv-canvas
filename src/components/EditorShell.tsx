import { EditorRuntimeProvider } from '../lib/editor-runtime-context';
import { CanvasArea } from './CanvasArea';
import { LeftSidebar } from './LeftSidebar';
import { RightPanel } from './RightPanel';
import { TopBar } from './TopBar';

// Design doc: docs/PRODUCT_CONCEPT.md
// Related modules: EditorRuntimeProvider, TopBar, LeftSidebar, CanvasArea, RightPanel.
export function EditorShell() {
  return (
    <>
      <EditorRuntimeProvider>
        <div className="app">
          <TopBar />
          <LeftSidebar />
          <CanvasArea />
          <RightPanel />
        </div>
      </EditorRuntimeProvider>
      <div id="engine-status" hidden />
    </>
  );
}
