(() => {
  const box = document.querySelector('.iw-calc');
  if (!box) return;
  const items = [
    ['Мифрил', 500, 5], ['Кристаллы огня ×5', 50, 15],
    ['Камни эссенции ×4', 160, 5], ['Ящики удачи со снаряжением ×4', 160, 5],
    ['Универсальный мифический фрагмент', 100, 20],
    ['Чертежи талисмана ×6', 100, 5], ['Руководства талисмана ×6', 100, 5],
    ['Проектные планы ×6', 100, 5], ['Ускорения по часу ×5', 80, 30],
    ['Сундук за 2 500', 2500, 2], ['Украшение', 8000, 1]
  ];
  const budget = box.querySelector('#iw-budget');
  const total = box.querySelector('#iw-total');
  const fields = items.map(([name, cost, cap]) => {
    const row = document.createElement('label');
    row.textContent = name;
    const select = document.createElement('select');
    for (let i=0; i<=cap; i++) select.add(new Option(String(i),String(i)));
    const note = document.createElement('small');
    note.textContent = cost + ' · до ' + cap;
    row.append(note, select);
    box.querySelector('#iw-items').append(row);
    return select;
  });
  function update() {
    const spent = fields.reduce((sum, field, i) => sum + Number(field.value)*items[i][1], 0);
    const left = budget.valueAsNumber - spent;
    total.textContent = !budget.validity.valid || !Number.isSafeInteger(left) ? 'Введите целое число от нуля' :
      'Стоимость ' + spent + (left < 0 ? ' · Не хватает ' + (-left) : ' · Остаток ' + left);
  }
  box.addEventListener('input',update);
  box.addEventListener('change',update);
  box.querySelector('button').onclick = () => {fields.forEach(field => field.value='0'); update();};
  update();
})();
