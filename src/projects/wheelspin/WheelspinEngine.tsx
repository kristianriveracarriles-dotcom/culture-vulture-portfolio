import {
  Alignment,
  EventType,
  Fit,
  Layout,
  RiveEventPayload,
  RuntimeLoader,
  useRive,
  useViewModelInstanceNumber,
  useViewModelInstanceEnum,
  useViewModelInstanceString,
} from "@rive-app/react-webgl2";
import riveWasmUrl from "@rive-app/webgl2/rive.wasm?url";
import { useEffect, useState, useRef, useMemo } from "react";
import { riveAssetLoaderHandler } from "./utils";

// Serve the WebGL2 WASM runtime locally from Vite instead of external unpkg/jsdelivr CDNs
RuntimeLoader.setWasmUrl(riveWasmUrl);
RuntimeLoader.setWasmFallbackUrl(riveWasmUrl);

const STATE_MACHINE_NAME = "State Machine 1";
const ASSET_PATH = "/assets/rive/";
const SPIN_OUTCOME_DELAY_MS = 300;

interface Skin {
  id: string;
  name: string;
  file: string;
}

interface WheelConfig {
  title: string;
  description: string;
  outcomeIndex: number;
  slices: string[];
}

const SKINS: Skin[] = [
  { id: "latam", name: "LATAM", file: "wheelspin_latam.riv" },
  { id: "usa", name: "USA", file: "wheelspin_usa.riv" },
  { id: "canada", name: "Canada", file: "wheelspin_canada.riv" },
  { id: "ll", name: "LL (Scripted)", file: "wheelspin_ll.riv" },
  { id: "vip", name: "VIP (Scripted)", file: "wheelspin_vip.riv" },
];

const DEFAULT_SLICES = [
  "$10", "$2", "$5", "$2", "$10", "$2", 
  "$5", "$2", "$25", "$2", "$10", "$2"
];

const MainVM = {
  resultSliceNumber: "resultSliceNumber",
  title: "title",
  prize: "prize",
  description: "description",
};

const spinEventName = "Spin";

const RIVE_LAYOUT = new Layout({ fit: Fit.Contain, alignment: Alignment.Center });

function RiveWheelContent({ skin, config }: { skin: Skin; config: WheelConfig }) {
  const configRef = useRef(config);
  configRef.current = config;
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "error">("loading");

  const { rive, RiveComponent } = useRive({
    src: `${ASSET_PATH}${skin.file}`,
    artboard: "Wheelspin Main",
    stateMachines: STATE_MACHINE_NAME,
    layout: RIVE_LAYOUT,
    autoplay: true,
    autoBind: true,
    assetLoader: riveAssetLoaderHandler,
    onLoad: () => setLoadStatus("ready"),
    onLoadError: (e) => {
      console.error(`[Rive Error] Failed to load ${skin.name}:`, e);
      setLoadStatus("error");
    },
  });

  const mainInstance = rive?.viewModelInstance;

  const { setValue: setResultSliceNumber } = useViewModelInstanceNumber(MainVM.resultSliceNumber, mainInstance);
  const { setValue: setBrand } = useViewModelInstanceEnum("property of logoDynamic/brands", mainInstance);
  const { setValue: setResultTitle } = useViewModelInstanceString(MainVM.title, mainInstance);
  const { setValue: setResultPrize } = useViewModelInstanceString(MainVM.prize, mainInstance);
  const { setValue: setResultPrize2 } = useViewModelInstanceString("resultPrize", mainInstance); // Fallback for some skins
  const { setValue: setResultDescription } = useViewModelInstanceString(MainVM.description, mainInstance);
  const { setValue: setButtonText } = useViewModelInstanceString("spinButton/buttonText", mainInstance);
  
  const s1 = useViewModelInstanceString("wheelspin/slice1/sliceText", mainInstance).setValue;
  const s2 = useViewModelInstanceString("wheelspin/slice2/sliceText", mainInstance).setValue;
  const s3 = useViewModelInstanceString("wheelspin/slice3/sliceText", mainInstance).setValue;
  const s4 = useViewModelInstanceString("wheelspin/slice4/sliceText", mainInstance).setValue;
  const s5 = useViewModelInstanceString("wheelspin/slice5/sliceText", mainInstance).setValue;
  const s6 = useViewModelInstanceString("wheelspin/slice6/sliceText", mainInstance).setValue;
  const s7 = useViewModelInstanceString("wheelspin/slice7/sliceText", mainInstance).setValue;
  const s8 = useViewModelInstanceString("wheelspin/slice8/sliceText", mainInstance).setValue;
  const s9 = useViewModelInstanceString("wheelspin/slice9/sliceText", mainInstance).setValue;
  const s10 = useViewModelInstanceString("wheelspin/slice10/sliceText", mainInstance).setValue;
  const s11 = useViewModelInstanceString("wheelspin/slice11/sliceText", mainInstance).setValue;
  const s12 = useViewModelInstanceString("wheelspin/slice12/sliceText", mainInstance).setValue;

  const sSetters = useMemo(
    () => [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12],
    [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12]
  );

  // Sync with Props
  useEffect(() => {
    if (rive && mainInstance) {
      sSetters.forEach((setter, idx) => {
        if (typeof setter === 'function' && config.slices[idx]) 
          setter(config.slices[idx]);
      });
      
      if (typeof setBrand === 'function') setBrand("betRivers");
      if (typeof setButtonText === 'function') setButtonText("Spin_now");
      if (typeof setResultTitle === 'function') setResultTitle(config.title);
      if (typeof setResultDescription === 'function') setResultDescription(config.description);
    }
  }, [
    rive,
    mainInstance,
    skin,
    config,
    sSetters,
    setBrand,
    setButtonText,
    setResultTitle,
    setResultDescription,
  ]);

  // Handle Spin Event
  useEffect(() => {
    if (!rive) return;

    const handleRiveEvent = (e: { data?: unknown }) => {
      if (e.data && typeof e.data === "object") {
        const { name } = e.data as RiveEventPayload;
        if (name === spinEventName && setResultSliceNumber) {
          setResultSliceNumber(0);
          setTimeout(() => {
            setResultSliceNumber(configRef.current.outcomeIndex + 1);
            if (setResultPrize) setResultPrize(configRef.current.slices[configRef.current.outcomeIndex]);
            if (setResultPrize2) setResultPrize2(configRef.current.slices[configRef.current.outcomeIndex]);
          }, SPIN_OUTCOME_DELAY_MS);
        }
      }
    };

    rive.on(EventType.RiveEvent, handleRiveEvent);
    return () => rive.off(EventType.RiveEvent, handleRiveEvent);
  }, [rive, setResultSliceNumber, setResultPrize, setResultPrize2]);

  return (
    <>
      <RiveComponent />
      {loadStatus !== "ready" && (
        <div className={`rive-status rive-status--${loadStatus}`} role="status">
          {loadStatus === "loading"
            ? `LOADING ${skin.name.toUpperCase()}...`
            : `FAILED TO LOAD ${skin.file}`}
        </div>
      )}
    </>
  );
}

