import React, { useState, useEffect, useRef } from 'react';
import { Save, RefreshCw, Cpu, Zap } from 'lucide-react';
import { DIODE_PROPS } from '../utils/variants';

const SimulatorSection = ({ measurements, setMeasurements, variant }) => {
  const [config, setConfig] = useState({
    type: 'half',
    u2: variant?.u2 || 12,
    rh: 500,
    c: 100,
    useFilter: false,
    diodeType: variant?.diodeType || 'Silicon'
  });

  // Reset local config ONLY when the variant ID actually changes
  useEffect(() => {
    if (variant) {
      setConfig(prev => ({
        ...prev,
        u2: variant.u2,
        diodeType: variant.diodeType,
        rh: 500, // Reset to default on variant change
        useFilter: false
      }));
    }
  }, [variant?.id]); // Strictly on ID change

  const [voltsPerDiv, setVoltsPerDiv] = useState(5);
  const [isStabilizing, setIsStabilizing] = useState(false);

  const diode = DIODE_PROPS[config.diodeType] || DIODE_PROPS['Silicon'];
  const canvasRef = useRef(null);

  // Math engine with diode drop and transformer resistance
  const calculateValues = () => {
    try {
      const f = 50; 
      const um2 = (config.u2 || 0) * Math.sqrt(2);
      const vf = diode?.vf || 0.7;
      
      // Artificial boost to Rtr for better visualization of the slope
      const rTr = (variant?.rTr || 0) * 5; 
      
      let ud0 = 0; 
      if (config.type === 'half') {
        ud0 = 0.45 * Math.max(0, config.u2 - vf);
      } else {
        ud0 = 0.9 * Math.max(0, config.u2 - 2 * vf);
      }

      // Load regulation (the drop depends on Ih)
      // Iterative or simplified: Ud = Ud0 - Ih*Rtr
      // Ih = Ud / Rh -> Ud = Ud0 - (Ud/Rh)*Rtr -> Ud(1 + Rtr/Rh) = Ud0 -> Ud = Ud0 / (1 + Rtr/Rh)
      const rhVal = Math.max(1, config.rh);
      let ud_regulated = ud0 / (1 + rTr / rhVal);

      if (config.useFilter && config.c > 0) {
        const drops = config.type === 'half' ? vf : 2 * vf;
        const peak = Math.max(0, um2 - drops);
        const cVal = Math.max(1e-9, config.c * 1e-6);
        // Ripple factor effect on average Ud
        const ripple = 1 / (2 * Math.sqrt(3) * f * rhVal * cVal);
        ud_regulated = peak * (1 - 0.5 * ripple); 
        // Apply regulation even with filter
        ud_regulated = ud_regulated / (1 + rTr / rhVal);
      }

      const ih = ud_regulated / rhVal;

      return { 
        ud: isNaN(ud_regulated) ? 0 : ud_regulated, 
        ih: isNaN(ih) ? 0 : ih, 
        um2: isNaN(um2) ? 0 : um2 
      };
    } catch (e) {
      return { ud: 0, ih: 0, um2: 0 };
    }
  };

  const values = calculateValues();

  // Oscilloscope drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    
    let animationFrame;
    let offset = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      
      // Draw Grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      const step = 40; // Pixels per division
      for(let i=0; i<w; i+=step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      }
      for(let i=0; i<h; i+=step) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }

      // Draw Waveform
      ctx.beginPath();
      ctx.strokeStyle = '#3fb950';
      ctx.lineWidth = 3;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#3fb950';

      const scaleY = step / voltsPerDiv; // pixels per Volt
      const baselineY = h - 40; // Ground line at 1 division from bottom

      for (let x = 0; x < w; x++) {
        const t = (x + offset) / 50;
        const input = Math.sin(t);
        let output = 0;

        if (config.type === 'half') {
          output = input > 0 ? input : 0;
        } else {
          output = Math.abs(input);
        }

        const peak = (config.u2 || 0) * Math.sqrt(2);
        const rTr = (variant?.rTr || 0) * 5;
        const rhVal = Math.max(1, config.rh);
        const peakRegulated = peak / (1 + rTr / rhVal);
        
        let val = output * peakRegulated;

        if (config.useFilter && config.c > 0) {
          const period = Math.PI;
          const phase = t % period;
          const rc = Math.max(1e-6, config.rh * config.c * 1e-6);
          const discharge = Math.exp(-phase / (rc * 50));
          val = peakRegulated * Math.max(output, discharge * 0.8);
        }

        let y = baselineY - (val * scaleY);
        if (isNaN(y)) y = baselineY;
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      offset += 2;
      animationFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationFrame);
  }, [config]);

  const [manualEntry, setManualEntry] = useState({
    ud: '',
    ih: ''
  });

  const addMeasurement = () => {
    if (!manualEntry.ud || !manualEntry.ih) {
      alert("Будь ласка, спочатку введіть виміряні значення Ud та Ih!");
      return;
    }
    setMeasurements([...measurements, {
      ...config,
      ud: manualEntry.ud,
      ih: manualEntry.ih,
      id: measurements.length + 1
    }]);
    setManualEntry({ ud: '', ih: '' });
  };

  return (
    <div className="fade-in">
      {/* ... previous assignment and help cards ... */}
      <div className="card" style={{ background: 'var(--accent-glow)', borderColor: 'var(--accent)', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Zap size={20} /> Завдання за варіантом №{variant.id}
        </h3>
        <p style={{ marginTop: '0.5rem', marginBottom: 0, fontSize: '0.9rem' }}>
          Діоди: <strong>{diode.name}</strong> | U2: <strong>{variant.u2}В</strong> | Rтр: <strong>{variant.rTr}Ом</strong>
        </p>
      </div>

      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', border: '1px dashed var(--accent)' }}>
        <h4 style={{ marginBottom: '0.5rem' }}>Порядок дій (Час виконання ~30 хв):</h4>
        <ul style={{ fontSize: '0.85rem', color: 'var(--text-bright)', paddingLeft: '1.2rem' }}>
          <li>Встановіть параметри схеми згідно з Варіантом.</li>
          <li>Подивіться на покази <strong>цифрових приладів</strong> нижче.</li>
          <li>Введіть отримані значення <strong>вручну</strong> у поля введення.</li>
          <li>Натисніть "Зберегти в журнал". Повторіть для 10-12 різних значень Rh.</li>
        </ul>
      </div>

      <div className="sim-grid">
        {/* Controls */}
        <div className="card controls">
          <div className="control-group">
            <label>Тип схеми</label>
            <select 
              value={config.type} 
              onChange={(e) => setConfig({...config, type: e.target.value})}
              style={{ background: 'var(--bg-secondary)', color: 'white', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}
            >
              <option value="half">Однонапівперіодна</option>
              <option value="bridge">Мостова (Двонапівперіодна)</option>
            </select>
          </div>

          <div className="control-group" style={{ background: 'rgba(96, 165, 250, 0.1)', padding: '10px', borderRadius: '8px', border: '1px solid #334155' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent)', fontWeight: 'bold' }}>
              <span>Опір навантаження Rh</span>
              <span style={{ fontSize: '1.2rem' }}>{config.rh} Ом</span>
            </label>
            <input 
              type="range" 
              min="50" max="2500" step="10" 
              value={config.rh} 
              onChange={(e) => {
                const val = Number(e.target.value);
                setConfig(prev => ({ ...prev, rh: val }));
              }} 
              style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent)' }}
            />
          </div>

          <div className="control-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" checked={config.useFilter} onChange={(e) => setConfig({...config, useFilter: e.target.checked})} />
              Згладжувальний фільтр (C)
            </label>
          </div>

          {config.useFilter && (
            <div className="control-group fade-in">
              <label>Ємність C: {config.c} мкФ</label>
              <input type="range" min="10" max="1500" step="10" value={config.c} onChange={(e) => setConfig({...config, c: Number(e.target.value)})} />
            </div>
          )}

          <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', border: '1px solid var(--accent)' }}>
            <h4 style={{ color: 'var(--accent)', marginBottom: '0.5rem' }}>Введення даних:</h4>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.7rem' }}>Ud, Вольт</label>
                <input 
                  type="number" step="0.01" 
                  value={manualEntry.ud}
                  onChange={(e) => setManualEntry({...manualEntry, ud: e.target.value})}
                  style={{ width: '100%', background: '#111', color: '#0f0', border: '1px solid #333', padding: '5px' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.7rem' }}>Ih, мА</label>
                <input 
                  type="number" step="0.1"
                  value={manualEntry.ih}
                  onChange={(e) => setManualEntry({...manualEntry, ih: e.target.value})}
                  style={{ width: '100%', background: '#111', color: '#0f0', border: '1px solid #333', padding: '5px' }}
                />
              </div>
            </div>
            <button className="btn btn-primary" onClick={addMeasurement} style={{ width: '100%' }}>
              <Save size={18} /> Зберегти в журнал
            </button>
          </div>
        </div>

        {/* Visuals - Now with "Analog" style meters */}
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
            <div style={{ background: '#1a1f26', padding: '10px', borderRadius: '5px', textAlign: 'center', border: '2px solid #334155' }}>
              <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>VOLTMETER (DC)</div>
              <div style={{ fontSize: '1.5rem', fontFamily: 'monospace', color: '#60a5fa' }}>
                {(values.ud + (Math.random() * 0.04 - 0.02)).toFixed(2)} V
              </div>
            </div>
            <div style={{ background: '#1a1f26', padding: '10px', borderRadius: '5px', textAlign: 'center', border: '2px solid #334155' }}>
              <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>AMMETER (DC)</div>
              <div style={{ fontSize: '1.5rem', fontFamily: 'monospace', color: '#fbbf24' }}>
                {(values.ih * 1000 + (Math.random() * 0.4 - 0.2)).toFixed(1)} mA
              </div>
            </div>
          </div>
          
          <div style={{ marginBottom: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <label style={{ fontSize: '0.8rem' }}>Осцилограф</label>
             <select 
               value={voltsPerDiv} 
               onChange={(e) => setVoltsPerDiv(Number(e.target.value))}
               style={{ background: '#111', color: '#0f0', border: '1px solid #333', fontSize: '0.7rem' }}
             >
               <option value={2}>2 В/под.</option>
               <option value={5}>5 В/под.</option>
               <option value={10}>10 В/под.</option>
             </select>
          </div>

          <canvas 
            ref={canvasRef} 
            width={400} 
            height={300} 
            style={{ width: '100%', background: '#000', borderRadius: '8px', border: '2px solid #334155' }}
          />
          <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', opacity: 0.6 }}>
            <span>СХЕМА: {config.type.toUpperCase()}</span>
            <span>ШКАЛА: {voltsPerDiv}В / под.</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Журнал вимірювань</h3>
        {measurements.length === 0 ? (
          <p style={{ opacity: 0.5, textAlign: 'center' }}>Поки немає збережених даних. Зніміть показники з приладів вище.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Схема</th>
                  <th>U2, В</th>
                  <th>Rh, Ом</th>
                  <th>C, мкФ</th>
                  <th>Ud, В (Ваш запис)</th>
                  <th>Ih, мА (Ваш запис)</th>
                </tr>
              </thead>
              <tbody>
                {measurements.map(m => (
                  <tr key={m.id}>
                    <td>{m.id}</td>
                    <td>{m.type === 'half' ? '1-напів.' : 'Мостова'}</td>
                    <td>{m.u2}</td>
                    <td>{m.rh}</td>
                    <td>{m.useFilter ? m.c : '-'}</td>
                    <td>{m.ud}</td>
                    <td>{m.ih}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulatorSection;
