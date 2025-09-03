import React from "react";
import "./App.css";
import Mycanvas, { MycavasHandles } from "./components/Mycanvas";

export default function App() {
  const [colorPincel, setColorPincel] = React.useState<string>("#ff0000");
  const [tamanoPincel, setTamanoPincel] = React.useState<number>(5);
  const [usarGoma, setUsarGoma] = React.useState<boolean>(false);
  const canvasRef = React.useRef<MycavasHandles>(null);

  const onPickColor = (e: React.ChangeEvent<HTMLInputElement>) => {
    setColorPincel(e.target.value);
    // Si estaba la goma, al elegir color volvemos al pincel
    setUsarGoma(false);
  };

  const onImportImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await canvasRef.current?.importImage(file); 
    e.target.value = ""; 
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Mini Paint</h1>
      </header>

      <main className="container">
        <section className="toolbar card">
          <div className="field">
            <label>Color del pincel</label>
            <input type="color" value={colorPincel} onChange={onPickColor} />
          </div>

          <div className="field">
            <label>Tamaño</label>
            <input
              type="number"
              value={tamanoPincel}
              min={1}
              max={60}
              onChange={(e) => setTamanoPincel(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label>Imagen</label>
            <input type="file" accept="image/*" onChange={onImportImage} />
          </div>

          <div className="actions">
            <button
              className={!usarGoma ? "btn primary" : "btn"}
              onClick={() => setUsarGoma(false)}
            >
              ✏️ Pincel
            </button>
            <button
              className={usarGoma ? "btn danger" : "btn"}
              onClick={() => setUsarGoma(true)}
            >
              🩹 Goma
            </button>
            <button
              className="btn outline"
              onClick={() => canvasRef.current?.clear()}
            >
              🧹 Borrar todo
            </button>
          </div>
        </section>

        <section className="card canvas-wrap">
          <Mycanvas
            ref={canvasRef}
            colorPincel={colorPincel}
            tamanoPincel={tamanoPincel}
            usarGoma={usarGoma}
            bgColor="#ffffff"
          />
        </section>
      </main>
    </div>
  );
}
