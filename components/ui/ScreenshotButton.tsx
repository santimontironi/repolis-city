"use client";

type ScreenshotButtonProps = {
  fileName: string; // sin extensión
};

// Descarga la vista actual de la ciudad como PNG.
export default function ScreenshotButton({ fileName }: ScreenshotButtonProps) {
  function download() {
    // La vista de la ciudad tiene un solo <canvas>: el de la escena.
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `${fileName}.png`;
    link.click();
  }

  return (
    <button
      type="button"
      onClick={download}
      aria-label="Descargar captura"
      title="Descargar captura"
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md bg-white text-lg text-dominant transition-colors duration-150 hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
    >
      <i className="bi bi-camera" aria-hidden="true" />
    </button>
  );
}
