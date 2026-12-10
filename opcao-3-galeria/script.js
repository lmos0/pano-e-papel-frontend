PanoEPapel.iniciar({
  chave: 'pp-sacola-galeria',
  opcao: 'Galeria',
  cardClass: 'card--galeria',
  textos: {
    adicionar: 'Adicionar',
    personalizar: 'Personalizar',
    sacola: 'Sacola',
    todos: 'Todos',
    produtos: (n) => String(n)
  }
});

/* Acordeão: mantém só uma pergunta aberta por vez */
document.querySelectorAll('.acordeao details').forEach((d, _, todos) => {
  d.addEventListener('toggle', () => {
    if (d.open) todos.forEach((o) => { if (o !== d) o.open = false; });
  });
});
