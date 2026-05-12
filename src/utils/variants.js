export const VARIANTS = Array.from({ length: 30 }, (_, i) => {
  const id = i + 1;
  // Deterministic but "random-looking" parameters based on ID
  return {
    id,
    u2: 10 + (id % 10),             // 10V to 19V
    diodeType: id % 3 === 0 ? 'Germanium' : id % 5 === 0 ? 'Schottky' : 'Silicon',
    rTr: (id % 5) * 5 + 5,          // 5 to 25 Ohm
    targetC: 100 + (id * 10),       // 110 to 400 uF
    description: `Варіант №${id}: Дослідження випрямляча з діодами ${id % 3 === 0 ? 'Ge' : id % 5 === 0 ? 'Schottky' : 'Si'} при U2=${10 + (id % 10)}В.`
  };
});

export const DIODE_PROPS = {
  'Silicon': { vf: 0.7, name: 'Кремнієвий (Si)' },
  'Germanium': { vf: 0.3, name: 'Германієвий (Ge)' },
  'Schottky': { vf: 0.2, name: 'Шотткі (SBD)' },
  'Ideal': { vf: 0, name: 'Ідеальний' }
};
