import { EditorProvider } from '../editor/state/editor-store';
import { CanvasArea } from './CanvasArea';
import { LeftSidebar } from './LeftSidebar';
import { RightPanel } from './RightPanel';
import { TopBar } from './TopBar';

// Design doc: docs/PRODUCT_CONCEPT.md
// Related modules: EditorProvider, TopBar, LeftSidebar, CanvasArea, RightPanel.
export function EditorShell() {
  return (
    <>
      <EditorProvider>
        <div className="app">
          <TopBar />
          <LeftSidebar />
          <CanvasArea />
          <RightPanel />
        </div>
      </EditorProvider>
      <div id="engine-status" hidden />
    </>
  );
}