export function LogicPanel({ 
  config, 
  setConfig, 
  isOpen, 
  setIsOpen 
}: { 
  config: WheelConfig; 
  setConfig: (c: WheelConfig) => void; 
  isOpen: boolean;
  setIsOpen: (o: boolean) => void;
}) {
  const handleSliceChange = (idx: number, val: string) => {
    const sanitizedVal = val.slice(0, 15);
    const newSlices = [...config.slices];
    newSlices[idx] = sanitizedVal;
    setConfig({ ...config, slices: newSlices });
  };

  return (
    <div className={`logic-panel-container ${isOpen ? "open" : ""}`}>
      <div className="logic-display">
        <button type="button" className="close-panel-btn" onClick={() => setIsOpen(false)}>
          [CLOSE_PANEL]
        </button>
        <h2 className="category-label">&gt; LOGIC_CUSTOMIZER</h2>

        <div className="logic-section">
          <div className="logic-item">
            <span className="logic-label">TITLE:</span>
            <input
              className="logic-value logic-value--text"
              value={config.title}
              maxLength={50}
              onChange={(e) => setConfig({ ...config, title: e.target.value.slice(0, 50) })}
            />
          </div>

          <div className="logic-item">
            <span className="logic-label">OUTCOME (1-12):</span>
            <input
              className="logic-value logic-value--number"
              type="number"
              min="1"
              max="12"
              value={config.outcomeIndex + 1}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (!isNaN(val) && val >= 1 && val <= 12) {
                  setConfig({ ...config, outcomeIndex: val - 1 });
                }
              }}
            />
          </div>

          <div className="logic-item logic-item--stacked">
            <span className="logic-label">SLICE_VALUES:</span>
            <div className="logic-slice-grid">
              {config.slices.map((s, i) => (
                <input
                  key={i}
                  className="logic-slice-input"
                  maxLength={15}
                  value={s}
                  onChange={(e) => handleSliceChange(i, e.target.value)}
                  placeholder={`S${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="status-box">
          SKIN_CONTROL_ACTIVE: TRUE
        </div>
      </div>
    </div>
  );
}

export default function WheelspinEngine() {
  const [currentSkin, setCurrentSkin] = useState(SKINS[0]);
  const [config, setConfig] = useState<WheelConfig>({
    title: "WHEELSPIN_ENGINE",
    description: "Real-time logic override active.",
    outcomeIndex: 2,
    slices: [...DEFAULT_SLICES]
  });
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  return (
    <div className="case-study-grid">
      <button
        type="button"
        className="fab-logic-toggle"
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        aria-label="Toggle Logic Panel"
        aria-expanded={isPanelOpen}
      >
        ⚙️
      </button>
      <div className="rive-portal">
        <div className="skin-selector" role="group" aria-label="Wheelspin skin selector">
          {SKINS.map((skin) => (
            <button
              key={skin.id}
              type="button"
              className={`skin-btn ${currentSkin.id === skin.id ? "skin-btn--active" : ""}`}
              aria-pressed={currentSkin.id === skin.id}
              onClick={() => setCurrentSkin(skin)}
            >
              {skin.name}
            </button>
          ))}
        </div>
        <div className="rive-stage">
          <RiveWheelContent key={currentSkin.id} skin={currentSkin} config={config} />
        </div>
      </div>

      <LogicPanel
        config={config}
        setConfig={setConfig}
        isOpen={isPanelOpen}
        setIsOpen={setIsPanelOpen}
      />
    </div>
  );
}
