import { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { Maximize2, Minimize2, RotateCcw, Box, Eye } from 'lucide-react';
import './LabGraphEngine.css';

/**
 * LabGraphEngine
 * Shared, high-performance Plotly 2D/3D graph engine for AI Laboratory.
 * Supports zoom, pan, hover tooltips, click-to-add/drag points, and 2D/3D projection switching.
 */
export default function LabGraphEngine({
  chartId = 'lab-chart-canvas',
  data = [],
  layout = {},
  config = {},
  is3D = false,
  onToggle3D = null,
  onPointClick = null,
  onPointDrag = null,
  height = '480px',
  isFullscreen = false,
  onToggleFullscreen = null,
}) {
  const containerRef = useRef(null);
  const [internal3D, setInternal3D] = useState(is3D);

  const activeIs3D = onToggle3D ? is3D : internal3D;

  const mergedLayout = {
    autosize: true,
    height: isFullscreen ? window.innerHeight - 100 : undefined,
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: {
      family: 'JetBrains Mono, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace',
      color: '#94A3B8',
      size: 11,
    },
    margin: { l: 50, r: 30, t: 30, b: 50 },
    hovermode: 'closest',
    hoverlabel: {
      bgcolor: '#0B1F42',
      bordercolor: '#38BDF8',
      font: { color: '#F8FAFC', size: 12 },
    },
    xaxis: {
      gridcolor: '#1E293B',
      zerolinecolor: '#334155',
      linecolor: '#1E293B',
      tickcolor: '#1E293B',
      color: '#94A3B8',
      ...layout.xaxis,
    },
    yaxis: {
      gridcolor: '#1E293B',
      zerolinecolor: '#334155',
      linecolor: '#1E293B',
      tickcolor: '#1E293B',
      color: '#94A3B8',
      ...layout.yaxis,
    },
    ...(activeIs3D || layout.scene
      ? {
          scene: {
            xaxis: { gridcolor: '#1E293B', zerolinecolor: '#334155', color: '#94A3B8' },
            yaxis: { gridcolor: '#1E293B', zerolinecolor: '#334155', color: '#94A3B8' },
            zaxis: { gridcolor: '#1E293B', zerolinecolor: '#334155', color: '#94A3B8' },
            camera: { eye: { x: 1.5, y: 1.5, z: 1.2 } },
            ...layout.scene,
          },
        }
      : {}),
    showlegend: layout.showlegend !== undefined ? layout.showlegend : true,
    legend: {
      font: { color: '#F8FAFC', size: 10 },
      bgcolor: 'rgba(3, 4, 10, 0.75)',
      bordercolor: '#1E293B',
      borderwidth: 1,
      ...layout.legend,
    },
    ...layout,
  };

  const mergedConfig = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['lasso2d'],
    toImageButtonOptions: {
      format: 'png',
      filename: 'ai_lab_experiment_chart',
      scale: 2,
    },
    ...config,
  };

  useEffect(() => {
    if (!containerRef.current || !data) return;

    try {
      Plotly.react(containerRef.current, data, mergedLayout, mergedConfig);
    } catch (plotErr) {
      console.warn('Plotly.react error in LabGraphEngine:', plotErr);
    }

    const el = containerRef.current;

    // Handle point click events
    if (onPointClick && el.on) {
      el.on('plotly_click', (eventData) => {
        if (eventData && eventData.points && eventData.points.length > 0) {
          const pt = eventData.points[0];
          onPointClick({ x: pt.x, y: pt.y, pointIndex: pt.pointIndex });
        }
      });
    }

    // Resize on window resize
    const handleResize = () => {
      if (containerRef.current) {
        Plotly.Plots.resize(containerRef.current);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current) {
        Plotly.purge(containerRef.current);
      }
    };
  }, [data, layout, activeIs3D, isFullscreen]);

  const handleResetAxes = () => {
    if (containerRef.current) {
      Plotly.relayout(containerRef.current, {
        'xaxis.autorange': true,
        'yaxis.autorange': true,
      });
    }
  };

  return (
    <div
      className={`lab-graph-engine-wrapper ${isFullscreen ? 'lab-graph-engine--fullscreen' : ''}`}
      style={{ height: isFullscreen ? '100vh' : height }}
    >
      {/* Chart Overlay Controls */}
      <div className="lab-graph-toolbar">
        {onToggle3D && (
          <button
            type="button"
            className={`lab-graph-tool-btn ${activeIs3D ? 'lab-graph-tool-btn--active' : ''}`}
            onClick={() => {
              if (onToggle3D) onToggle3D(!activeIs3D);
              else setInternal3D(!activeIs3D);
            }}
            title={activeIs3D ? 'Switch to 2D Projection' : 'Switch to 3D Space'}
          >
            <Box size={14} />
            <span>{activeIs3D ? '3D View' : '2D View'}</span>
          </button>
        )}

        <button
          type="button"
          className="lab-graph-tool-btn"
          onClick={handleResetAxes}
          title="Reset Zoom & Pan"
        >
          <RotateCcw size={13} />
          <span>Reset Zoom</span>
        </button>

        {onToggleFullscreen && (
          <button
            type="button"
            className="lab-graph-tool-btn"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Graph'}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>
        )}
      </div>

      {/* Plotly Canvas Container */}
      <div id={chartId} ref={containerRef} className="lab-graph-canvas" />
    </div>
  );
}
