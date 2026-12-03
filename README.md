# Ex 07 Smiley Drawing using HTML5 Canvas
## Date: 03 December 2026
## Reg No: 26015012
## AIM:
To design a browser-based drawing application named Smiley using HTML5 Canvas, CSS and vanilla JavaScript.
## DESIGN STEPS:
### Step 1:
Create an HTML5 web page with a Canvas workspace and a responsive set of drawing and editing tools.

### Step 2:
Set up the workspace, canvas presets, zoom and pan, background options and multiple document tabs.

### Step 3:
Use JavaScript and a structured object model to draw, select, transform and render canvas objects.

### Step 4:
Add freehand brushes, shapes, text, image import, layers, color controls, undo and redo.

### Step 5:
Use CSS to create a polished, responsive monochrome interface with light and dark themes.

### Step 6:
Validate the application and run it in a modern browser. Export artwork as PNG or JPEG, or save an editable project.

## PROGRAM

### `index.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f4f2">
  <title>SketchPad — Creative workspace</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="SketchPad home">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span>Sketch<span class="brand-light">Pad</span></span>
      </a>
      <div class="document-name">
        <input id="documentName" aria-label="Document name" value="Untitled design">
        <span class="saved-state" id="savedState"><span></span> Unsaved</span>
      </div>
      <div class="top-actions">
        <button class="icon-button" id="undoButton" title="Undo (Ctrl+Z)" aria-label="Undo">↶</button>
        <button class="icon-button" id="redoButton" title="Redo (Ctrl+Y)" aria-label="Redo">↷</button>
        <span class="divider"></span>
        <button class="icon-button" id="themeButton" title="Toggle light and dark theme" aria-label="Toggle theme">☾</button>
        <button class="button button-quiet" id="importButton"><span>＋</span> Import</button>
        <button class="button button-dark" id="exportButton"><span>↥</span> Export</button>
      </div>
    </header>

    <div class="workspace-row">
      <aside class="tool-rail" aria-label="Drawing tools">
        <div class="tool-group">
          <button class="tool-button active" data-tool="select" title="Select · V" aria-label="Select">↖</button>
          <button class="tool-button" data-tool="pan" title="Hand / pan · H" aria-label="Pan">✥</button>
        </div>
        <div class="rail-divider"></div>
        <div class="tool-group">
          <button class="tool-button" data-tool="pen" title="Pen · P" aria-label="Pen">✎</button>
          <button class="tool-button" data-tool="pencil" title="Pencil" aria-label="Pencil">⌁</button>
          <button class="tool-button" data-tool="highlighter" title="Highlighter" aria-label="Highlighter">▰</button>
          <button class="tool-button" data-tool="eraser" title="Eraser · E" aria-label="Eraser">▱</button>
        </div>
        <div class="rail-divider"></div>
        <div class="tool-group">
          <button class="tool-button" data-tool="line" title="Line · L" aria-label="Line">／</button>
          <button class="tool-button" data-tool="rectangle" title="Rectangle · R" aria-label="Rectangle">□</button>
          <button class="tool-button" data-tool="circle" title="Ellipse · O" aria-label="Ellipse">◯</button>
          <button class="tool-button" data-tool="triangle" title="Triangle" aria-label="Triangle">△</button>
          <button class="tool-button" data-tool="arrow" title="Arrow" aria-label="Arrow">➜</button>
          <button class="tool-button" data-tool="polygon" title="Polygon" aria-label="Polygon">⬡</button>
          <button class="tool-button" data-tool="curve" title="Curve" aria-label="Curve">⌒</button>
        </div>
        <div class="rail-divider"></div>
        <div class="tool-group">
          <button class="tool-button" data-tool="text" title="Text · T" aria-label="Text">T</button>
          <button class="tool-button" data-tool="image" title="Place image" aria-label="Place image">▧</button>
          <button class="tool-button" data-tool="bucket" title="Fill bucket" aria-label="Fill bucket">▤</button>
          <button class="tool-button" data-tool="eyedropper" title="Eyedropper · I" aria-label="Eyedropper">◉</button>
          <button class="tool-button" data-tool="shapes" title="Shape library" aria-label="Shape library">✣</button>
        </div>
      </aside>

      <main class="editor">
        <div class="tabbar" id="tabBar">
          <div class="tabs" id="tabs"></div>
          <button class="new-tab" id="newTabButton" title="New canvas">＋</button>
          <button class="mobile-panel-toggle" id="mobilePanelToggle" aria-label="Show properties panel">‹</button>
          <button class="preset-button" id="presetButton">▧ <span>Canvas size</span>⌄</button>
        </div>
        <div class="canvas-toolbar">
          <div class="context-tools">
            <label class="color-control" title="Stroke color">
              <span class="color-swatch" id="colorSwatch"></span>
              <input type="color" id="colorPicker" value="#202124" aria-label="Stroke color">
            </label>
            <span class="tiny-divider"></span>
            <label class="mini-control" title="Stroke thickness">↔ <input type="number" id="strokeWidth" value="4" min="1" max="80" aria-label="Stroke thickness"></label>
            <label class="mini-control eraser-size" title="Eraser shape"><select id="eraserShape" aria-label="Eraser shape"><option value="round">Round</option><option value="square">Square</option></select></label>
            <select id="brushStyle" aria-label="Brush style" title="Brush style">
              <option value="pen">Pen</option><option value="pencil">Pencil</option>
              <option value="marker">Marker</option><option value="highlighter">Highlighter</option>
            </select>
            <span class="tiny-divider"></span>
            <label class="fill-control"><input type="checkbox" id="fillEnabled"> Fill</label>
            <label class="color-control fill-color" title="Fill color">
              <span class="color-swatch" id="fillSwatch"></span>
              <input type="color" id="fillColor" value="#d9d9d6" aria-label="Fill color">
            </label>
          </div>
          <div class="view-tools">
            <button class="icon-button small" id="gridButton" title="Toggle grid guides">▦</button>
            <button class="icon-button small" id="rulerButton" title="Toggle rulers">⌗</button>
            <button class="icon-button small" id="fitButton" title="Fit canvas to screen">⛶</button>
            <button class="icon-button small" id="zoomOutButton" title="Zoom out">−</button>
            <button class="zoom-label" id="zoomResetButton" title="Reset zoom">100%</button>
            <button class="icon-button small" id="zoomInButton" title="Zoom in">＋</button>
          </div>
        </div>

        <div class="canvas-stage" id="canvasStage">
          <div class="ruler ruler-top" id="topRuler"></div>
          <div class="ruler ruler-left" id="leftRuler"></div>
          <canvas id="drawingCanvas" aria-label="Drawing canvas" tabindex="0"></canvas>
          <div class="stage-hint" id="stageHint">Drag to draw <span>·</span> Space + drag to pan <span>·</span> Ctrl/Cmd + V to paste</div>
        </div>

        <footer class="statusbar">
          <div class="status-left"><span class="status-dot"></span><span id="statusMessage">Ready to create</span></div>
          <div class="status-right"><span id="canvasDimensions">1200 × 800 px</span><span class="status-separator"></span><span id="objectCount">0 objects</span></div>
        </footer>
      </main>

      <aside class="inspector" aria-label="Properties and layers">
        <div class="panel-tabs">
          <button class="panel-tab active" data-panel="design">Design</button>
          <button class="panel-tab" data-panel="layers">Layers <span id="layerTabCount">1</span></button>
        </div>
        <section class="panel-section" id="designPanel">
          <div class="section-heading"><span>Selection</span><span class="subtle" id="selectionType">Canvas</span></div>
          <div class="property-grid">
            <label>X <input type="number" id="propX" value="0"></label>
            <label>Y <input type="number" id="propY" value="0"></label>
            <label>W <input type="number" id="propW" value="0"></label>
            <label>H <input type="number" id="propH" value="0"></label>
          </div>
          <label class="property-label">Rotation <span class="range-line"><input type="range" id="propRotation" min="-180" max="180" value="0"><output id="rotationValue">0°</output></span></label>
          <div class="section-divider"></div>
          <div class="section-heading"><span>Appearance</span></div>
          <label class="property-label">Background</label>
          <select class="wide-select" id="backgroundType">
            <option value="solid">Solid color</option><option value="transparent">Transparent</option>
            <option value="grid">Grid pattern</option><option value="gradient">Soft gradient</option>
            <option value="image">Image background</option>
          </select>
          <div class="background-row">
            <label class="color-control" title="Canvas background">
              <span class="color-swatch" id="backgroundSwatch"></span>
              <input type="color" id="backgroundColor" value="#ffffff" aria-label="Canvas background color">
            </label>
            <span id="backgroundHex">#FFFFFF</span>
          </div>
          <label class="property-label">Object fill <span class="subtle">Selected object</span></label>
          <div class="background-row">
            <label class="color-control" title="Object fill">
              <span class="color-swatch" id="objectFillSwatch"></span>
              <input type="color" id="objectFillColor" value="#d9d9d6" aria-label="Object fill color">
            </label>
            <label class="color-control" title="Object border">
              <span class="color-swatch" id="objectStrokeSwatch"></span>
              <input type="color" id="objectStrokeColor" value="#202124" aria-label="Object border color">
            </label>
            <span class="subtle">Fill / border</span>
          </div>
          <label class="property-label">Border thickness <input class="inline-number" type="number" id="objectStrokeWidth" min="1" max="80" value="4" aria-label="Object border thickness"></label>
          <div class="text-properties" id="textProperties">
            <label class="property-label">Font family
              <select class="wide-select" id="fontFamily">
                <option value="DM Sans, sans-serif">DM Sans</option>
                <option value="Arial, sans-serif">Arial</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="monospace">Monospace</option>
              </select>
            </label>
            <label class="property-label">Font size <input class="inline-number" type="number" id="fontSize" min="8" max="240" value="32" aria-label="Font size"></label>
            <button class="text-button edit-text-button" id="editTextButton">Edit text</button>
          </div>
          <div class="section-divider"></div>
          <div class="section-heading"><span>Colors</span><button class="text-button" id="recentColorsButton">Recent</button></div>
          <div class="swatch-list" id="paletteSwatches">
            <button class="palette-swatch" data-color="#202124" style="--swatch:#202124" title="Ink"></button>
            <button class="palette-swatch" data-color="#777875" style="--swatch:#777875" title="Stone"></button>
            <button class="palette-swatch" data-color="#d9d9d6" style="--swatch:#d9d9d6" title="Mist"></button>
            <button class="palette-swatch" data-color="#f2f1ed" style="--swatch:#f2f1ed" title="Paper"></button>
            <button class="palette-swatch" data-color="#d88978" style="--swatch:#d88978" title="Clay"></button>
            <button class="palette-swatch" data-color="#8ba69a" style="--swatch:#8ba69a" title="Sage"></button>
            <button class="palette-swatch" data-color="#dfbd79" style="--swatch:#dfbd79" title="Ochre"></button>
            <button class="palette-swatch" data-color="#8295ad" style="--swatch:#8295ad" title="Slate"></button>
          </div>
          <div class="section-divider"></div>
          <div class="section-heading"><span>Canvas guides</span></div>
          <label class="toggle-row"><span>Show grid</span><input type="checkbox" id="gridToggle"><i></i></label>
          <label class="toggle-row"><span>Show rulers</span><input type="checkbox" id="rulerToggle"><i></i></label>
        </section>

        <section class="panel-section hidden" id="layersPanel">
          <div class="section-heading"><span>Layers</span><button class="text-button" id="addLayerButton">＋ Add</button></div>
          <div class="layer-list" id="layerList"></div>
          <p class="panel-note">Drag objects on the canvas to move them. Select an object to edit its properties.</p>
        </section>
        <div class="inspector-bottom">
          <button class="bottom-action" id="duplicateButton" title="Duplicate selected object">▣ <span>Duplicate</span></button>
          <button class="bottom-action danger" id="deleteButton" title="Delete selected object">⌫ <span>Delete</span></button>
        </div>
      </aside>
    </div>
  </div>

  <input type="file" id="imageInput" accept="image/png,image/jpeg,image/jpg" hidden>
  <input type="file" id="backgroundImageInput" accept="image/png,image/jpeg,image/jpg" hidden>
  <input type="file" id="projectInput" accept="application/json,.json" hidden>

  <div class="popover hidden" id="presetMenu">
    <button data-preset="A4">A4 <span>2480 × 3508</span></button>
    <button data-preset="Square">Square <span>1200 × 1200</span></button>
    <button data-preset="Landscape">Landscape <span>1600 × 900</span></button>
    <button data-preset="Portrait">Portrait <span>900 × 1200</span></button>
  </div>
  <div class="popover hidden" id="exportMenu">
    <button data-export="png">Download PNG <span>Transparent supported</span></button>
    <button data-export="jpeg">Download JPEG <span>High-quality image</span></button>
    <button data-export="project">Save editable project <span>JSON document</span></button>
    <button data-export="open">Open editable project <span>Import a SketchPad file</span></button>
  </div>
  <div class="shape-popover hidden" id="shapeMenu">
    <button data-shape="star">☆ <span>Star</span></button>
    <button data-shape="hexagon">⬡ <span>Hexagon</span></button>
    <button data-shape="heart">♡ <span>Heart</span></button>
    <button data-shape="cloud">☁ <span>Cloud</span></button>
    <button data-shape="speech">▱ <span>Speech bubble</span></button>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="script.js"></script>
