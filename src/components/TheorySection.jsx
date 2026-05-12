import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, RefreshCw, XCircle } from 'lucide-react';

const QUIZ_POOL = [
  { q: "Яке співвідношення між середньою Ud та діючою U2 напругою в мостовій схемі (без фільтра)?", a: "Ud = 0.9 * U2", options: ["Ud = 0.45 * U2", "Ud = 0.9 * U2", "Ud = 1.11 * U2", "Ud = 1.41 * U2"] },
  { q: "Чому дорівнює максимальна зворотна напруга на діоді в однонапівперіодній схемі?", a: "Um2 = 1.41 * U2", options: ["U2", "0.45 * U2", "1.41 * U2", "2.82 * U2"] },
  { q: "Який коефіцієнт пульсацій по першій гармоніці має мостова схема без фільтра?", a: "0.67", options: ["0.48", "0.67", "1.21", "1.57"] },
  { q: "Як змінюється кут відсічення струму через діод при збільшенні ємності фільтра C?", a: "Зменшується", options: ["Збільшується", "Зменшується", "Не змінюється", "Стає рівним 180°"] },
  { q: "Яка основна перевага мостової схеми перед однонапівперіодною?", a: "Вища частота пульсацій", options: ["Менше діодів", "Вища частота пульсацій", "Більша зворотна напруга", "Простіша конструкція"] },
  { q: "У скільки разів частота пульсацій у мостовій схемі більша за частоту мережі?", a: "У 2 рази", options: ["У 1.41 раза", "У 2 рази", "У 3 рази", "Однакові"] },
  { q: "Яке призначення діода у схемі випрямлення?", a: "Створення односторонньої провідності", options: ["Стабілізація напруги", "Створення односторонньої провідності", "Згладжування пульсацій", "Підвищення частоти"] },
  { q: "При якому з'єднанні конденсатора з навантаженням він працює як фільтр?", a: "Паралельному", options: ["Послідовному", "Паралельному", "Зустрічному", "Комбінованому"] },
  { q: "Яке значення напруги Ud покаже вольтметр постійного струму на виході випрямляча?", a: "Середнє значення", options: ["Амплітудне", "Середньоквадратичне", "Середнє значення", "Миттєве"] },
  { q: "Як впливає внутрішній опір трансформатора Rтр на зовнішню характеристику?", a: "Збільшує нахил (падіння напруги)", options: ["Зменшує нахил", "Збільшує нахил (падіння напруги)", "Не впливає", "Робить її горизонтальною"] },
  { q: "За якою формулою розраховується амплітудне значення напруги Um?", a: "Um = U * 1.41", options: ["Um = U / 1.41", "Um = U * 0.9", "Um = U * 1.41", "Um = U / 0.9"] },
  { q: "Який прилад використовується для візуального контролю форми напруги?", a: "Осцилограф", options: ["Мультиметр", "Фазометр", "Осцилограф", "Ватметр"] },
  { q: "Чому дорівнює період напруги при частоті 50 Гц?", a: "0.02 с", options: ["0.01 с", "0.02 с", "0.05 с", "0.1 с"] },
  { q: "Від чого залежить час розряду конденсатора фільтра?", a: "Від сталої часу Tau = Rh * C", options: ["Тільки від C", "Тільки від Rh", "Від частоти мережі", "Від сталої часу Tau = Rh * C"] },
  { q: "Який параметр діода є критичним при виборі його для високовольтної схеми?", a: "U_звр_max", options: ["I_пр_max", "U_звр_max", "P_max", "f_max"] },
  { q: "Як виглядає осцилограма напруги на виході ідеального фільтра (C = ∞)?", a: "Пряма лінія", options: ["Синусоїда", "Пульсуюча лінія", "Пряма лінія", "Прямокутні імпульси"] },
  { q: "Що таке Ud_0 (напруга холостого ходу)?", a: "Напруга при Rh = ∞", options: ["Напруга при Rh = 0", "Напруга при Rh = ∞", "Напруга мережі", "Напруга пробою"] },
  { q: "Яка частота пульсацій у однонапівперіодній схемі?", a: "50 Гц", options: ["50 Гц", "100 Гц", "0 Гц", "1000 Гц"] },
  { q: "При збільшенні опору Rh час розряду конденсатора...", a: "Збільшується", options: ["Зменшується", "Збільшується", "Не змінюється", "Стає миттєвим"] },
  { q: "Який елемент схеми 'зрізає' від'ємну частину синусоїди?", a: "Діод", options: ["Конденсатор", "Резистор", "Діод", "Трансформатор"] },
  { q: "В яких одиницях вимірюється сила струму?", a: "Ампер (мА)", options: ["Вольт", "Ампер (мА)", "Ом", "Ват"] },
  { q: "Що таке зовнішня характеристика випрямляча?", a: "Залежність Ud від струму Ih", options: ["Залежність Ud від часу", "Залежність Ud від струму Ih", "Залежність частоти від напруги", "Колір корпусу приладу"] },
  { q: "Яка частина діода називається Анодом?", a: "Позитивний електрод (+)", options: ["Негативний електрод (-)", "Позитивний електрод (+)", "Корпус", "Пружина"] },
  { q: "Який вплив має збільшення ємності C на якість випрямлення?", a: "Покращує (зменшує пульсації)", options: ["Погіршує", "Покращує (зменшує пульсації)", "Не впливає", "Вимикає схему"] }
];

