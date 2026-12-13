(function () {
  var section = document.querySelector('#sec7.editorial-works');
  if (!section) return;

  // Columns and visible image ratios repeat independently of the number of cards.
  const pattern = [
    { row: 1, columns: '7/13', tablet: '7/13', ratio: '16/9' },
    { row: 2, columns: '1/4', tablet: '1/6', ratio: '3/2' },
    { row: 2, columns: '4/7', tablet: '7/12', ratio: '1/1' },
    { row: 3, columns: '1/5', tablet: '1/6', ratio: '1/1', fit: 'contain' },
    { row: 3, columns: '8/12', tablet: '7/12', ratio: '2/3', fit: 'contain' },
    { row: 4, columns: '1/6', tablet: '1/7', ratio: '3/2' }
  ];
  // Lead with the separated pair before the compact pair in the opening cycle.
  const openingSlots = [0, 3, 4, 1, 2, 5];
  const openingRows = [1, 2, 2, 3, 3, 4];
  const rowsPerCycle = pattern[pattern.length - 1].row;
  section.querySelectorAll('.editorial-grid > .editorial-project:not([hidden])').forEach((card, index) => {
    const slot = openingSlots[index] ?? (index % pattern.length);
    const layout = pattern[slot];
    card.dataset.slot = slot + 1;
    card.style.setProperty('--row', openingRows[index] ?? (Math.floor(index / pattern.length) * rowsPerCycle + layout.row));
    card.style.setProperty('--columns', layout.columns);
    card.style.setProperty('--tablet', layout.tablet);
    card.style.setProperty('--ratio', layout.ratio);
    card.style.setProperty('--fit', layout.fit || 'cover');
  });
})();