</body>
</html>
```

### `style.css`

```css
:root {
  color-scheme: light;
  --page: #f4f4f2;
  --panel: #fff;
  --panel-soft: #fafaf9;
  --ink: #202124;
  --muted: #92938f;
  --line: #e9e9e6;
  --hover: #f1f1ef;
  --accent: #202124;
  --shadow: 0 8px 26px rgba(32, 33, 36, .08);
  font-family: "DM Sans", "Segoe UI", sans-serif;
}

* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; min-height: 100vh; background: var(--page); color: var(--ink); }
button, input, select { font: inherit; color: inherit; }
button { cursor: pointer; }
button:focus-visible, input:focus-visible, select:focus-visible, canvas:focus-visible { outline: 2px solid #6f7e72; outline-offset: 2px; }
.app-shell { height: 100vh; min-height: 580px; display: flex; flex-direction: column; overflow: hidden; }
.topbar { height: 62px; flex: 0 0 62px; display: flex; align-items: center; padding: 0 22px; background: var(--panel); border-bottom: 1px solid var(--line); gap: 30px; z-index: 4; }
.brand { display: flex; gap: 9px; align-items: center; text-decoration: none; color: var(--ink); font: 800 17px Manrope, sans-serif; letter-spacing: -.8px; }
.brand-light { font-weight: 500; color: #777875; }
.brand-mark { width: 23px; height: 23px; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: 2px; transform: rotate(-8deg); }
.brand-mark i { background: #222; border-radius: 2px 6px 2px 2px; }
.brand-mark i:nth-child(2) { opacity: .7; border-radius: 5px 2px 2px 2px; }
.brand-mark i:nth-child(3) { opacity: .45; border-radius: 2px 2px 2px 5px; }
.brand-mark i:nth-child(4) { opacity: .85; border-radius: 2px 2px 5px 2px; }
.document-name { display: flex; align-items: center; gap: 13px; margin-left: auto; }
.document-name input { width: 150px; border: 0; background: transparent; padding: 6px 4px; font-size: 13px; font-weight: 600; }
.saved-state { font-size: 10px; color: var(--muted); white-space: nowrap; }
.saved-state span { display: inline-block; width: 6px; height: 6px; margin-right: 5px; border-radius: 50%; background: #d3a855; }
.saved-state.is-saved span { background: #779581; }
.top-actions { display: flex; align-items: center; gap: 8px; }
.icon-button, .button, .tool-button, .new-tab, .preset-button, .zoom-label, .bottom-action, .text-button { border: 0; background: transparent; }
.icon-button { min-width: 32px; height: 32px; border-radius: 7px; color: var(--muted); font-size: 20px; transition: background .16s, color .16s; }
.icon-button:hover, .new-tab:hover, .bottom-action:hover { background: var(--hover); color: var(--ink); }
.icon-button.small { min-width: 27px; height: 27px; font-size: 15px; }
.divider { height: 22px; width: 1px; background: var(--line); margin: 0 4px; }
.button { height: 34px; padding: 0 13px; border-radius: 7px; font-size: 11px; font-weight: 600; transition: transform .15s, background .15s; }
.button:active { transform: scale(.97); }
.button span { font-size: 15px; margin-right: 5px; }
.button-quiet { border: 1px solid var(--line); background: var(--panel); }
.button-quiet:hover { background: var(--hover); }
.button-dark { background: var(--ink); color: #fff; }
.button-dark:hover { background: #3a3b3e; }
.workspace-row { display: flex; flex: 1; min-height: 0; }
.tool-rail { width: 58px; flex: 0 0 58px; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 15px 0; background: var(--panel); border-right: 1px solid var(--line); z-index: 2; }
.tool-group { display: flex; flex-direction: column; gap: 5px; }
.tool-button { width: 35px; height: 35px; border-radius: 8px; color: #71726f; font: 18px "DM Sans", sans-serif; transition: background .15s, color .15s, transform .15s; }
.tool-button:hover { background: var(--hover); color: var(--ink); }
.tool-button.active { background: var(--ink); color: white; box-shadow: 0 3px 8px rgba(32,33,36,.16); }
.tool-button:active { transform: scale(.94); }
.rail-divider { height: 1px; width: 26px; background: var(--line); }
.editor { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; }
.tabbar { display: flex; align-items: center; height: 43px; flex: 0 0 43px; padding: 0 16px; background: var(--panel); border-bottom: 1px solid var(--line); gap: 8px; }
.tabs { height: 100%; display: flex; align-items: stretch; gap: 4px; overflow-x: auto; scrollbar-width: none; }
.tabs::-webkit-scrollbar { display: none; }
.document-tab { position: relative; border: 0; background: transparent; padding: 0 11px; color: #858681; font-size: 11px; white-space: nowrap; }
.document-tab.active { color: var(--ink); font-weight: 600; }
.document-tab.active:after { content: ""; height: 2px; position: absolute; bottom: -1px; left: 10px; right: 10px; background: var(--ink); border-radius: 4px; }
.new-tab { width: 25px; height: 25px; flex: 0 0 auto; border-radius: 5px; color: #8a8b87; font-size: 17px; }
.preset-button { margin-left: auto; height: 27px; padding: 0 9px; border: 1px solid var(--line); border-radius: 5px; background: var(--panel); font-size: 10px; color: #686966; }
.preset-button span { margin: 0 7px; }
.canvas-toolbar { position: absolute; z-index: 2; top: 54px; left: 50%; transform: translateX(-50%); height: 43px; max-width: calc(100% - 32px); padding: 0 10px; display: flex; align-items: center; justify-content: space-between; gap: 24px; border: 1px solid rgba(230,230,226,.9); border-radius: 9px; background: var(--panel); box-shadow: var(--shadow); }
.context-tools, .view-tools { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.color-control { height: 26px; min-width: 26px; display: inline-flex; align-items: center; justify-content: center; position: relative; cursor: pointer; }
.color-control input[type=color] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.color-swatch { display: inline-block; width: 19px; height: 19px; border: 1px solid rgba(30,31,32,.18); border-radius: 5px; background: #202124; }
.tiny-divider { width: 1px; height: 20px; background: var(--line); }
.mini-control { height: 25px; display: flex; align-items: center; gap: 5px; color: #777875; font-size: 12px; }
.mini-control input { width: 35px; border: 0; outline: 0; font-size: 11px; background: transparent; }
.eraser-size select { width: 58px; border: 0; background: transparent; color: #777875; font-size: 9px; }
.canvas-toolbar select, .wide-select { height: 27px; border: 0; background: transparent; color: #676864; font-size: 10px; }
.fill-control { display: flex; align-items: center; gap: 4px; color: #73746f; font-size: 10px; }
.fill-control input { accent-color: var(--ink); margin: 0; }
.fill-color { min-width: 22px; }
.fill-color .color-swatch { width: 16px; height: 16px; }
.zoom-label { padding: 0 2px; min-width: 38px; color: #777875; font-size: 10px; }
.canvas-stage { flex: 1; min-height: 0; position: relative; overflow: hidden; background-color: #efefed; background-image: radial-gradient(#d5d5d1 .7px, transparent .7px); background-size: 16px 16px; touch-action: none; cursor: crosshair; }
#drawingCanvas { display: block; width: 100%; height: 100%; touch-action: none; outline: none; }
.stage-hint { position: absolute; bottom: 17px; left: 50%; transform: translateX(-50%); padding: 8px 12px; color: #888985; font-size: 10px; white-space: nowrap; background: rgba(255,255,255,.82); border: 1px solid rgba(225,225,222,.8); border-radius: 6px; pointer-events: none; backdrop-filter: blur(8px); }
.stage-hint span { color: #c1c1bd; margin: 0 4px; }
.ruler { display: none; position: absolute; z-index: 1; background: rgba(255,255,255,.92); pointer-events: none; }
.ruler.visible { display: block; }
.ruler-top { top: 0; left: 20px; right: 0; height: 17px; border-bottom: 1px solid var(--line); }
.ruler-left { top: 17px; bottom: 0; left: 0; width: 20px; border-right: 1px solid var(--line); }
.statusbar { height: 29px; flex: 0 0 29px; display: flex; justify-content: space-between; align-items: center; padding: 0 13px; color: #898a86; background: var(--panel); border-top: 1px solid var(--line); font-size: 9px; }
.status-left, .status-right { display: flex; align-items: center; gap: 7px; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: #8da494; }
.status-separator { height: 11px; width: 1px; background: var(--line); margin: 0 5px; }
.inspector { width: 248px; flex: 0 0 248px; display: flex; flex-direction: column; background: var(--panel); border-left: 1px solid var(--line); }
.mobile-panel-toggle { display: none; }
.panel-tabs { height: 43px; flex: 0 0 43px; display: flex; gap: 20px; align-items: stretch; padding: 0 18px; border-bottom: 1px solid var(--line); }
.panel-tab { border: 0; background: transparent; position: relative; padding: 0; color: #92938f; font-size: 11px; }
.panel-tab.active { color: var(--ink); font-weight: 600; }
.panel-tab.active:after { content: ""; position: absolute; bottom: -1px; left: 0; right: 0; height: 2px; border-radius: 4px; background: var(--ink); }
.panel-tab span { margin-left: 4px; font-size: 9px; color: #a4a49f; }
.panel-section { padding: 16px 17px; overflow-y: auto; flex: 1; scrollbar-width: thin; }
.panel-section.hidden { display: none; }
.section-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 11px; font-weight: 600; }
.subtle { color: #a0a19d; font-size: 9px; font-weight: 400; }
.property-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.property-grid label { height: 31px; border: 1px solid var(--line); border-radius: 5px; padding: 0 7px; display: flex; gap: 8px; align-items: center; color: #9a9b97; font-size: 9px; }
.property-grid input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 10px; }
.property-label { display: block; margin: 13px 0 8px; color: #73746f; font-size: 10px; }
.inline-number { width: 54px; float: right; height: 23px; border: 1px solid var(--line); border-radius: 4px; padding: 0 5px; background: var(--panel); font-size: 10px; }
.text-properties { display: none; }
.text-properties.visible { display: block; }
.edit-text-button { display: block; margin: 5px 0; }
.range-line { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.range-line input { flex: 1; height: 3px; accent-color: #292a2b; }
.range-line output { width: 30px; text-align: right; color: #8e8f8b; }
.section-divider { height: 1px; background: var(--line); margin: 16px 0; }
.wide-select { display: block; width: 100%; height: 31px; border: 1px solid var(--line); border-radius: 5px; padding: 0 8px; color: #545551; }
.background-row { display: flex; align-items: center; gap: 9px; margin: 9px 0 3px; color: #91928e; font-size: 9px; }
.background-row .color-control { width: 24px; height: 24px; border: 1px solid var(--line); border-radius: 5px; }
.swatch-list { display: flex; gap: 7px; flex-wrap: wrap; }
.palette-swatch { width: 21px; height: 21px; border-radius: 6px; border: 1px solid rgba(0,0,0,.1); background: var(--swatch); transition: transform .15s; }
.palette-swatch:hover { transform: scale(1.13); }
.text-button { padding: 2px 0; color: #888985; font-size: 9px; }
.text-button:hover { color: var(--ink); }
.toggle-row { display: flex; align-items: center; justify-content: space-between; margin: 12px 0; color: #757671; font-size: 10px; cursor: pointer; }
.toggle-row input { position: absolute; opacity: 0; }
.toggle-row i { width: 26px; height: 15px; position: relative; border-radius: 10px; background: #e5e5e2; transition: background .15s; }
.toggle-row i:after { content: ""; position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: white; box-shadow: 0 1px 2px #bbb; transition: transform .15s; }
.toggle-row input:checked + i { background: #28292b; }
.toggle-row input:checked + i:after { transform: translateX(11px); }
.inspector-bottom { flex: 0 0 47px; display: flex; padding: 7px 12px; border-top: 1px solid var(--line); gap: 6px; }
.bottom-action { flex: 1; border-radius: 5px; color: #777875; font-size: 12px; }
.bottom-action span { font-size: 9px; margin-left: 4px; }
.bottom-action.danger:hover { color: #a25045; }
.layer-list { display: flex; flex-direction: column; gap: 5px; }
.layer-row { min-height: 34px; padding: 0 7px; display: flex; align-items: center; gap: 7px; border: 1px solid transparent; border-radius: 5px; color: #747570; font-size: 10px; }
.layer-row.selected { background: var(--panel-soft); border-color: var(--line); color: var(--ink); }
.layer-row .layer-icon { width: 18px; text-align: center; color: #969792; }
.layer-row input { min-width: 0; flex: 1; border: 0; outline: 0; background: transparent; font-size: 10px; }
.layer-row button { border: 0; padding: 2px; color: #a1a29e; background: transparent; }
.panel-note { color: #a1a29e; font-size: 9px; line-height: 1.6; margin-top: 14px; }
.popover, .shape-popover { position: absolute; z-index: 8; display: flex; flex-direction: column; min-width: 205px; padding: 6px; background: var(--panel); border: 1px solid var(--line); border-radius: 8px; box-shadow: var(--shadow); }
.popover.hidden, .shape-popover.hidden { display: none; }
.popover button, .shape-popover button { display: flex; justify-content: space-between; align-items: center; gap: 15px; border: 0; border-radius: 5px; background: transparent; padding: 9px; text-align: left; font-size: 10px; }
.popover button:hover, .shape-popover button:hover { background: var(--hover); }
.popover button span { color: #a0a19d; font-size: 9px; }
.shape-popover { left: 65px; top: 340px; min-width: 150px; }
.shape-popover button { justify-content: flex-start; }
.shape-popover button span { font-size: 10px; }
.toast { position: fixed; z-index: 20; left: 50%; bottom: 44px; transform: translate(-50%, 10px); opacity: 0; pointer-events: none; padding: 9px 14px; border-radius: 7px; background: #252628; color: white; font-size: 11px; box-shadow: var(--shadow); transition: opacity .2s, transform .2s; }
.toast.visible { opacity: 1; transform: translate(-50%, 0); }
body.dark {
  color-scheme: dark; --page:#1c1d1e; --panel:#252627; --panel-soft:#2d2e30; --ink:#f0f0ed; --muted:#a3a49f; --line:#393a3b; --hover:#333436; --accent:#f0f0ed; --shadow:0 8px 26px rgba(0,0,0,.25);
}
body.dark .brand-mark i { background: #f0f0ed; }
body.dark .brand-light, body.dark .document-tab.active, body.dark .button-quiet { color: var(--ink); }
body.dark .button-dark { background: #eeefec; color: #202124; }
body.dark .canvas-stage { background-color: #303132; background-image: radial-gradient(#4a4b4c .7px, transparent .7px); }
body.dark .stage-hint { background: rgba(38,39,40,.88); border-color: #48494a; }
body.dark .tool-button.active { background: #ececea; color: #202124; }
body.dark .ruler { background: rgba(38,39,40,.94); }
body.dark .saved-state.is-saved span { background: #8eae98; }

@media (max-width: 900px) {
  .inspector { width: 215px; flex-basis: 215px; }
  .canvas-toolbar { gap: 10px; }
  .context-tools { gap: 5px; }
}
@media (max-width: 680px) {
  .app-shell { min-height: 510px; }
  .topbar { height: 55px; flex-basis: 55px; padding: 0 10px; gap: 8px; }
  .brand { font-size: 15px; }
  .document-name { gap: 4px; }
  .document-name input { width: 100px; font-size: 11px; }
  .saved-state { display: none; }
  .top-actions { gap: 2px; }
  .top-actions .button { padding: 0 8px; height: 30px; font-size: 10px; }
  .top-actions .icon-button { min-width: 27px; }
  .top-actions .divider { display: none; }
  .tool-rail { width: 45px; flex-basis: 45px; padding: 9px 0; gap: 7px; overflow-y: auto; }
  .tool-group { gap: 3px; }
  .tool-button { width: 32px; height: 32px; font-size: 16px; }
  .rail-divider { width: 22px; }
  .inspector { display: none; position: absolute; z-index: 5; right: 0; top: 43px; bottom: 29px; width: 205px; box-shadow: -8px 0 20px rgba(0,0,0,.06); }
  .workspace-row.inspector-open .inspector { display: flex; }
  .mobile-panel-toggle { display: block; flex: 0 0 27px; height: 27px; border: 1px solid var(--line); border-radius: 5px; background: var(--panel); color: #777875; font-size: 14px; }
  .editor { width: calc(100% - 45px); }
  .tabbar { padding: 0 7px; }
  .preset-button { padding: 0 5px; }
  .preset-button span { margin: 0 3px; }
  .canvas-toolbar { top: 50px; left: 8px; right: 8px; transform: none; max-width: none; justify-content: space-between; gap: 4px; height: 38px; padding: 0 5px; }
  .context-tools, .view-tools { gap: 4px; }
  .canvas-toolbar select { max-width: 48px; }
  .eraser-size { display: none; }
  .fill-control { font-size: 9px; }
  .fill-color { display: none; }
  .canvas-toolbar .icon-button.small { min-width: 23px; }
  .stage-hint { max-width: calc(100% - 15px); overflow: hidden; font-size: 8px; bottom: 10px; }
  .statusbar { padding: 0 7px; }
}
@media (max-width: 430px) {
  .brand { gap: 5px; font-size: 13px; }
  .brand-mark { width: 19px; height: 19px; }
  .topbar { gap: 3px; }
  .document-name input { width: 85px; }
  #undoButton, #redoButton, .top-actions .divider { display: none; }
  .button-quiet span { display: none; }
  .button-quiet { width: 32px; padding: 0 !important; }
  .context-tools .tiny-divider:nth-of-type(2), .context-tools .fill-control { display: none; }
  .view-tools { gap: 1px; }
  .view-tools #gridButton, .view-tools #rulerButton { display: none; }
  .view-tools .zoom-label { min-width: 30px; }
}
```

### `script.js`

```javascript
(() => {
  "use strict";

  const canvas = document.getElementById("drawingCanvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("canvasStage");
  const $ = (id) => document.getElementById(id);
  const historyLimit = 10;
  const defaults = { width: 1200, height: 800, background: "#ffffff", backgroundType: "solid", backgroundImage: null, objects: [], layers: [{ id: "layer-1", name: "Layer 1", visible: true }], activeLayer: "layer-1" };
  const state = {
    documents: [], activeId: null, tool: "select", color: "#202124", fillColor: "#d9d9d6", fill: false,
    strokeWidth: 4, brushStyle: "pen", eraserShape: "round", zoom: 1, panX: 0, panY: 0, selectedId: null, selectedIds: [], grid: false,
    rulers: false, draft: null, pointer: null, pointers: new Map(), spaceDown: false, action: null,
    history: [], future: [], recentColors: [], clipboard: null, toastTimer: null
  };
  const makeId = () => `o-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const doc = () => state.documents.find((item) => item.id === state.activeId);
  const obj = () => doc()?.objects.find((item) => item.id === state.selectedId) || null;

  function createDocument(name = "Untitled design", size = {}) {
    const item = { id: makeId(), name, width: size.width || defaults.width, height: size.height || defaults.height,
      background: defaults.background, backgroundType: "solid", backgroundImage: null,
      objects: [], layers: [{ id: makeId(), name: "Layer 1", visible: true }], activeLayer: null, dirty: false,
      undoStack: [], redoStack: [] };
    item.activeLayer = item.layers[0].id;
    state.documents.push(item);
    state.activeId = item.id;
    state.selectedId = null;
    state.selectedIds = [];
    state.history = [];
    state.future = [];
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    state.history.push(snapshot());
    item.undoStack = [...state.history];
    renderTabs();
    resizeCanvas();
    fitCanvas();
    syncControls();
    return item;
  }

  function snapshot() {
    const current = doc();
    return JSON.stringify({ name: current.name, width: current.width, height: current.height, background: current.background,
      backgroundType: current.backgroundType, backgroundImageSrc: current.backgroundImageSrc || null,
      objects: current.objects.map((item) => { const copy = { ...item }; delete copy.image; return copy; }),
      layers: current.layers, activeLayer: current.activeLayer });
  }

  function saveHistory() {
    if (!doc()) return;
    const currentSnapshot = snapshot();
    if (state.history[state.history.length - 1] !== currentSnapshot) state.history.push(currentSnapshot);
    if (state.history.length > historyLimit) state.history.shift();
    state.future = [];
    doc().undoStack = [...state.history];
    doc().redoStack = [];
    setDirty(true);
    refresh();
  }

  function restoreSnapshot(value) {
    const restored = JSON.parse(value);
    Object.assign(doc(), restored);
    if (!doc().layers.length) doc().layers = [{ id: makeId(), name: "Layer 1", visible: true }];
    if (restored.backgroundImageSrc) {
      const image = new Image();
      image.onload = draw;
      image.src = restored.backgroundImageSrc;
      doc().backgroundImage = image;
    } else doc().backgroundImage = null;
    doc().objects.forEach((item) => {
      if (item.type === "image" && item.imageSrc) {
        item.image = new Image();
        item.image.src = item.imageSrc;
      }
    });
    state.selectedId = null;
    state.selectedIds = [];
    renderTabs();
    syncControls();
    refresh();
  }

  function undo() {
    if (state.history.length < 2) { notify("Nothing to undo"); return; }
    state.future.push(state.history.pop());
    doc().undoStack = [...state.history];
    doc().redoStack = [...state.future];
    restoreSnapshot(state.history[state.history.length - 1]);
    notify("Undo");
  }

  function redo() {
    if (!state.future.length) { notify("Nothing to redo"); return; }
    const next = state.future.pop();
    state.history.push(next);
    doc().undoStack = [...state.history];
    doc().redoStack = [...state.future];
    restoreSnapshot(next);
    notify("Redo");
  }

  function setDirty(dirty) {
    const label = $("savedState");
    label.classList.toggle("is-saved", !dirty);
    label.innerHTML = dirty ? "<span></span> Unsaved" : "<span></span> Ready";
    doc().dirty = dirty;
  }

  function notify(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove("visible"), 2100);
    $("statusMessage").textContent = message;
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function fitCanvas() {
    if (!doc()) return;
    const rect = stage.getBoundingClientRect();
    const margin = 90;
    state.zoom = Math.max(.08, Math.min(1.5, Math.min((rect.width - margin) / doc().width, (rect.height - margin) / doc().height)));
    state.panX = (rect.width - doc().width * state.zoom) / 2;
    state.panY = (rect.height - doc().height * state.zoom) / 2;
    updateZoomLabel();
    draw();
  }

  function updateZoomLabel() { $("zoomResetButton").textContent = `${Math.round(state.zoom * 100)}%`; }
  function worldPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: (clientX - rect.left - state.panX) / state.zoom, y: (clientY - rect.top - state.panY) / state.zoom };
  }
  function currentLayer() { return doc().layers.find((layer) => layer.id === doc().activeLayer) || doc().layers[0]; }
  function activeObjects() {
    const visible = new Set(doc().layers.filter((layer) => layer.visible).map((layer) => layer.id));
    return doc().objects.filter((item) => visible.has(item.layerId));
  }

  function draw() {
    if (!ctx || !doc()) return;
    const rect = stage.getBoundingClientRect();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(state.panX, state.panY);
    ctx.scale(state.zoom, state.zoom);
    const current = doc();
    ctx.save();
    ctx.shadowColor = "rgba(25,26,27,.13)";
    ctx.shadowBlur = 22 / state.zoom;
    ctx.fillStyle = current.backgroundType === "transparent" ? "#fff" : current.background || "#fff";
    ctx.fillRect(0, 0, current.width, current.height);
    ctx.restore();
    if (current.backgroundType === "grid") {
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= current.width; x += 24) { ctx.moveTo(x, 0); ctx.lineTo(x, current.height); }
      for (let y = 0; y <= current.height; y += 24) { ctx.moveTo(0, y); ctx.lineTo(current.width, y); }
      ctx.strokeStyle = "rgba(100,105,110,.12)";
      ctx.lineWidth = 1 / state.zoom;
      ctx.stroke();
      ctx.restore();
    } else if (current.backgroundType === "transparent") {
      ctx.save();
      const cell = 18;
      for (let y = 0; y < current.height; y += cell) {
        for (let x = 0; x < current.width; x += cell) {
          ctx.fillStyle = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 ? "#ededeb" : "#fff";
          ctx.fillRect(x, y, cell, cell);
        }
      }
      ctx.restore();
    } else if (current.backgroundType === "gradient") {
      const gradient = ctx.createLinearGradient(0, 0, current.width, current.height);
      gradient.addColorStop(0, current.background || "#f4f0e9");
      gradient.addColorStop(1, mixColor(current.background || "#f4f0e9", "#8d9c91", .28));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, current.width, current.height);
    } else if (current.backgroundType === "image" && current.backgroundImage?.complete) {
      ctx.drawImage(current.backgroundImage, 0, 0, current.width, current.height);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, current.width, current.height);
    ctx.clip();
    for (const item of activeObjects()) renderObject(ctx, item);
    if (state.draft) renderObject(ctx, state.draft, true);
    ctx.restore();
    const selected = state.selectedIds.length ? current.objects.filter((item) => state.selectedIds.includes(item.id)) : obj() ? [obj()] : [];
    if (selected.length === 1) renderSelection(ctx, selected[0]);
    else if (selected.length > 1) renderSelection(ctx, selectionBounds(selected));
    if (state.grid) renderGrid(ctx, current.width, current.height);
    ctx.restore();
    $("objectCount").textContent = `${current.objects.length} object${current.objects.length === 1 ? "" : "s"}`;
    $("canvasDimensions").textContent = `${current.width} × ${current.height} px`;
    renderRulers(rect);
  }

  function mixColor(a, b, amount) {
    const parse = (hex) => hex.replace("#", "").match(/.{2}/g).map((part) => parseInt(part, 16));
    const aa = parse(a), bb = parse(b);
    return `rgb(${aa.map((value, i) => Math.round(value * (1 - amount) + bb[i] * amount)).join(",")})`;
  }

  function renderObject(context, item, draft = false) {
    context.save();
    context.translate(item.x, item.y);
    context.rotate((item.rotation || 0) * Math.PI / 180);
    context.globalAlpha = item.opacity == null ? 1 : item.opacity;
    context.lineWidth = item.strokeWidth || 1;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = item.color || "#202124";
    context.fillStyle = item.fillColor || "transparent";
    if (item.type === "path") {
      context.globalAlpha *= item.style === "highlighter" ? .26 : item.style === "marker" ? .56 : 1;
      if (item.style === "pencil") context.globalAlpha *= .7;
      context.beginPath();
      item.points.forEach((point, index) => {
        if (!index) context.moveTo(point.x - item.x, point.y - item.y);
        else {
          const previous = item.points[index - 1];
          context.quadraticCurveTo(previous.x - item.x, previous.y - item.y,
            (previous.x + point.x) / 2 - item.x, (previous.y + point.y) / 2 - item.y);
        }
      });
      if (item.points.length === 1) context.lineTo(item.points[0].x - item.x + .01, item.points[0].y - item.y);
      context.stroke();
    } else if (item.type === "eraserPath") {
      context.globalCompositeOperation = "destination-out";
      context.beginPath();
      item.points.forEach((point, index) => index ? context.lineTo(point.x - item.x, point.y - item.y) : context.moveTo(point.x - item.x, point.y - item.y));
      context.lineWidth = item.strokeWidth || 20;
      context.lineCap = item.eraserShape === "square" ? "square" : "round";
      context.lineJoin = item.eraserShape === "square" ? "miter" : "round";
      context.stroke();
    } else if (item.type === "image" && item.image?.complete) {
      context.drawImage(item.image, 0, 0, item.width, item.height);
    } else if (item.type === "text") {
      context.font = `${item.fontSize || 32}px ${item.fontFamily || "DM Sans, sans-serif"}`;
      context.textBaseline = "top";
      context.fillStyle = item.fillColor && item.fillColor !== "transparent" ? item.fillColor : item.color || "#202124";
      const lines = item.text.split("\n");
      lines.forEach((line, index) => context.fillText(line, 0, index * (item.fontSize || 32) * 1.2));
    } else {
      traceShape(context, item);
      if (item.type === "line" || item.type === "arrow" || item.type === "curve") context.stroke();
      else {
        if (item.fill) context.fill();
        context.stroke();
      }
    }
    if (draft) context.globalAlpha = 1;
    context.restore();
  }

  function traceShape(context, item) {
    const w = item.width || 0, h = item.height || 0;
    context.beginPath();
    switch (item.type) {
      case "rectangle": context.rect(0, 0, w, h); break;
      case "circle": context.ellipse(w / 2, h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); break;
      case "triangle": context.moveTo(w / 2, 0); context.lineTo(w, h); context.lineTo(0, h); context.closePath(); break;
      case "line": context.moveTo(0, 0); context.lineTo(w, h); break;
      case "arrow": {
        const angle = Math.atan2(h, w), head = Math.max(10, Math.min(28, Math.hypot(w, h) * .17));
        context.moveTo(0, 0); context.lineTo(w, h);
        context.moveTo(w, h); context.lineTo(w - head * Math.cos(angle - .45), h - head * Math.sin(angle - .45));
        context.moveTo(w, h); context.lineTo(w - head * Math.cos(angle + .45), h - head * Math.sin(angle + .45));
        break;
      }
      case "curve": context.moveTo(0, h); context.quadraticCurveTo(w * .5, -h * .2, w, h * .45); break;
      case "polygon": case "hexagon": case "star": case "custom": {
        const points = item.vertices || polygonPoints(w, h, item.type === "star" ? 10 : 6, item.type === "star" ? .44 : 1);
        points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
        context.closePath(); break;
      }
      case "heart":
        context.moveTo(w / 2, h * .9); context.bezierCurveTo(-w * .15, h * .55, w * .05, h * .05, w / 2, h * .3);
        context.bezierCurveTo(w * .95, h * .05, w * 1.15, h * .55, w / 2, h * .9); context.closePath(); break;
      case "cloud":
        context.moveTo(w * .2, h * .75); context.bezierCurveTo(-w * .05, h * .7, w * .02, h * .35, w * .27, h * .35);
        context.bezierCurveTo(w * .32, h * .08, w * .7, h * .08, w * .75, h * .34);
        context.bezierCurveTo(w * 1.08, h * .3, w * 1.08, h * .75, w * .78, h * .75); context.closePath(); break;
      case "speech":
        context.rect(0, 0, w, h * .75); context.moveTo(w * .2, h * .75); context.lineTo(w * .15, h); context.lineTo(w * .43, h * .75); break;
      default: context.rect(0, 0, w, h);
    }
  }

  function polygonPoints(width, height, count, innerRatio) {
    const points = [];
    const total = count === 10 ? count : count;
    for (let i = 0; i < total; i++) {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / total;
      const ratio = total === 10 && i % 2 ? innerRatio : 1;
      points.push({ x: width / 2 + Math.cos(angle) * width / 2 * ratio, y: height / 2 + Math.sin(angle) * height / 2 * ratio });
    }
    return points;
  }

  function renderSelection(context, item) {
    const bounds = objectBounds(item);
    const pad = 5 / state.zoom, handle = 7 / state.zoom;
    context.save();
    context.translate(item.x + item.width / 2, item.y + item.height / 2);
    context.rotate((item.rotation || 0) * Math.PI / 180);
    context.strokeStyle = "#63786a";
    context.lineWidth = 1 / state.zoom;
    context.setLineDash([4 / state.zoom, 3 / state.zoom]);
    context.strokeRect(-item.width / 2 - pad, -item.height / 2 - pad, item.width + pad * 2, item.height + pad * 2);
    context.setLineDash([]);
    context.fillStyle = "#fff";
    const corners = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
    for (const [x, y] of corners) {
      context.beginPath();
      context.arc(x * (item.width / 2 + pad), y * (item.height / 2 + pad), handle / 2, 0, Math.PI * 2);
      context.fill(); context.stroke();
    }
    context.beginPath(); context.moveTo(0, -item.height / 2 - pad); context.lineTo(0, -item.height / 2 - 24 / state.zoom); context.stroke();
    context.beginPath(); context.arc(0, -item.height / 2 - 24 / state.zoom, handle * .65, 0, Math.PI * 2); context.fill(); context.stroke();
    context.restore();
  }

  function objectBounds(item) {
    return { x: item.x, y: item.y, width: item.width, height: item.height };
  }

  function renderGrid(context, width, height) {
    context.save();
    context.strokeStyle = "rgba(100,105,110,.22)";
    context.lineWidth = 1 / state.zoom;
    context.beginPath();
    for (let x = 0; x <= width; x += 24) { context.moveTo(x, 0); context.lineTo(x, height); }
    for (let y = 0; y <= height; y += 24) { context.moveTo(0, y); context.lineTo(width, y); }
    context.stroke();
    context.restore();
  }

  function renderRulers(rect) {
    $("topRuler").classList.toggle("visible", state.rulers);
    $("leftRuler").classList.toggle("visible", state.rulers);
    if (!state.rulers) return;
    const top = $("topRuler"), left = $("leftRuler");
    top.style.backgroundImage = `repeating-linear-gradient(90deg, transparent 0, transparent ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3.5, 10 * state.zoom + 1)}px)`;
    left.style.backgroundImage = `repeating-linear-gradient(0deg, transparent 0, transparent ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3.5, 10 * state.zoom + 1)}px)`;
    void rect;
  }

  function hitTest(point) {
    for (const item of activeObjects().slice().reverse()) {
      const center = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
      const radians = -(item.rotation || 0) * Math.PI / 180;
      const dx = point.x - center.x, dy = point.y - center.y;
      const x = dx * Math.cos(radians) - dy * Math.sin(radians) + item.width / 2;
      const y = dx * Math.sin(radians) + dy * Math.cos(radians) + item.height / 2;
      if (item.type === "path" || item.type === "eraserPath") {
        if (item.points.some((p) => Math.hypot(p.x - point.x, p.y - point.y) < Math.max(8, item.strokeWidth * .8))) return item;
      } else if (x >= -4 && y >= -4 && x <= item.width + 4 && y <= item.height + 4) return item;
    }
    return null;
  }

  function selectionHandle(point, item) {
    const center = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
    const angle = (item.rotation || 0) * Math.PI / 180;
    const dx = point.x - center.x, dy = point.y - center.y;
    const x = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
    const y = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
    const pad = 5 / state.zoom;
    if (Math.hypot(x - center.x, y - (item.y - 24 / state.zoom)) < 10 / state.zoom) return "rotate";
    if (Math.abs(x - (item.x + item.width + pad)) < 9 / state.zoom && Math.abs(y - (item.y + item.height + pad)) < 9 / state.zoom) return "resize";
    return null;
  }

  function refresh() { draw(); renderLayers(); syncSelection(); }

  function syncSelection() {
    const item = obj();
    const selected = state.selectedIds.length ? doc().objects.filter((shape) => state.selectedIds.includes(shape.id)) : item ? [item] : [];
    $("selectionType").textContent = selected.length > 1 ? `${selected.length} objects` : item ? item.type[0].toUpperCase() + item.type.slice(1) : "Canvas";
    const bounds = selected.length > 1 ? selectionBounds(selected) : item || { x: 0, y: 0, width: doc().width, height: doc().height, rotation: 0 };
    $("propX").value = Math.round(bounds.x);
    $("propY").value = Math.round(bounds.y);
    $("propW").value = Math.round(bounds.width);
    $("propH").value = Math.round(bounds.height);
    $("propRotation").value = Math.round(bounds.rotation || 0);
    $("rotationValue").value = `${Math.round(bounds.rotation || 0)}°`;
    $("objectFillColor").value = item?.fillColor && item.fillColor !== "transparent" ? item.fillColor : state.fillColor;
    $("objectStrokeColor").value = item?.color || state.color;
    $("objectFillSwatch").style.background = $("objectFillColor").value;
    $("objectStrokeSwatch").style.background = $("objectStrokeColor").value;
    $("objectStrokeWidth").value = item?.strokeWidth || state.strokeWidth;
    $("textProperties").classList.toggle("visible", item?.type === "text" && state.selectedIds.length <= 1);
    if (item?.type === "text") {
      $("fontFamily").value = item.fontFamily || "DM Sans, sans-serif";
      $("fontSize").value = item.fontSize || 32;
    }
  }

  function selectionBounds(items) {
    const left = Math.min(...items.map((item) => item.x));
    const top = Math.min(...items.map((item) => item.y));
    const right = Math.max(...items.map((item) => item.x + item.width));
    const bottom = Math.max(...items.map((item) => item.y + item.height));
    return { x: left, y: top, width: right - left, height: bottom - top, rotation: 0 };
  }

  function syncControls() {
    $("documentName").value = doc().name;
    $("backgroundType").value = doc().backgroundType;
    $("backgroundColor").value = isHex(doc().background) ? doc().background : "#ffffff";
    $("backgroundSwatch").style.background = doc().background;
    $("backgroundHex").textContent = (doc().background || "#FFFFFF").toUpperCase();
    $("gridToggle").checked = state.grid;
    $("rulerToggle").checked = state.rulers;
    $("gridButton").style.color = state.grid ? "var(--ink)" : "";
    $("rulerButton").style.color = state.rulers ? "var(--ink)" : "";
    setDirty(Boolean(doc().dirty));
    renderLayers();
    syncSelection();
    draw();
  }

  function isHex(value) { return /^#[0-9a-f]{6}$/i.test(value || ""); }

  function renderTabs() {
    $("tabs").innerHTML = "";
    state.documents.forEach((item) => {
      const button = document.createElement("button");
      button.className = `document-tab${item.id === state.activeId ? " active" : ""}`;
      button.textContent = item.name;
      button.title = "Double-click to rename; right-click to close";
      button.addEventListener("click", () => switchDocument(item.id));
      button.addEventListener("dblclick", () => renameDocument(item));
      button.addEventListener("contextmenu", (event) => { event.preventDefault(); closeDocument(item.id); });
      $("tabs").append(button);
    });
  }

  function switchDocument(id) {
    state.activeId = id; state.selectedId = null; state.selectedIds = [];
    state.history = [...(doc().undoStack || [])];
    state.future = [...(doc().redoStack || [])];
    fitCanvas(); syncControls(); renderTabs();
  }

  function renameDocument(item) {
    const name = prompt("Name this canvas:", item.name);
    if (name?.trim()) {
      item.name = name.trim();
      if (item.id === state.activeId) { $("documentName").value = item.name; saveHistory(); }
      renderTabs();
    }
  }

  function closeDocument(id) {
    if (state.documents.length === 1) { notify("Keep at least one canvas open"); return; }
    const item = state.documents.find((entry) => entry.id === id);
    if (item.dirty && !confirm(`Close "${item.name}"? Its changes have not been exported.`)) return;
    const index = state.documents.findIndex((entry) => entry.id === id);
    state.documents = state.documents.filter((entry) => entry.id !== id);
    if (state.activeId === id) state.activeId = state.documents[Math.max(0, index - 1)].id;
    state.selectedId = null; state.selectedIds = [];
    state.history = [...(doc().undoStack || [])]; state.future = [...(doc().redoStack || [])];
    renderTabs(); syncControls(); fitCanvas();
  }

  function renderLayers() {
    if (!doc()) return;
    const list = $("layerList");
    list.innerHTML = "";
    [...doc().layers].reverse().forEach((layer) => {
      const row = document.createElement("div");
      row.className = `layer-row${layer.id === doc().activeLayer ? " selected" : ""}`;
      const icon = document.createElement("span"); icon.className = "layer-icon"; icon.textContent = "▧";
      const name = document.createElement("input"); name.value = layer.name; name.setAttribute("aria-label", "Layer name");
      name.addEventListener("change", () => { layer.name = name.value.trim() || "Layer"; saveHistory(); });
      const visibility = document.createElement("button"); visibility.textContent = layer.visible ? "◉" : "○"; visibility.title = "Toggle layer visibility";
      visibility.addEventListener("click", () => { layer.visible = !layer.visible; renderLayers(); draw(); saveHistory(); });
      const remove = document.createElement("button"); remove.textContent = "×"; remove.title = "Delete layer";
      remove.addEventListener("click", (event) => {
        event.stopPropagation();
        if (doc().layers.length === 1) { notify("Keep at least one layer"); return; }
        doc().objects = doc().objects.filter((item) => item.layerId !== layer.id);
        doc().layers = doc().layers.filter((item) => item.id !== layer.id);
        if (doc().activeLayer === layer.id) doc().activeLayer = doc().layers[0].id;
        state.selectedId = null; state.selectedIds = [];
        saveHistory(); renderLayers(); notify("Layer and its objects deleted");
      });
      const select = () => { doc().activeLayer = layer.id; state.selectedId = null; renderLayers(); syncSelection(); };
      row.addEventListener("click", select);
      row.append(icon, name, visibility, remove);
      list.append(row);
    });
    $("layerTabCount").textContent = String(doc().layers.length);
  }

  function setTool(tool) {
    state.tool = tool;
    document.querySelectorAll(".tool-button").forEach((button) => button.classList.toggle("active", button.dataset.tool === tool));
    $("shapeMenu").classList.toggle("hidden", tool !== "shapes");
    stage.style.cursor = tool === "select" ? "default" : tool === "pan" ? "grab" : "crosshair";
    if (tool !== "shapes") $("shapeMenu").classList.add("hidden");
    if (tool === "image") $("imageInput").click();
  }

  function normalizeRect(a, b) {
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
  }

  function makeObject(type, start, end = start) {
    const bounds = normalizeRect(start, end);
    return { id: makeId(), type, ...bounds, color: state.color, fillColor: state.fill ? state.fillColor : "transparent",
      fill: state.fill, strokeWidth: state.strokeWidth, rotation: 0, layerId: doc().activeLayer };
  }

  function pointerDown(event) {
    event.preventDefault();
    canvas.focus();
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (state.pointers.size > 1) {
      state.draft = null;
      const points = [...state.pointers.values()];
      const midpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
      state.action = { type: "gesture", initialDistance: pointerDistance(), initialZoom: state.zoom,
        anchor: worldPoint(midpoint.x, midpoint.y) };
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    const point = worldPoint(event.clientX, event.clientY);
    const selected = obj();
    if (state.spaceDown || state.tool === "pan" || event.button === 1) {
      state.action = { type: "pan", x: event.clientX, y: event.clientY, panX: state.panX, panY: state.panY };
    } else if (state.tool === "select") {
      const selectedItems = state.selectedIds.length > 1 ? doc().objects.filter((item) => state.selectedIds.includes(item.id)) : [];
      const groupHit = selectedItems.some((item) => pointNearObject(point, item, 0));
      if (groupHit) {
        state.action = { type: "moveGroup", start: point, originals: selectedItems.map((item) => ({ id: item.id, x: item.x, y: item.y })) };
        refresh();
        return;
      }
      const handle = selected && selectionHandle(point, selected);
      if (handle) {
        state.action = { type: handle, start: point, original: { ...selected } };
      } else {
        const hit = hitTest(point);
        state.selectedId = hit?.id || null;
        state.selectedIds = hit ? [hit.id] : [];
        if (hit) state.action = { type: "move", start: point, original: { ...hit } };
        refresh();
      }
    } else if (state.tool === "eyedropper") {
      const hit = hitTest(point);
      if (hit) setColor(hit.color || hit.fillColor || "#202124");
      else {
        try {
          const pixel = ctx.getImageData(Math.round((event.clientX - canvas.getBoundingClientRect().left) * devicePixelRatio), Math.round((event.clientY - canvas.getBoundingClientRect().top) * devicePixelRatio), 1, 1).data;
          setColor(`#${[...pixel].slice(0, 3).map((value) => value.toString(16).padStart(2, "0")).join("")}`);
        } catch { notify("That canvas color cannot be sampled"); }
      }
    } else if (state.tool === "bucket") {
      doc().background = state.color; doc().backgroundType = "solid"; $("backgroundType").value = "solid"; saveHistory(); syncControls(); notify("Canvas color applied");
    } else if (state.tool === "text") {
      const text = prompt("Enter your text:");
      if (text) {
        const value = { ...makeObject("text", point), text, width: Math.max(60, text.length * 18), height: 44, fontSize: 32, fontFamily: "DM Sans, sans-serif" };
        doc().objects.push(value); state.selectedId = value.id; state.selectedIds = [value.id]; saveHistory(); refresh();
      }
    } else if (state.tool === "eraser") {
      state.action = { type: "erase", start: point };
      state.draft = { ...makeObject("eraserPath", point), points: [point], strokeWidth: Math.max(12, state.strokeWidth * 4), eraserShape: state.eraserShape };
    } else if (["pen", "pencil", "highlighter"].includes(state.tool)) {
      state.action = { type: "draw" };
      const style = state.tool === "highlighter" ? "highlighter" : state.brushStyle;
      state.draft = { ...makeObject("path", point), style, strokeWidth: state.strokeWidth * (style === "highlighter" ? 4 : 1), points: [point] };
    } else {
      const type = state.tool === "custom" ? state.customShape : state.tool === "shapes" ? "hexagon" : state.tool;
      state.action = { type: "shape", start: point };
      state.draft = makeObject(type, point);
      if (type === "star") state.draft.vertices = polygonPoints(0, 0, 10, .44);
    }
    state.pointer = { x: event.clientX, y: event.clientY, point };
  }

  function pointerMove(event) {
    if (state.pointers.has(event.pointerId)) state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (state.action?.type === "gesture" && state.pointers.size > 1) {
      const distance = pointerDistance();
      state.zoom = Math.min(3, Math.max(.08, state.action.initialZoom * distance / state.action.initialDistance));
      const points = [...state.pointers.values()];
      const midpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
      const rect = stage.getBoundingClientRect();
      state.panX = midpoint.x - rect.left - state.action.anchor.x * state.zoom;
      state.panY = midpoint.y - rect.top - state.action.anchor.y * state.zoom;
      updateZoomLabel(); draw(); return;
    }
    if (!state.action || state.action.type === "gesture") return;
    const point = worldPoint(event.clientX, event.clientY);
    if (state.action.type === "pan") {
      state.panX = state.action.panX + event.clientX - state.action.x;
      state.panY = state.action.panY + event.clientY - state.action.y;
    } else if (state.action.type === "draw" || state.action.type === "erase") {
      const pressure = event.pointerType === "pen" && event.pressure ? Math.max(.25, event.pressure) : 1;
      state.draft.points.push(point);
      if (state.draft.type === "path") state.draft.strokeWidth = state.strokeWidth * pressure * (state.draft.style === "highlighter" ? 4 : 1);
      state.draft.x = Math.min(state.draft.x, point.x); state.draft.y = Math.min(state.draft.y, point.y);
    } else if (state.action.type === "shape") {
      const box = normalizeRect(state.action.start, point);
      Object.assign(state.draft, box);
      if (state.draft.type === "star") state.draft.vertices = polygonPoints(box.width, box.height, 10, .44);
    } else if (state.action.type === "move") {
      const target = doc().objects.find((item) => item.id === state.selectedId);
      target.x = state.action.original.x + point.x - state.action.start.x;
      target.y = state.action.original.y + point.y - state.action.start.y;
    } else if (state.action.type === "moveGroup") {
      const dx = point.x - state.action.start.x, dy = point.y - state.action.start.y;
      state.action.originals.forEach((original) => {
        const target = doc().objects.find((item) => item.id === original.id);
        target.x = original.x + dx;
        target.y = original.y + dy;
      });
    } else if (state.action.type === "resize") {
      const target = obj();
      target.width = Math.max(10, state.action.original.width + point.x - state.action.start.x);
      target.height = Math.max(10, state.action.original.height + point.y - state.action.start.y);
    } else if (state.action.type === "rotate") {
      const target = obj();
      const center = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
      target.rotation = Math.round(Math.atan2(point.y - center.y, point.x - center.x) * 180 / Math.PI + 90);
    }
    state.pointer = { x: event.clientX, y: event.clientY, point };
    updatePropertyFields();
    draw();
  }

  function pointerUp(event) {
    state.pointers.delete(event.pointerId);
    if (state.action?.type === "gesture") {
      state.action = null; updateZoomLabel(); return;
    }
    if (!state.action) return;
    if (state.action.type === "draw" || state.action.type === "erase" || state.action.type === "shape") {
      if (state.draft && state.draft.type !== "eraserPath") {
        if (state.draft.width < 1 && state.action.type === "shape") state.draft.width = 1;
        if (state.draft.height < 1 && state.action.type === "shape") state.draft.height = 1;
        doc().objects.push(state.draft);
        state.selectedId = state.draft.id;
        state.selectedIds = [state.draft.id];
      } else if (state.draft?.type === "eraserPath") {
        const points = state.draft.points;
          const radius = state.draft.strokeWidth / 2;
          const updated = [];
          let changed = false;
          for (const item of doc().objects) {
            if (item.type === "path") {
              const segments = splitPathAtEraser(item, points, radius);
              if (segments.length !== 1 || segments[0] !== item) changed = true;
              updated.push(...segments);
            } else if (points.some((point) => pointNearObject(point, item, radius))) changed = true;
            else updated.push(item);
          }
          doc().objects = updated;
          if (changed) notify("Object erased");
      }
      state.draft = null; saveHistory();
    } else if (["move", "moveGroup", "resize", "rotate"].includes(state.action.type)) {
      saveHistory();
    }
    state.action = null;
    refresh();
  }

  function pointerDistance() {
    const values = [...state.pointers.values()];
    return Math.max(1, Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y));
  }

  function pointNearObject(point, item, radius) {
    if (item.type === "path") {
      for (let index = 0; index < item.points.length; index++) {
        if (Math.hypot(point.x - item.points[index].x, point.y - item.points[index].y) <= radius + item.strokeWidth / 2) return true;
        if (index && distanceToSegment(point, item.points[index - 1], item.points[index]) <= radius + item.strokeWidth / 2) return true;
      }
      return false;
    }
    const center = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
    const angle = -(item.rotation || 0) * Math.PI / 180;
    const dx = point.x - center.x, dy = point.y - center.y;
    const x = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
    const y = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
    if (state.eraserShape === "square") {
      return x >= item.x - radius && x <= item.x + item.width + radius && y >= item.y - radius && y <= item.y + item.height + radius;
    }
    const nearestX = Math.max(item.x, Math.min(item.x + item.width, x));
    const nearestY = Math.max(item.y, Math.min(item.y + item.height, y));
    return Math.hypot(x - nearestX, y - nearestY) <= radius;
  }

  function splitPathAtEraser(item, eraserPoints, radius) {
    const points = item.points;
    const erased = points.map((point) => eraserPoints.some((eraser) => eraserNear(point, eraser, radius)));
    for (let index = 1; index < points.length; index++) {
      if (eraserPoints.some((eraser) => eraserNearSegment(eraser, points[index - 1], points[index], radius))) {
        erased[index - 1] = true;
        erased[index] = true;
      }
    }
    if (!erased.some(Boolean)) return [item];
    const runs = [];
    let run = [];
    points.forEach((point, index) => {
      if (!erased[index]) run.push(point);
      else if (run.length) { runs.push(run); run = []; }
    });
    if (run.length) runs.push(run);
    return runs.map((segment, index) => {
      const copy = { ...item, id: index === 0 ? item.id : makeId(), points: segment };
      copy.x = Math.min(...segment.map((point) => point.x));
      copy.y = Math.min(...segment.map((point) => point.y));
      return copy;
    });
  }

  function eraserNear(point, eraserPoint, radius) {
    const dx = Math.abs(point.x - eraserPoint.x), dy = Math.abs(point.y - eraserPoint.y);
    return state.eraserShape === "square" ? dx <= radius && dy <= radius : Math.hypot(dx, dy) <= radius;
  }

  function eraserNearSegment(point, start, end, radius) {
    if (state.eraserShape === "round") return distanceToSegment(point, start, end) <= radius;
    const steps = Math.max(1, Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / Math.max(2, radius)));
    for (let index = 0; index <= steps; index++) {
      const ratio = index / steps;
      if (eraserNear({ x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio }, point, radius)) return true;
    }
    return false;
  }

  function distanceToSegment(point, start, end) {
    const dx = end.x - start.x, dy = end.y - start.y;
    const length = dx * dx + dy * dy;
    const ratio = length ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / length)) : 0;
    return Math.hypot(point.x - (start.x + ratio * dx), point.y - (start.y + ratio * dy));
  }

  function updatePropertyFields() {
    const item = obj();
    if (!item) return;
    $("propX").value = Math.round(item.x); $("propY").value = Math.round(item.y);
    $("propW").value = Math.round(item.width); $("propH").value = Math.round(item.height);
    $("propRotation").value = Math.round(item.rotation || 0); $("rotationValue").value = `${Math.round(item.rotation || 0)}°`;
  }

  function setColor(color) {
    state.color = color;
    $("colorPicker").value = isHex(color) ? color : "#202124";
    $("colorSwatch").style.background = color;
    if (!state.recentColors.includes(color)) state.recentColors.unshift(color);
    state.recentColors = state.recentColors.slice(0, 8);
  }

  function duplicateSelected() {
    const selected = state.selectedIds.length ? doc().objects.filter((item) => state.selectedIds.includes(item.id)) : obj() ? [obj()] : [];
    if (!selected.length) { notify("Select an object to duplicate"); return; }
    const copies = selected.map((item) => {
      const copy = structuredCloneSafe(item);
      copy.id = makeId(); copy.x += 20; copy.y += 20;
      if (copy.type === "image" && item.imageSrc) { copy.image = new Image(); copy.image.src = item.imageSrc; }
      doc().objects.push(copy);
      return copy.id;
    });
    state.selectedIds = copies;
    state.selectedId = copies.length === 1 ? copies[0] : null;
    saveHistory(); refresh(); notify("Object duplicated");
  }

  function structuredCloneSafe(value) {
    const copy = { ...value };
    if (value.points) copy.points = value.points.map((point) => ({ ...point }));
    if (value.vertices) copy.vertices = value.vertices.map((point) => ({ ...point }));
    return copy;
  }

  function deleteSelected() {
    const ids = state.selectedIds.length ? state.selectedIds : state.selectedId ? [state.selectedId] : [];
    if (!ids.length) { notify("Select an object to delete"); return; }
    doc().objects = doc().objects.filter((item) => !ids.includes(item.id));
    state.selectedId = null; state.selectedIds = []; saveHistory(); refresh(); notify("Object deleted");
  }

  function copySelected() {
    const selected = state.selectedIds.length ? doc().objects.filter((item) => state.selectedIds.includes(item.id)) : obj() ? [obj()] : [];
    if (!selected.length) return;
    state.clipboard = selected.map(structuredCloneSafe);
    notify("Copied to clipboard");
  }

  function pasteSelected() {
    if (!state.clipboard) { notify("Nothing to paste"); return; }
    const copies = (Array.isArray(state.clipboard) ? state.clipboard : [state.clipboard]).map((item) => {
      const copy = structuredCloneSafe(item);
      copy.id = makeId(); copy.x += 20; copy.y += 20; copy.layerId = doc().activeLayer;
      if (copy.type === "image" && item.imageSrc) { copy.image = new Image(); copy.image.src = item.imageSrc; }
      doc().objects.push(copy);
      return copy.id;
    });
    state.selectedIds = copies;
    state.selectedId = copies.length === 1 ? copies[0] : null;
    saveHistory(); refresh(); notify("Pasted");
  }

  function setZoom(next, clientX, clientY) {
    const old = state.zoom;
    state.zoom = Math.min(3, Math.max(.08, next));
    if (clientX != null) {
      const rect = stage.getBoundingClientRect();
      const x = clientX - rect.left, y = clientY - rect.top;
      state.panX = x - (x - state.panX) * state.zoom / old;
      state.panY = y - (y - state.panY) * state.zoom / old;
    }
    updateZoomLabel(); draw();
  }

  function setBackgroundType(value) {
    if (value === "image") {
      state.pendingBackgroundType = doc().backgroundType;
      doc().backgroundType = "image";
      $("backgroundImageInput").click();
      return;
    }
    doc().backgroundType = value;
    saveHistory(); draw();
  }

  function addImage(file, asBackground = false) {
    const restoreBackground = () => {
      if (asBackground) {
        doc().backgroundType = state.pendingBackgroundType || "solid";
        syncControls();
      }
    };
    if (!file || !/^image\/(png|jpeg)$/.test(file.type)) { restoreBackground(); alert("Please choose a PNG or JPEG image."); return; }
    const reader = new FileReader();
    reader.onerror = () => { restoreBackground(); alert("The selected image could not be read."); };
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => { restoreBackground(); alert("The selected image could not be loaded."); };
      image.onload = () => {
        if (asBackground) {
          doc().backgroundImage = image; doc().backgroundImageSrc = reader.result; doc().backgroundType = "image";
          saveHistory(); syncControls(); notify("Background image added");
        } else {
          const scale = Math.min(1, 500 / image.width, 500 / image.height);
          const item = { ...makeObject("image", { x: 80, y: 80 }), width: image.width * scale, height: image.height * scale, image, imageSrc: reader.result, fill: false };
          doc().objects.push(item); state.selectedId = item.id; saveHistory(); refresh(); notify("Image imported");
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function exportImage(type) {
    const current = doc();
    const output = document.createElement("canvas");
    output.width = current.width; output.height = current.height;
    const out = output.getContext("2d");
    if (current.backgroundType !== "transparent" || type === "jpeg") {
      out.fillStyle = current.background || "#ffffff";
      out.fillRect(0, 0, output.width, output.height);
    }
    if (current.backgroundType === "grid") {
      out.strokeStyle = "rgba(100,105,110,.12)"; out.lineWidth = 1;
      for (let x = 0; x <= output.width; x += 24) { out.beginPath(); out.moveTo(x, 0); out.lineTo(x, output.height); out.stroke(); }
      for (let y = 0; y <= output.height; y += 24) { out.beginPath(); out.moveTo(0, y); out.lineTo(output.width, y); out.stroke(); }
    } else if (current.backgroundType === "gradient") {
      const gradient = out.createLinearGradient(0, 0, output.width, output.height);
      gradient.addColorStop(0, current.background); gradient.addColorStop(1, mixColor(current.background, "#8d9c91", .28));
      out.fillStyle = gradient; out.fillRect(0, 0, output.width, output.height);
    } else if (current.backgroundType === "image" && current.backgroundImage?.complete) out.drawImage(current.backgroundImage, 0, 0, output.width, output.height);
    for (const item of activeObjects()) renderObject(out, item);
    const mime = type === "jpeg" ? "image/jpeg" : "image/png";
    output.toBlob((blob) => {
      if (!blob) { alert("Export failed. Try a smaller canvas."); return; }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${current.name.replace(/[^\w-]+/g, "-") || "sketchpad"}.${type === "jpeg" ? "jpg" : "png"}`;
      link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      current.dirty = false; setDirty(false); notify(`${type.toUpperCase()} downloaded`);
    }, mime, .94);
  }

  function saveProject() {
    const current = doc();
    const serializable = { version: 1, name: current.name, width: current.width, height: current.height,
      background: current.background, backgroundType: current.backgroundType, backgroundImageSrc: current.backgroundImageSrc || null,
      layers: current.layers, activeLayer: current.activeLayer, objects: current.objects.map((item) => {
        const copy = { ...item }; delete copy.image; return copy;
      }) };
    const blob = new Blob([JSON.stringify(serializable)], { type: "application/json" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob);
    link.download = `${current.name.replace(/[^\w-]+/g, "-") || "sketchpad"}.sketchpad.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    current.dirty = false; setDirty(false); notify("Editable project saved");
  }

  function openProjectFile(file) {
    const reader = new FileReader();
    reader.onerror = () => alert("The project file could not be read.");
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.objects) || !Array.isArray(data.layers) || !data.width || !data.height) throw new Error("Invalid project");
        const item = { ...data, id: makeId(), backgroundImage: null, dirty: false };
        delete item.version;
        if (data.backgroundImageSrc) {
          const image = new Image(); image.onload = () => draw(); image.src = data.backgroundImageSrc; item.backgroundImage = image;
        }
        item.objects.forEach((shape) => {
          if (shape.type === "image" && shape.imageSrc) { shape.image = new Image(); shape.image.src = shape.imageSrc; }
        });
        state.documents.push(item); state.activeId = item.id; state.selectedId = null; state.history = []; state.future = [];
        saveHistory(); item.dirty = false; setDirty(false); renderTabs(); syncControls(); fitCanvas(); notify("Project opened");
      } catch (error) { alert(`Could not open project: ${error.message}`); }
    };
    reader.readAsText(file);
  }

  function pointerUpdateProperty(field, value) {
    const item = obj();
    if (!item) return;
    const number = Number(value);
    if (!Number.isFinite(number)) return;
    item[field] = number;
    if (field === "rotation") $("rotationValue").value = `${Math.round(number)}°`;
    draw();
  }

  function handleKey(event) {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);
    if (event.code === "Space" && !typing) { state.spaceDown = true; stage.style.cursor = "grab"; event.preventDefault(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); event.shiftKey ? redo() : undo(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") { event.preventDefault(); redo(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a" && !typing) {
      event.preventDefault();
      state.selectedIds = doc().objects.map((item) => item.id);
      state.selectedId = null;
      notify(`${state.selectedIds.length} objects selected`);
      refresh(); return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c" && !typing) { event.preventDefault(); copySelected(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v" && !typing) {
      if (state.clipboard) { event.preventDefault(); pasteSelected(); }
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d" && !typing) { event.preventDefault(); duplicateSelected(); return; }
    if ((event.key === "Delete" || event.key === "Backspace") && !typing) { event.preventDefault(); deleteSelected(); return; }
    if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
    const shortcuts = { v: "select", h: "pan", p: "pen", e: "eraser", l: "line", r: "rectangle", o: "circle", t: "text", i: "eyedropper" };
    if (shortcuts[event.key.toLowerCase()]) setTool(shortcuts[event.key.toLowerCase()]);
    if (event.key === "Escape") { state.selectedId = null; refresh(); }
  }

  function wireEvents() {
    window.addEventListener("resize", resizeCanvas);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("dblclick", (event) => {
      const hit = hitTest(worldPoint(event.clientX, event.clientY));
      if (!hit || hit.type !== "text") return;
      const text = prompt("Edit text:", hit.text);
      if (text == null) return;
      hit.text = text;
      hit.width = Math.max(60, text.length * hit.fontSize * .58);
      hit.height = Math.max(hit.fontSize * 1.3, text.split("\n").length * hit.fontSize * 1.3);
      saveHistory(); refresh();
    });
    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      setZoom(state.zoom * (event.deltaY < 0 ? 1.1 : .9), event.clientX, event.clientY);
    }, { passive: false });
    document.querySelectorAll(".tool-button").forEach((button) => button.addEventListener("click", () => setTool(button.dataset.tool)));
    $("undoButton").addEventListener("click", undo); $("redoButton").addEventListener("click", redo);
    $("newTabButton").addEventListener("click", () => createDocument(`Untitled ${state.documents.length + 1}`));
    $("documentName").addEventListener("change", (event) => {
      doc().name = event.target.value.trim() || "Untitled design";
      event.target.value = doc().name;
      renderTabs(); saveHistory();
    });
    $("mobilePanelToggle").addEventListener("click", () => {
      const row = document.querySelector(".workspace-row");
      row.classList.toggle("inspector-open");
      $("mobilePanelToggle").textContent = row.classList.contains("inspector-open") ? "›" : "‹";
    });
    $("themeButton").addEventListener("click", () => { document.body.classList.toggle("dark"); $("themeButton").textContent = document.body.classList.contains("dark") ? "☀" : "☾"; });
    $("colorPicker").addEventListener("input", (event) => setColor(event.target.value));
    $("fillColor").addEventListener("input", (event) => { state.fillColor = event.target.value; $("fillSwatch").style.background = event.target.value; });
    $("fillEnabled").addEventListener("change", (event) => { state.fill = event.target.checked; });
    $("strokeWidth").addEventListener("change", (event) => { state.strokeWidth = Math.max(1, Math.min(80, Number(event.target.value) || 4)); event.target.value = state.strokeWidth; });
    $("eraserShape").addEventListener("change", (event) => { state.eraserShape = event.target.value; });
    $("brushStyle").addEventListener("change", (event) => { state.brushStyle = event.target.value; });
    $("backgroundType").addEventListener("change", (event) => setBackgroundType(event.target.value));
    $("backgroundColor").addEventListener("input", (event) => {
      doc().background = event.target.value; $("backgroundSwatch").style.background = event.target.value;
      $("backgroundHex").textContent = event.target.value.toUpperCase(); draw();
    });
    $("backgroundColor").addEventListener("change", saveHistory);
    $("objectFillColor").addEventListener("input", (event) => { state.fillColor = event.target.value; if (obj()) { obj().fillColor = event.target.value; obj().fill = true; draw(); } });
    $("objectFillColor").addEventListener("change", saveHistory);
    $("objectStrokeColor").addEventListener("input", (event) => { state.color = event.target.value; if (obj()) { obj().color = event.target.value; draw(); } });
    $("objectStrokeColor").addEventListener("change", saveHistory);
    $("objectStrokeWidth").addEventListener("change", (event) => {
      if (!obj()) return;
      obj().strokeWidth = Math.max(1, Math.min(80, Number(event.target.value) || 1));
      draw(); saveHistory();
    });
    $("fontFamily").addEventListener("change", (event) => { if (obj()?.type === "text") { obj().fontFamily = event.target.value; draw(); saveHistory(); } });
    $("fontSize").addEventListener("change", (event) => {
      if (obj()?.type !== "text") return;
      obj().fontSize = Math.max(8, Math.min(240, Number(event.target.value) || 32));
      obj().width = Math.max(60, obj().text.length * obj().fontSize * .58);
      obj().height = Math.max(obj().fontSize * 1.3, obj().text.split("\n").length * obj().fontSize * 1.3);
      draw(); saveHistory();
    });
    $("editTextButton").addEventListener("click", () => {
      if (obj()?.type !== "text") return;
      const text = prompt("Edit text:", obj().text);
      if (text == null) return;
      obj().text = text; obj().width = Math.max(60, text.length * obj().fontSize * .58);
      obj().height = Math.max(obj().fontSize * 1.3, text.split("\n").length * obj().fontSize * 1.3);
      saveHistory(); refresh();
    });
    $("propRotation").addEventListener("input", (event) => pointerUpdateProperty("rotation", event.target.value));
    $("propRotation").addEventListener("change", saveHistory);
    [["propX","x"],["propY","y"],["propW","width"],["propH","height"]].forEach(([id, field]) => {
      $(id).addEventListener("change", (event) => { pointerUpdateProperty(field, event.target.value); saveHistory(); });
    });
    $("gridButton").addEventListener("click", toggleGrid); $("gridToggle").addEventListener("change", toggleGrid);
    $("rulerButton").addEventListener("click", toggleRulers); $("rulerToggle").addEventListener("change", toggleRulers);
    $("fitButton").addEventListener("click", fitCanvas);
    $("zoomInButton").addEventListener("click", () => setZoom(state.zoom * 1.15));
    $("zoomOutButton").addEventListener("click", () => setZoom(state.zoom / 1.15));
    $("zoomResetButton").addEventListener("click", () => { state.zoom = 1; state.panX = (stage.clientWidth - doc().width) / 2; state.panY = (stage.clientHeight - doc().height) / 2; updateZoomLabel(); draw(); });
    $("presetButton").addEventListener("click", () => togglePopover("presetMenu", $("presetButton")));
    $("exportButton").addEventListener("click", () => togglePopover("exportMenu", $("exportButton")));
    $("presetMenu").addEventListener("click", (event) => {
      const button = event.target.closest("[data-preset]"); if (!button) return;
      const sizes = { A4:[2480,3508], Square:[1200,1200], Landscape:[1600,900], Portrait:[900,1200] };
      doc().width = sizes[button.dataset.preset][0]; doc().height = sizes[button.dataset.preset][1];
      $("presetMenu").classList.add("hidden"); saveHistory(); fitCanvas(); notify(`${button.dataset.preset} canvas selected`);
    });
    $("exportMenu").addEventListener("click", (event) => {
      const action = event.target.closest("[data-export]")?.dataset.export; if (!action) return;
      $("exportMenu").classList.add("hidden");
      if (action === "png" || action === "jpeg") exportImage(action);
      if (action === "project") saveProject();
      if (action === "open") $("projectInput").click();
    });
    $("importButton").addEventListener("click", () => $("imageInput").click());
    $("imageInput").addEventListener("change", (event) => { if (event.target.files[0]) addImage(event.target.files[0]); event.target.value = ""; });
    $("backgroundImageInput").addEventListener("change", (event) => {
      const file = event.target.files[0];
      if (file) addImage(file, true);
      else { doc().backgroundType = state.pendingBackgroundType || "solid"; syncControls(); }
      event.target.value = "";
    });
    $("projectInput").addEventListener("change", (event) => { if (event.target.files[0]) openProjectFile(event.target.files[0]); event.target.value = ""; });
    $("duplicateButton").addEventListener("click", duplicateSelected); $("deleteButton").addEventListener("click", deleteSelected);
    $("addLayerButton").addEventListener("click", () => {
      const layer = { id: makeId(), name: `Layer ${doc().layers.length + 1}`, visible: true };
      doc().layers.push(layer); doc().activeLayer = layer.id; saveHistory(); renderLayers(); notify("Layer added");
    });
    document.querySelectorAll(".panel-tab").forEach((button) => button.addEventListener("click", () => {
      document.querySelectorAll(".panel-tab").forEach((tab) => tab.classList.toggle("active", tab === button));
      $("designPanel").classList.toggle("hidden", button.dataset.panel !== "design");
      $("layersPanel").classList.toggle("hidden", button.dataset.panel !== "layers");
      if (window.innerWidth <= 680) document.querySelector(".workspace-row").classList.add("inspector-open");
    }));
    document.querySelectorAll(".palette-swatch").forEach((button) => button.addEventListener("click", () => setColor(button.dataset.color)));
    $("recentColorsButton").addEventListener("click", () => {
      const container = $("paletteSwatches"); container.innerHTML = "";
      (state.recentColors.length ? state.recentColors : ["#202124"]).forEach((color) => {
        const button = document.createElement("button"); button.className = "palette-swatch"; button.style.setProperty("--swatch", color);
        button.title = color; button.addEventListener("click", () => setColor(color)); container.append(button);
      });
    });
    $("shapeMenu").addEventListener("click", (event) => {
      const button = event.target.closest("[data-shape]"); if (!button) return;
      state.tool = "custom"; state.customShape = button.dataset.shape; $("shapeMenu").classList.add("hidden");
      document.querySelectorAll(".tool-button").forEach((item) => item.classList.toggle("active", item.dataset.tool === "shapes"));
      notify(`${button.querySelector("span").textContent} selected — drag on canvas`);
    });
    $("topRuler").addEventListener("dblclick", () => { state.panX = stage.clientWidth / 2; state.panY = stage.clientHeight / 2; draw(); });
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", (event) => { if (event.code === "Space") { state.spaceDown = false; stage.style.cursor = state.tool === "select" ? "default" : "crosshair"; } });
    window.addEventListener("paste", (event) => {
      const imageItem = [...event.clipboardData.items].find((item) => item.type.startsWith("image/"));
      if (imageItem) { const file = imageItem.getAsFile(); if (file) addImage(file); return; }
      if (state.clipboard && !(["INPUT", "TEXTAREA"].includes(document.activeElement.tagName))) { event.preventDefault(); pasteSelected(); }
    });
    window.addEventListener("beforeunload", (event) => {
      if (state.documents.some((item) => item.dirty)) { event.preventDefault(); event.returnValue = ""; }
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#presetButton") && !event.target.closest("#presetMenu")) $("presetMenu").classList.add("hidden");
      if (!event.target.closest("#exportButton") && !event.target.closest("#exportMenu")) $("exportMenu").classList.add("hidden");
      if (window.innerWidth <= 680 && !event.target.closest(".inspector") && !event.target.closest(".panel-tab") &&
        !event.target.closest(".mobile-panel-toggle")) document.querySelector(".workspace-row").classList.remove("inspector-open");
    });
  }

  function togglePopover(id, anchor) {
    const target = $(id);
    const opening = target.classList.contains("hidden");
    $("presetMenu").classList.add("hidden"); $("exportMenu").classList.add("hidden");
    if (opening) {
      const rect = anchor.getBoundingClientRect();
      target.style.top = `${rect.bottom + 5}px`;
      target.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
      target.classList.remove("hidden");
    }
  }
  function toggleGrid() { state.grid = $("gridToggle").checked = !state.grid; $("gridButton").style.color = state.grid ? "var(--ink)" : ""; draw(); }
  function toggleRulers() { state.rulers = $("rulerToggle").checked = !state.rulers; $("rulerButton").style.color = state.rulers ? "var(--ink)" : ""; draw(); }

  function runSelfChecks() {
    const checks = [
      () => { const points = polygonPoints(100, 100, 6, 1); return points.length === 6 && points.every((point) => Number.isFinite(point.x)); },
      () => { const rect = normalizeRect({ x: 10, y: 10 }, { x: -5, y: 20 }); return rect.x === -5 && rect.width === 15 && rect.height === 10; },
      () => { const item = { type: "rectangle", x: 10, y: 20, width: 30, height: 40, rotation: 0 }; return pointNearObject({ x: 15, y: 25 }, item, 0) && !pointNearObject({ x: 80, y: 80 }, item, 0); }
    ];
    const failed = checks.findIndex((check) => !check());
    if (failed >= 0) console.error(`SketchPad self-check ${failed + 1} failed`);
  }

  wireEvents();
  createDocument();
  runSelfChecks();
})();
```

## OUTPUT

![Smiley SketchPad](screenshots/Smiley.png)

*Smiley SketchPad*

## RESULT
Thus, the Smiley drawing application using HTML5 Canvas graphics is successfully implemented and executed.
