import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Activity, 
  Table as TableIcon, 
  HelpCircle, 
  Download, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Components
import TheorySection from './components/TheorySection';
import SimulatorSection from './components/SimulatorSection';
import ReportingSection from './components/ReportingSection';
import { VARIANTS } from './utils/variants';

const STEPS = [
  { id: 'theory', label: 'Теоретичні відомості', icon: BookOpen },
  { id: 'sim', label: 'Дослідження', icon: Activity },
  { id: 'results', label: 'Результати та висновки', icon: TableIcon },
];

function App() {
  const [currentStep, setCurrentStep] = useState('theory');
  const [theoryRead, setTheoryRead] = useState(false);
  const [measurements, setMeasurements] = useState([]);
  const [variantId, setVariantId] = useState(1);
  const [answers, setAnswers] = useState({
    q1: '', q2: '', q3: '', q4: '', conclusion: ''
  });
  const [studentInfo, setStudentInfo] = useState({ name: '', group: '' });

  const selectedVariant = VARIANTS.find(v => v.id === variantId);

  const mainRef = useRef(null);

  const canGoToSim = theoryRead;
  const canGoToResults = measurements.length > 0;

  const handleNext = () => {
    if (currentStep === 'theory' && canGoToSim) setCurrentStep('sim');
    else if (currentStep === 'sim' && canGoToResults) setCurrentStep('results');
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo">
          <ShieldCheck size={32} color="#3fb950" />
          <span>RectiLab v1.0</span>
        </div>

        <nav className="nav-steps">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isLocked = (step.id === 'sim' && !canGoToSim) || (step.id === 'results' && !canGoToResults);
            
            return (
              <div 
                key={step.id}
                className={`nav-step ${currentStep === step.id ? 'active' : ''} ${isLocked ? 'locked' : ''}`}
                onClick={() => !isLocked && setCurrentStep(step.id)}
              >
                <Icon size={20} />
                {step.label}
              </div>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <div className="control-group">
            <label style={{ fontSize: '0.8rem', opacity: 0.7 }}>Варіант</label>
            <select 
              value={variantId} 
              onChange={(e) => setVariantId(Number(e.target.value))}
              style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', color: 'white', width: '100%', outline: 'none' }}
              disabled={measurements.length > 0} // Lock variant after measurements start
            >
              {VARIANTS.map(v => <option key={v.id} value={v.id} style={{color: 'black'}}>Варіант №{v.id}</option>)}
            </select>
            {measurements.length > 0 && <span style={{ fontSize: '0.6rem', color: 'var(--danger)' }}>Варіант заблоковано (виконання почато)</span>}
          </div>
          <div className="control-group" style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.8rem', opacity: 0.7 }}>Студент</label>
            <input 
              type="text" 
              placeholder="Прізвище Ім'я"
              style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', color: 'white', width: '100%' }}
              value={studentInfo.name}
              onChange={(e) => setStudentInfo({ ...studentInfo, name: e.target.value })}
            />
          </div>
          <div className="control-group" style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.8rem', opacity: 0.7 }}>Група</label>
            <input 
              type="text" 
              placeholder="Напр. ЕК-21"
              style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', color: 'white', width: '100%' }}
              value={studentInfo.group}
              onChange={(e) => setStudentInfo({ ...studentInfo, group: e.target.value })}
            />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content" ref={mainRef}>
        {currentStep === 'theory' && (
          <TheorySection onComplete={() => setTheoryRead(true)} isRead={theoryRead} />
        )}

        {currentStep === 'sim' && (
          <SimulatorSection 
            measurements={measurements} 
            setMeasurements={setMeasurements} 
            variant={selectedVariant}
          />
        )}

        {currentStep === 'results' && (
          <ReportingSection 
            measurements={measurements}
            answers={answers}
            setAnswers={setAnswers}
            studentInfo={studentInfo}
            variant={selectedVariant}
          />
        )}

        {/* Footer Navigation */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
          {currentStep !== 'results' && (
            <button 
              className="btn btn-primary" 
              onClick={handleNext}
              disabled={currentStep === 'theory' ? !canGoToSim : !canGoToResults}
            >
              Наступний крок <ChevronRight size={20} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
