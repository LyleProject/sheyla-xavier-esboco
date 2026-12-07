/* Estética Sheyla Xavier · interações do site (sem bibliotecas externas) */
(() => {
  'use strict';

  const doc = document.documentElement;
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

  const WHATSAPP = 'https://wa.me/5511972408261';
  const hoje = new Date();
  const anoQueVem = hoje.getFullYear() + 1;

  /* ---------- Anos e links do WhatsApp ---------- */
  $$('[data-ano-que-vem]').forEach((el) => { el.textContent = anoQueVem; });
  $$('[data-ano-atual]').forEach((el) => { el.textContent = hoje.getFullYear(); });
  $$('a[data-msg]').forEach((a) => {
    const msg = a.dataset.msg.replace('{ano}', anoQueVem);
    a.href = `${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  });

  /* ---------- Menu ---------- */
  const topo = $('#topo');
  const toggle = $('.topo__toggle');
  const menu = $('#menu');

  const aoRolarTopo = () => topo.classList.toggle('rolou', window.scrollY > 12);
  aoRolarTopo();
  window.addEventListener('scroll', aoRolarTopo, { passive: true });

  const fecharMenu = () => {
    menu.classList.remove('aberto');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  };
  toggle.addEventListener('click', () => {
    if (menu.classList.contains('aberto')) { fecharMenu(); return; }
    menu.classList.add('aberto');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('aberto') && !e.target.closest('#topo')) fecharMenu();
  });

  // Marca no menu a seção que está na tela
  const linksMenu = $$('.menu__lista a');
  if ('IntersectionObserver' in window) {
    const porId = new Map(linksMenu.map((a) => [a.getAttribute('href').slice(1), a]));
    const obsSecao = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        linksMenu.forEach((l) => l.classList.remove('ativo'));
        const link = porId.get(e.target.id);
        if (link) link.classList.add('ativo');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', ...porId.keys()].forEach((id) => {
      const secao = document.getElementById(id);
      if (secao) obsSecao.observe(secao);
    });
  }

  /* ---------- Revelar ao rolar ---------- */
  const alvosRevelar = $$('.revelar, .desenhar');
  const mostrar = (el) => {
    el.classList.add('visivel');
    if (!el.classList.contains('revelar')) return;
    // Depois da animação, devolve o elemento às transições normais (hover etc.)
    const atraso = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
    window.setTimeout(() => {
      el.classList.remove('revelar', 'revelar--zoom', 'visivel');
      el.style.removeProperty('--d');
    }, 1150 + atraso * 1000);
  };
  if ('IntersectionObserver' in window && !reduz) {
    const obsRevelar = new IntersectionObserver((entradas, obs) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        mostrar(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    alvosRevelar.forEach((el) => obsRevelar.observe(el));
  } else {
    alvosRevelar.forEach((el) => el.classList.add('visivel'));
  }

  /* ---------- Contadores ---------- */
  const formatar = (v, casas) => v.toLocaleString('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
  const contar = (el) => {
    const alvo = parseFloat(el.dataset.contar);
    const casas = Number(el.dataset.decimais || 0);
    if (reduz) { el.textContent = formatar(alvo, casas); return; }
    const duracao = 1700;
    let inicio = null;
    const passo = (t) => {
      if (inicio === null) inicio = t;
      const p = Math.min((t - inicio) / duracao, 1);
      const suave = 1 - Math.pow(1 - p, 3);
      el.textContent = formatar(alvo * suave, casas);
      if (p < 1) requestAnimationFrame(passo);
    };
    el.textContent = formatar(0, casas);
    requestAnimationFrame(passo);
  };
  const contadores = $$('[data-contar]');
  if ('IntersectionObserver' in window) {
    const obsContar = new IntersectionObserver((entradas, obs) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const noHero = e.target.closest('.hero');
        window.setTimeout(() => contar(e.target), noHero && !reduz ? 800 : 0);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    contadores.forEach((el) => obsContar.observe(el));
  }

  /* ---------- Parallax leve nas fotos ---------- */
  if (!reduz && 'IntersectionObserver' in window) {
    const itens = $$('[data-parallax]').map((el) => ({
      el,
      forca: parseFloat(el.dataset.parallax) || 0.08,
      visivel: false,
    }));
    const obsParallax = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        const item = itens.find((i) => i.el === e.target);
        if (item) item.visivel = e.isIntersecting;
      });
    }, { rootMargin: '15% 0px' });
    itens.forEach((i) => obsParallax.observe(i.el));

    let pendente = false;
    const atualizar = () => {
      pendente = false;
      const meio = window.innerHeight / 2;
      itens.forEach((i) => {
        if (!i.visivel) return;
        const r = i.el.parentElement.getBoundingClientRect();
        const limite = r.height * 0.055;
        const y = limitar((r.top + r.height / 2 - meio) * -i.forca, -limite, limite);
        i.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.12)`;
      });
    };
    const pedir = () => { if (!pendente) { pendente = true; requestAnimationFrame(atualizar); } };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    pedir();
  }

  /* ---------- Linha do tempo do pós-parto ---------- */
  const jornada = $('[data-jornada]');
  if (jornada) {
    const trilha = $('.passos', jornada);
    const passos = $$('.passo', jornada);
    const fotos = $$('.jornada__quadro img', jornada);
    const etapas = $$('.jornada__etapas li', jornada);
    let etapaAtual = -1;

    const ativarEtapa = (i) => {
      if (i === etapaAtual) return;
      etapaAtual = i;
      fotos.forEach((f, k) => f.classList.toggle('ativa', k === i));
      etapas.forEach((li, k) => {
        li.classList.toggle('ativa', k === i);
        li.classList.toggle('feita', k < i);
      });
    };

    let pendente = false;
    const medir = () => {
      pendente = false;
      const r = trilha.getBoundingClientRect();
      const gatilho = window.innerHeight * 0.62;
      const progresso = limitar((gatilho - r.top) / r.height, 0, 1);
      trilha.style.setProperty('--prog', progresso.toFixed(4));
      let atual = 0;
      passos.forEach((p, i) => {
        const ligado = progresso * r.height >= p.offsetTop + 8;
        p.classList.toggle('ativo', ligado);
        if (ligado) atual = i;
      });
      ativarEtapa(atual);
    };
    const pedir = () => { if (!pendente) { pendente = true; requestAnimationFrame(medir); } };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    medir();
  }

  /* ---------- Antes e depois (arrastável) ---------- */
  $$('[data-ba]').forEach((ba) => {
    const controle = $('.ba__controle', ba);
    let tocou = false;
    let arrastando = false;

    const definir = (v) => {
      const valor = limitar(v, 0, 100);
      ba.style.setProperty('--pos', `${valor}%`);
      controle.value = Math.round(valor);
    };
    const pelaPosicao = (e) => {
      const r = ba.getBoundingClientRect();
      definir(((e.clientX - r.left) / r.width) * 100);
    };

    ba.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      tocou = true;
      arrastando = true;
      ba.classList.add('arrastando');
      try { ba.setPointerCapture(e.pointerId); } catch (erro) { /* sem captura, segue normalmente */ }
      pelaPosicao(e);
    });
    ba.addEventListener('pointermove', (e) => { if (arrastando) pelaPosicao(e); });
    const soltar = () => { arrastando = false; ba.classList.remove('arrastando'); };
    ba.addEventListener('pointerup', soltar);
    ba.addEventListener('pointercancel', soltar);
    ba.addEventListener('click', () => controle.focus({ preventScroll: true }));
    controle.addEventListener('input', () => { tocou = true; definir(Number(controle.value)); });

    // Pequeno vaivém quando o slider aparece, para convidar a arrastar
    if (!reduz && 'IntersectionObserver' in window) {
      const obsDica = new IntersectionObserver((entradas, obs) => {
        if (!entradas[0].isIntersecting) return;
        obs.disconnect();
        const duracao = 2200;
        let inicio = null;
        const mover = (t) => {
          if (tocou) return;
          if (inicio === null) inicio = t;
          const p = Math.min((t - inicio) / duracao, 1);
          definir(50 + Math.sin(p * Math.PI * 2) * 14 * (1 - p * 0.35));
          if (p < 1) requestAnimationFrame(mover); else definir(50);
        };
        window.setTimeout(() => requestAnimationFrame(mover), 700);
      }, { threshold: 0.6 });
      obsDica.observe(ba);
    }
  });

  /* ---------- Carrossel de depoimentos ---------- */
  $$('[data-carrossel]').forEach((car) => {
    const trilho = $('.carrossel__trilho', car);
    const cartoes = $$('.depo', trilho);
    const caixaPontos = $('.carrossel__pontos', car);
    if (cartoes.length < 2) return;

    let porTela = 1;
    let paginas = 1;
    let pagina = 0;
    let pausado = false;
    let naTela = false;
    let relogio = null;

    const passo = () => cartoes[1].offsetLeft - cartoes[0].offsetLeft;
    const maximo = () => trilho.scrollWidth - trilho.clientWidth;

    const irPara = (p, suave = true) => {
      pagina = (p + paginas) % paginas;
      const destino = Math.min(pagina * porTela * passo(), maximo());
      trilho.scrollTo({ left: destino, behavior: suave && !reduz ? 'smooth' : 'auto' });
    };

    const marcar = () => {
      $$('button', caixaPontos).forEach((b, i) => b.classList.toggle('ativo', i === pagina));
    };

    const montar = () => {
      const estilo = getComputedStyle(trilho);
      const util = trilho.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      const vao = parseFloat(estilo.columnGap) || 0;
      porTela = Math.max(1, Math.floor((util + vao + 2) / passo()));
      paginas = Math.ceil(cartoes.length / porTela);
      caixaPontos.textContent = '';
      for (let i = 0; i < paginas; i += 1) {
        const b = document.createElement('button');
        b.type = 'button';
        b.tabIndex = -1;
        b.setAttribute('aria-label', 'Ir para o grupo ' + (i + 1) + ' de ' + paginas);
        b.addEventListener('click', () => { irPara(i); reiniciar(); });
        caixaPontos.append(b);
      }
      pagina = Math.min(pagina, paginas - 1);
      marcar();
    };

    let pendente = false;
    trilho.addEventListener('scroll', () => {
      if (pendente) return;
      pendente = true;
      requestAnimationFrame(() => {
        pendente = false;
        const noFim = trilho.scrollLeft >= maximo() - 4;
        pagina = noFim ? paginas - 1 : Math.round(trilho.scrollLeft / (porTela * passo()));
        marcar();
      });
    }, { passive: true });

    const reiniciar = () => {
      window.clearInterval(relogio);
      if (reduz) return;
      relogio = window.setInterval(() => {
        if (!pausado && naTela && !document.hidden) irPara(pagina + 1);
      }, 6000);
    };

    $$('.carrossel__seta', car).forEach((botao) => {
      botao.addEventListener('click', () => { irPara(pagina + Number(botao.dataset.dir)); reiniciar(); });
    });
    trilho.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); irPara(pagina + 1); reiniciar(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); irPara(pagina - 1); reiniciar(); }
    });

    ['pointerenter', 'focusin', 'touchstart'].forEach((tipo) => {
      car.addEventListener(tipo, () => { pausado = true; }, { passive: true });
    });
    ['pointerleave', 'focusout', 'touchend'].forEach((tipo) => {
      car.addEventListener(tipo, () => { pausado = false; }, { passive: true });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entradas) => { naTela = entradas[0].isIntersecting; }, { threshold: 0.4 }).observe(car);
    }

    let espera = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(() => { montar(); irPara(pagina, false); }, 180);
    });

    montar();
    reiniciar();
  });

  /* ---------- Versões de época + seletor "Prévia" ---------- */
  const enfeite = $('[data-enfeite]');
  const botoesPrevia = $$('[data-previa]');
  const sorteio = (min, max) => min + Math.random() * (max - min);
  const CORES = ['#5A4890', '#8474B5', '#7A9C54', '#D69CB4'];
  const BRILHO = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-brilho"/></svg>';

  const montarEnfeite = (epoca) => {
    if (!enfeite) return;
    enfeite.textContent = '';
    if (epoca === 'normal') return;
    const estreito = window.innerWidth < 700;
    const total = epoca === 'natal' ? (estreito ? 12 : 22) : (estreito ? 10 : 18);
    const pedaco = document.createDocumentFragment();
    for (let i = 0; i < total; i += 1) {
      const s = document.createElement('span');
      const cor = CORES[i % CORES.length];
      s.style.color = cor;
      s.style.left = `${sorteio(1, 98).toFixed(1)}%`;
      s.style.setProperty('--o', sorteio(0.35, 0.75).toFixed(2));
      if (epoca === 'natal') {
        const estrela = i % 3 === 0;
        const tam = estrela ? sorteio(10, 16) : sorteio(4, 9);
        s.className = estrela ? 'floco floco--estrela' : 'floco';
        if (estrela) s.innerHTML = BRILHO;
        s.style.width = s.style.height = `${tam.toFixed(1)}px`;
        s.style.setProperty('--vai', `${sorteio(-40, 40).toFixed(0)}px`);
        s.style.animationDuration = `${sorteio(13, 24).toFixed(1)}s`;
        s.style.animationDelay = `${sorteio(-24, 0).toFixed(1)}s`;
        if (reduz) { s.style.top = `${sorteio(6, 92).toFixed(1)}%`; s.classList.add('parado'); }
      } else {
        const tam = sorteio(9, 22);
        s.className = 'brilho';
        s.innerHTML = BRILHO;
        if (i % 5 === 0) s.style.color = '#D6A546';
        s.style.top = `${sorteio(8, 94).toFixed(1)}%`;
        s.style.width = s.style.height = `${tam.toFixed(1)}px`;
        s.style.animationDuration = `${sorteio(3.2, 6.5).toFixed(1)}s`;
        s.style.animationDelay = `${sorteio(-6, 0).toFixed(1)}s`;
        if (reduz) s.classList.add('parado');
      }
      pedaco.append(s);
    }
    enfeite.append(pedaco);
  };

  const aplicarEpoca = (epoca, peloBotao) => {
    doc.setAttribute('data-epoca', epoca);
    botoesPrevia.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.previa === epoca)));
    montarEnfeite(epoca);
    if (!peloBotao) return;
    try {
      const url = new URL(window.location.href);
      if (epoca === doc.getAttribute('data-epoca-auto')) url.searchParams.delete('previa');
      else url.searchParams.set('previa', epoca);
      window.history.replaceState(null, '', url);
    } catch (erro) { /* endereço sem suporte a histórico: a prévia funciona do mesmo jeito */ }
    window.scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' });
  };

  botoesPrevia.forEach((b) => b.addEventListener('click', () => aplicarEpoca(b.dataset.previa, true)));
  aplicarEpoca(doc.getAttribute('data-epoca') || 'normal', false);
})();
