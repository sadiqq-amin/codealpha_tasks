import { useRef, useEffect, useState, useCallback } from "react";

// A shared whiteboard using HTML Canvas
// Both users in a call can draw on it in real time via socket events
const Whiteboard = ({ roomId, socket }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState("#ffffff");
  const [penSize, setPenSize] = useState(4);
  const [tool, setTool] = useState("pen"); // "pen" or "eraser"
  const lastPoint = useRef(null);

  // Initialize the canvas with a dark background
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Listen for drawing data sent by the other user
  useEffect(() => {
    if (!socket) return;

    const handleRemoteDraw = (data) => {
      if (data.roomId !== roomId) return;
      drawStroke(data.x0, data.y0, data.x1, data.y1, data.color, data.size);
    };

    const handleRemoteClear = (data) => {
      if (data.roomId !== roomId) return;
      clearCanvas(false); // clear without emitting another socket event
    };

    socket.on("whiteboard-draw", handleRemoteDraw);
    socket.on("whiteboard-clear", handleRemoteClear);

    return () => {
      socket.off("whiteboard-draw", handleRemoteDraw);
      socket.off("whiteboard-clear", handleRemoteClear);
    };
  }, [socket, roomId]);

  // Draw a line segment on the canvas
  const drawStroke = (x0, y0, x1, y1, color, size) => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };

  // Get cursor/touch position relative to the canvas
  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches?.[0];
    const clientX = touch?.clientX ?? e.clientX;
    const clientY = touch?.clientY ?? e.clientY;
    // Scale for high-DPI displays
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    lastPoint.current = getPos(e);
  };

  const draw = (e) => {
    if (!isDrawing || !lastPoint.current) return;
    e.preventDefault();

    const currentPos = getPos(e);
    const color = tool === "eraser" ? "#1e293b" : penColor;
    const size = tool === "eraser" ? penSize * 4 : penSize;

    drawStroke(lastPoint.current.x, lastPoint.current.y, currentPos.x, currentPos.y, color, size);

    // Send this stroke to the other user
    socket?.emit("whiteboard-draw", {
      roomId,
      color,
      size,
      x0: lastPoint.current.x,
      y0: lastPoint.current.y,
      x1: currentPos.x,
      y1: currentPos.y,
    });

    lastPoint.current = currentPos;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    lastPoint.current = null;
  };

  const clearCanvas = (emit = true) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (emit) socket?.emit("whiteboard-clear", { roomId });
  };

  const colorOptions = [
    "#ffffff", "#f87171", "#fb923c", "#facc15",
    "#4ade80", "#60a5fa", "#a78bfa", "#f472b6",
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-2 bg-slate-800 border-b border-slate-700 flex-wrap">
        {/* Color swatches */}
        <div className="flex items-center gap-1.5">
          {colorOptions.map((c) => (
            <button
              key={c}
              onClick={() => { setPenColor(c); setTool("pen"); }}
              title={c}
              className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${
                penColor === c && tool === "pen"
                  ? "border-white scale-125"
                  : "border-slate-600"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-slate-600" />

        {/* Eraser button */}
        <button
          onClick={() => setTool(tool === "eraser" ? "pen" : "eraser")}
          title="Eraser"
          className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
            tool === "eraser"
              ? "bg-purple-600 text-white"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          ⌫ Erase
        </button>

        {/* Brush size */}
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-xs text-slate-500">{penSize}px</span>
          <input
            type="range"
            min="1"
            max="20"
            value={penSize}
            onChange={(e) => setPenSize(Number(e.target.value))}
            className="w-16 accent-purple-500"
          />
        </div>

        {/* Clear button */}
        <button
          onClick={() => clearCanvas(true)}
          className="px-2 py-1 bg-red-600/80 hover:bg-red-500 rounded-lg text-xs text-white font-medium transition-colors"
        >
          Clear
        </button>
      </div>

      {/* Canvas area */}
      <div className="flex-1 overflow-hidden relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full cursor-crosshair touch-none"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>
    </div>
  );
};

export default Whiteboard;