const TheorySection = ({ onComplete, isRead }) => {
  const [quizState, setQuizState] = useState({
    active: false,
    correctCount: 0,
    currentQuestion: null,
    selectedOption: null,
    feedback: null,
    failed: false
  });

  const startNextQuestion = (currentCount) => {
    const randomIndex = Math.floor(Math.random() * QUIZ_POOL.length);
    setQuizState(prev => ({
      ...prev,
      active: true,
      currentQuestion: QUIZ_POOL[randomIndex],
      correctCount: currentCount,
      selectedOption: null,
      feedback: null,
      failed: false
    }));
  };

  const handleAnswer = () => {
    if (quizState.selectedOption === quizState.currentQuestion.a) {
      const newCount = quizState.correctCount + 1;
      if (newCount >= 3) {
        setQuizState(prev => ({ ...prev, feedback: 'correct', correctCount: 3 }));
        setTimeout(() => {
          onComplete();
          setQuizState(prev => ({ ...prev, active: false }));
        }, 1500);
      } else {
        setQuizState(prev => ({ ...prev, feedback: 'correct', correctCount: newCount }));
        setTimeout(() => startNextQuestion(newCount), 1000);
      }
    } else {
      setQuizState(prev => ({ ...prev, feedback: 'wrong', failed: true }));
      // Force reload after 2 seconds
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  };

  return (
    <div className="fade-in">
      <h1>Лабораторна робота: Дослідження випрямлячів</h1>
      
      {!quizState.active && !isRead && (
        <>
          <div className="card">
            <h3>1. Теоретичні відомості (ОБОВ'ЯЗКОВО ДЛЯ ОЗНАЙОМЛЕННЯ)</h3>
            
            <p><strong>Випрямлення</strong> — це перетворення змінного струму на постійний за допомогою <strong>діода</strong>, який має <strong>односторонню провідність</strong> (від Анода + до Катода -). Якщо на аноді "мінус", діод закритий.</p>

            <h4>Схеми та розрахунки</h4>
            <ul>
              <li><strong>Однонапівперіодна (ОНВ):</strong> 1 діод. Ud = 0.45 * U2. Частота пульсацій <strong>50 Гц</strong>. Максимальна зворотна напруга на діоді <strong>Uзвр = 1.41 * U2</strong> (амплітудне значення Um).</li>
              <li><strong>Мостова:</strong> 4 діоди. Ud = 0.9 * U2. Головна перевага — вища частота пульсацій (<strong>100 Гц</strong>), що в 2 рази більше частоти мережі.</li>
              <li><strong>Коефіцієнт пульсацій:</strong> Для ОНВ він дорівнює 1.57, для мостової — <strong>0.67</strong> (по першій гармоніці).</li>
            </ul>

            <h4>Згладжувальні фільтри</h4>
            <p>Конденсатор (C) підключається <strong>паралельно</strong> навантаженню. Він заряджається до амплітуди <strong>Um = 1.41 * U2</strong> і розряджається через Rh. Час розряду залежить від сталої часу <strong>Tau = Rh * C</strong>. При збільшенні Rh або C час розряду <strong>збільшується</strong>, а пульсації зменшуються (напруга стає схожою на <strong>пряму лінію</strong>). Кут відсічення струму через діод при цьому <strong>зменшується</strong>. Період напруги при 50 Гц становить <strong>0.02 с</strong>.</p>

            <h4>Характеристики та прилади</h4>
            <p>Залежність напруги Ud від струму Ih називається <strong>зовнішньою характеристикою</strong>. Внутрішній опір трансформатора <strong>Rтр</strong> призводить до того, що напруга падає при збільшенні струму (нахил характеристики зростає). Напруга холостого ходу <strong>Ud0</strong> вимірюється при Rh = нескінченність (струм дорівнює 0).</p>
            <p>Для контролю форми напруги використовують <strong>осцилограф</strong>, а вольтметр постійного струму показує <strong>середнє значення Ud</strong>. Критичним при виборі діода є параметр <strong>Uзвр_max</strong>.</p>
          </div>

          <div className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
            <h3>2. Порядок виконання роботи</h3>
            <ol style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>Ознайомтеся з теоретичними відомостями вище.</li>
              <li>Пройдіть <strong>тест на допуск</strong> (потрібно 3 правильних відповіді поспіль).</li>
              <li>Перейдіть у розділ <strong>"Дослідження"</strong>.</li>
              <li>Оберіть свій <strong>Варіант</strong> (параметри встановляться автоматично).</li>
              <li>Встановіть Rh та зніміть покази вольтметра та амперметра (10-12 точок).</li>
              <li>Впишіть значення <strong>вручну</strong> та збережіть у журнал.</li>
              <li>Увімкніть <strong>фільтр</strong> та зафіксуйте зміни Ud.</li>
              <li>Сформуйте та завантажте PDF-звіт.</li>
            </ol>
          </div>
        </>
      )}

      {isRead && (
        <div className="card">
          <h3>Теорію та інструкції вивчено</h3>
          <p>Ви можете переходити до наступного кроку у боковій панелі.</p>
        </div>
      )}

      <div className="card" style={{ 
        border: quizState.failed ? '2px solid var(--danger)' : isRead ? '2px solid var(--accent)' : '1px solid var(--border)',
        textAlign: 'center'
      }}>
        {!quizState.active && !isRead && (
          <div>
            <p>Для отримання доступу необхідно правильно відповісти на <strong>3 запитання поспіль</strong>.</p>
            <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginBottom: '1rem' }}>* У разі помилки сторінка буде перезавантажена!</p>
            <button className="btn btn-primary" onClick={() => startNextQuestion(0)}>
              Почати тестування
            </button>
          </div>
        )}

        {quizState.active && !isRead && (
          <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--accent)' }}>Питання {quizState.correctCount + 1} з 3</span>
              {quizState.failed && <span style={{ color: 'var(--danger)' }}>ПОМИЛКА! ПЕРЕЗАВАНТАЖЕННЯ...</span>}
            </div>
            
            <p style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 'bold' }}>{quizState.currentQuestion.q}</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {quizState.currentQuestion.options.map((opt, i) => (
                <button 
                  key={i}
                  className="btn"
                  style={{ 
                    background: quizState.selectedOption === opt ? 'var(--accent)' : 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    color: 'white',
                    padding: '1rem'
                  }}
                  disabled={quizState.feedback !== null}
                  onClick={() => setQuizState(prev => ({ ...prev, selectedOption: opt }))}
                >
                  {opt}
                </button>
              ))}
            </div>

            <button 
              className="btn btn-primary" 
              style={{ marginTop: '2rem', width: '100%' }}
              onClick={handleAnswer}
              disabled={!quizState.selectedOption || quizState.feedback !== null}
            >
              {quizState.feedback === 'correct' ? 'Правильно!' : 'Відповісти'}
            </button>
          </div>
        )}

        {isRead && (
          <div style={{ color: 'var(--accent)' }}>
            <CheckCircle size={48} style={{ marginBottom: '1rem' }} />
            <h3>Допуск отримано! Переходьте до досліджень.</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default TheorySection;
