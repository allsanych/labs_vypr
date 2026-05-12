import React from 'react';
import { Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable'; // Note: In a real project you'd install this, but I'll use standard jspdf logic for simplicity if needed, or assume it's available via CDN/Import if I had it.

const ReportingSection = ({ measurements, answers, setAnswers, studentInfo, variant }) => {
  
  const generatePDF = async () => {
    const element = document.getElementById('report-area');
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#0a0e14',
      logging: false
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Lab_Rectifiers_${studentInfo.name || 'Report'}.pdf`);
  };

  return (
    <div className="fade-in">
      <div id="report-area" style={{ padding: '20px', background: 'var(--bg-primary)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>ЗВІТ З ЛАБОРАТОРНОЇ РОБОТИ</h2>
        
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <p><strong>Студент:</strong> {studentInfo.name || '________________'}</p>
            <p><strong>Група:</strong> {studentInfo.group || '________________'}</p>
            <p><strong>Варіант №:</strong> {variant?.id || '?'}</p>
          </div>
          <div>
            <p><strong>Дата:</strong> {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="card">
          <h3>1. Результати вимірювань</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Тип</th>
                  <th>U2, В</th>
                  <th>Rh, Ом</th>
                  <th>C, мкФ</th>
                  <th>Ud, В</th>
                  <th>Ih, мА</th>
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
        </div>

        <div className="card">
          <h3>2. Контрольні запитання</h3>
          <div style={{ marginBottom: '1rem' }}>
            <p><strong>1. Яке призначення згладжувального фільтра?</strong></p>
            <p style={{ paddingLeft: '1rem', borderLeft: '2px solid var(--accent)' }}>{answers.q1 || 'Відповідь відсутня'}</p>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <p><strong>2. Чим відрізняється однонапівперіодна схема від мостової (Ud, пульсації)?</strong></p>
            <p style={{ paddingLeft: '1rem', borderLeft: '2px solid var(--accent)' }}>{answers.q2 || 'Відповідь відсутня'}</p>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <p><strong>3. Як впливає збільшення Rh на рівень Ud при наявності фільтра?</strong></p>
            <p style={{ paddingLeft: '1rem', borderLeft: '2px solid var(--accent)' }}>{answers.q3 || 'Відповідь відсутня'}</p>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <p><strong>4. Поясніть фізичну причину пульсацій випрямленої напруги.</strong></p>
            <p style={{ paddingLeft: '1rem', borderLeft: '2px solid var(--accent)' }}>{answers.q4 || 'Відповідь відсутня'}</p>
          </div>
        </div>

        <div className="card">
          <h3>3. Висновок</h3>
          <p style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
            {answers.conclusion || 'Висновок не сформульовано'}
          </p>
        </div>
      </div>

      <div className="card" style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}>
        <h3>Редагування відповідей</h3>
        <div className="control-group" style={{ marginBottom: '1.5rem' }}>
          <label>Питання 1: Призначення фільтра</label>
          <textarea 
            rows="2"
            style={{ width: '100%', background: 'var(--bg-secondary)', color: 'white', padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}
            value={answers.q1}
            onChange={(e) => setAnswers({...answers, q1: e.target.value})}
          />
        </div>
        <div className="control-group" style={{ marginBottom: '1.5rem' }}>
          <label>Питання 2: ОНВ vs Мостова</label>
          <textarea 
            rows="2"
            style={{ width: '100%', background: 'var(--bg-secondary)', color: 'white', padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}
            value={answers.q2}
            onChange={(e) => setAnswers({...answers, q2: e.target.value})}
          />
        </div>
        <div className="control-group" style={{ marginBottom: '1.5rem' }}>
          <label>Питання 3: Вплив Rh на Ud</label>
          <textarea 
            rows="2"
            style={{ width: '100%', background: 'var(--bg-secondary)', color: 'white', padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}
            value={answers.q3}
            onChange={(e) => setAnswers({...answers, q3: e.target.value})}
          />
        </div>
        <div className="control-group" style={{ marginBottom: '1.5rem' }}>
          <label>Питання 4: Причина пульсацій</label>
          <textarea 
            rows="2"
            style={{ width: '100%', background: 'var(--bg-secondary)', color: 'white', padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}
            value={answers.q4}
            onChange={(e) => setAnswers({...answers, q4: e.target.value})}
          />
        </div>
        <div className="control-group">
          <label>Загальний висновок</label>
          <textarea 
            rows="3"
            style={{ width: '100%', background: 'var(--bg-secondary)', color: 'white', padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}
            value={answers.conclusion}
            onChange={(e) => setAnswers({...answers, conclusion: e.target.value})}
          />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button className="btn btn-primary" onClick={generatePDF} style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
          <Download size={24} /> Сформувати та завантажити PDF-звіт
        </button>
        <p style={{ marginTop: '1rem', opacity: 0.6, fontSize: '0.9rem' }}>
          * Після завантаження надішліть файл викладачу для перевірки.
        </p>
      </div>
    </div>
  );
};

export default ReportingSection;
