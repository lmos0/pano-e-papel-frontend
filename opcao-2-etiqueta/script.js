PanoEPapel.iniciar({
  chave: 'pp-sacola-etiqueta',
  opcao: 'Etiqueta',
  cardClass: 'card--etiqueta',
  textos: {
    adicionar: 'Colocar na sacola',
    personalizar: 'Personalizar',
    sacola: 'Sua sacolinha',
    vazia: 'Sua sacolinha ainda está vazia.',
    todos: 'Tudo',
    produtos: (n) => `${n} ${n === 1 ? 'pecinha' : 'pecinhas'}`
  }
});

/* Varal: pequeno balanço das etiquetas quando o mouse passa */
document.querySelectorAll('.varal li').forEach((li) => {
  li.addEventListener('mouseenter', () => {
    li.classList.remove('balancou');
    void li.offsetWidth;
    li.classList.add('balancou');
  });
});
