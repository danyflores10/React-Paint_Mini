import React, {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
} from "react";

export interface MycavasHandles {
  clear: () => void;
  importImage: (file: File) => Promise<void>;
}

interface MycavasProps {
  colorPincel: string;
  tamanoPincel: number;
  usarGoma: boolean;
  bgColor?: string;
}

const Mycavas = forwardRef<MycavasHandles, MycavasProps>(function Mycavas(
  { colorPincel, tamanoPincel, usarGoma, bgColor = "#ffffff" },
  ref
) {
  const refCanvas = useRef<HTMLCanvasElement | null>(null);
  const [estaDibujando, setEstaDibujando] = useState(false);
  const logicalW = 950;
  const logicalH = 540;

  // Init canvas
  useEffect(() => {
    const canvas = refCanvas.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    canvas.style.width = `${logicalW}px`;
    canvas.style.height = `${logicalH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, logicalW, logicalH);
  }, [bgColor]);

  // Métodos expuestos
  useImperativeHandle(ref, () => ({
    clear() {
      const canvas = refCanvas.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      // repintar fondo
      const dpr = window.devicePixelRatio || 1;
      const ctx2 = canvas.getContext("2d");
      if (!ctx2) return;
      ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2.fillStyle = bgColor;
      ctx2.fillRect(0, 0, logicalW, logicalH);
    },

    async importImage(file: File) {
      const url = URL.createObjectURL(file);
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = refCanvas.current!;
          const ctx = canvas.getContext("2d")!;
          // calcular ajuste (contain)
          const scale = Math.min(
            logicalW / img.width,
            logicalH / img.height
          );
          const dw = img.width * scale;
          const dh = img.height * scale;
          const dx = (logicalW - dw) / 2;
          const dy = (logicalH - dh) / 2;
          ctx.drawImage(img, dx, dy, dw, dh);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.src = url;
      });
    },
  }));

  const setStrokeStyle = (ctx: CanvasRenderingContext2D) => {
    // Siempre aplicar el estilo actual para reflejar cambios al vuelo
    ctx.strokeStyle = usarGoma ? bgColor : colorPincel;
    ctx.lineWidth = usarGoma ? Math.max(6, tamanoPincel * 2) : tamanoPincel;
  };

  const iniciarDibujo = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = refCanvas.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setStrokeStyle(ctx);
    setEstaDibujando(true);
  };

  const dibujar = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!estaDibujando) return;
    const canvas = refCanvas.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setStrokeStyle(ctx); // ← asegura color/tamaño actualizados en cada movimiento
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const detenerDibujo = () => setEstaDibujando(false);

  return (
    <canvas
      ref={refCanvas}
      className={`canvas ${usarGoma ? "eraser-cursor" : "pen-cursor"}`}
      onMouseDown={iniciarDibujo}
      onMouseMove={dibujar}
      onMouseUp={detenerDibujo}
      onMouseLeave={detenerDibujo}
    />
  );
});

export default Mycavas;
