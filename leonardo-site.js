/* Site — Professor Leonardo Andrade. Interações da página, sem dependências. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Ano no rodapé */
  const ano = $('#ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* Sombra do topo ao rolar */
  const topo = $('#topo');
  const marcarTopo = () => topo && topo.classList.toggle('rolou', window.scrollY > 10);
  marcarTopo();
  window.addEventListener('scroll', marcarTopo, { passive: true });

  /* Revelar blocos ao entrar na tela */
  const revelaveis = $$('.revelar');
  if ('IntersectionObserver' in window && !reduzirMovimento) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    revelaveis.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; obs.observe(el); });
  } else {
    revelaveis.forEach((el) => el.classList.add('visivel'));
  }

  /* ---------- Ampliador de imagens ---------- */
  const dialogo = $('#ampliador');
  const imgGrande = $('#ampliador-img');
  const legenda = $('#ampliador-legenda');
  let lista = [];
  let atual = 0;

  const mostrar = (i) => {
    atual = (i + lista.length) % lista.length;
    const item = lista[atual];
    imgGrande.src = item.src;
    imgGrande.alt = item.alt;
    legenda.replaceChildren();
    if (item.titulo) {
      const forte = document.createElement('strong');
      forte.textContent = item.titulo;
      legenda.append(forte);
      if (item.texto) legenda.append(document.createElement('br'));
    }
    if (item.texto) legenda.append(item.texto);
    const unico = lista.length < 2;
    $$('.ampliador__nav', dialogo).forEach((b) => { b.hidden = unico; });
  };
  const abrir = (novaLista, indice) => {
    if (!dialogo || !novaLista.length) return;
    lista = novaLista;
    mostrar(indice);
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  };
  const fechar = () => { if (dialogo.open) dialogo.close(); };

  if (dialogo) {
    $('[data-fechar]', dialogo).addEventListener('click', fechar);
    $('[data-anterior]', dialogo).addEventListener('click', () => mostrar(atual - 1));
    $('[data-proxima]', dialogo).addEventListener('click', () => mostrar(atual + 1));
    /* clicar na área escura (fora da imagem e da legenda) fecha */
    dialogo.addEventListener('click', (e) => {
      if (e.target === dialogo || e.target.classList.contains('ampliador__figura')) fechar();
    });
    dialogo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
      if (e.key === 'ArrowRight') mostrar(atual + 1);
    });
    dialogo.addEventListener('close', () => { imgGrande.removeAttribute('src'); });
  }

  /* ---------- Mural de depoimentos: filtro + ver mais ---------- */
  const LIMITE = 9;
  const mural = $('#mural');
  const prints = $$('.print', mural || document);
  const botaoMural = $('#mural-mais');
  let filtroAtual = 'todas';
  let muralAberto = false;

  const filtrados = () => prints.filter((p) => filtroAtual === 'todas' || p.dataset.tipo === filtroAtual);
  const itemPrint = (p) => ({
    src: $('img', p).getAttribute('src'),
    alt: $('img', p).alt,
    titulo: $('figcaption', p)?.textContent || '',
    texto: $('img', p).alt,
  });

  const aplicarMural = () => {
    const visiveis = filtrados();
    prints.forEach((p) => {
      const pos = visiveis.indexOf(p);
      p.hidden = pos === -1 || (!muralAberto && pos >= LIMITE);
    });
    if (botaoMural) {
      botaoMural.hidden = visiveis.length <= LIMITE;
      botaoMural.textContent = muralAberto ? 'Mostrar menos' : `Ver todas as ${visiveis.length} mensagens`;
      botaoMural.setAttribute('aria-expanded', String(muralAberto));
    }
  };

  $$('.filtro').forEach((botao) => {
    botao.addEventListener('click', () => {
      filtroAtual = botao.dataset.filtro;
      muralAberto = false;
      $$('.filtro').forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
      aplicarMural();
    });
  });
  if (botaoMural) {
    botaoMural.addEventListener('click', () => {
      muralAberto = !muralAberto;
      aplicarMural();
      if (!muralAberto) mural.scrollIntoView({ behavior: reduzirMovimento ? 'auto' : 'smooth', block: 'start' });
    });
  }
  prints.forEach((p) => {
    $('.print__abrir', p).addEventListener('click', () => {
      const grupo = filtrados();
      abrir(grupo.map(itemPrint), grupo.indexOf(p));
    });
  });
  /* Placar: cada número abre o print de origem */
  $$('[data-abrir-print]').forEach((botao) => {
    botao.addEventListener('click', () => {
      const alvo = prints.find((p) => p.dataset.print === botao.dataset.abrirPrint);
      if (alvo) abrir([itemPrint(alvo)], 0);
    });
  });
  aplicarMural();

  /* ---------- Galeria de fotos: ver mais + ampliar ---------- */
  const galeria = $('#galeria');
  const fotos = $$('.foto', galeria || document);
  const botaoGaleria = $('#galeria-mais');
  let galeriaAberta = false;
  const aplicarGaleria = () => {
    fotos.forEach((f, i) => { f.hidden = !galeriaAberta && i >= LIMITE; });
    if (botaoGaleria) {
      botaoGaleria.textContent = galeriaAberta ? 'Mostrar menos' : `Ver as ${fotos.length} fotos`;
      botaoGaleria.setAttribute('aria-expanded', String(galeriaAberta));
    }
  };
  if (botaoGaleria) {
    botaoGaleria.addEventListener('click', () => {
      galeriaAberta = !galeriaAberta;
      aplicarGaleria();
      if (!galeriaAberta) galeria.scrollIntoView({ behavior: reduzirMovimento ? 'auto' : 'smooth', block: 'start' });
    });
  }
  const itensFotos = fotos.map((f) => ({
    src: $('img', f).getAttribute('src'),
    alt: $('img', f).alt,
    titulo: $('figcaption', f)?.textContent || '',
    texto: $('figcaption', f) ? '' : $('img', f).alt,
  }));
  fotos.forEach((f, i) => $('.foto__abrir', f).addEventListener('click', () => abrir(itensFotos, i)));
  aplicarGaleria();

  /* ---------- Botão fixo no celular ---------- */
  const ctaFixo = $('#cta-fixo');
  if (ctaFixo && 'IntersectionObserver' in window) {
    const estado = new Map();
    const alvos = ['.hero', '#oferta', '#final'].map((s) => $(s)).filter(Boolean);
    const obsCta = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => estado.set(e.target, e.isIntersecting));
      const algumVisivel = alvos.some((a) => estado.get(a));
      ctaFixo.classList.toggle('visivel', !algumVisivel);
    });
    alvos.forEach((a) => obsCta.observe(a));
  }
})();
