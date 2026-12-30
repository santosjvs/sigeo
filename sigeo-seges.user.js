// ==UserScript==
// @name         SIGEO → SEGES
// @namespace    sigeo
// @version      6.57.0
// @description  Botão SIGEO nas telas de notas e de faltas do SEGES (faz o mesmo que o favorito Preencher SEGES).
// @match        https://seges.sedu.es.gov.br/*
// @grant        none
// @run-at       document-idle
// @noframes
// @downloadURL  https://raw.githubusercontent.com/santosjvs/sigeo/main/sigeo-seges.user.js
// @updateURL    https://raw.githubusercontent.com/santosjvs/sigeo/main/sigeo-seges.user.js
// ==/UserScript==
(function(){
  var rodar = function favoritoSeges(){
  var ID = 'sigeo-seges-painel', MARCA = 'SIGEO-SEGES-1';
  var velho = document.getElementById(ID); if(velho) velho.remove();
  var norm = function(s){ return String(s == null ? '' : s).normalize('NFD').replace(/\p{M}/gu, '').replace(/[º°]/g, 'o').replace(/\s+/g, ' ').trim().toUpperCase(); };
  var num =function(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var n = parseFloat(s.replace(',', '.')); return isNaN(n) ? null : n; };
  var plur = function(n, um, varios){ return n + ' ' + (n === 1 ? um : varios); };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };
  var arr = function(x){ return Array.prototype.slice.call(x || []); };
  var p = document.createElement('div'); p.id = ID;
  p.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;width:440px;max-width:92vw;max-height:86vh;overflow:auto;background:#fff;color:#1f2937;border:2px solid #2563eb;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:14px/1.45 Arial,Helvetica,sans-serif;padding:12px 14px;text-align:left';
  document.body.appendChild(p);
  var BT = 'padding:6px 12px;border-radius:6px;border:1px solid #94a3b8;background:#f8fafc;cursor:pointer;font:inherit;margin:4px 6px 0 0';
  var BTP = 'padding:6px 12px;border-radius:6px;border:1px solid #1d4ed8;background:#2563eb;color:#fff;cursor:pointer;font:inherit;font-weight:bold;margin:4px 6px 0 0';
  var acoes = {};
  var mostrar = function(html){ p.innerHTML = '<div style="display:flex;align-items:center;margin-bottom:8px"><b style="font-size:15px;color:#1d4ed8;display:flex;align-items:center"><svg width="20" height="20" viewBox="0 0 32 32" style="flex:none;margin-right:7px"><rect width="32" height="32" rx="7" fill="#1f6feb"/><path d="M0 8H4M0 16H4M0 24H4" stroke="#74a9ff" stroke-width="2"/><circle cx="4" cy="8" r="1" fill="#74a9ff"/><circle cx="4" cy="16" r="1" fill="#74a9ff"/><circle cx="4" cy="24" r="1" fill="#74a9ff"/><path transform="translate(2 0)" d="M21.3 11.1C20.1 9.1 18.4 7.85 16 7.85C13 7.85 11.1 9.5 11.1 11.9C11.1 14.5 13.2 15.2 16 15.9C18.8 16.6 21.05 17.6 21.05 20.1C21.05 22.6 19 24.2 16 24.2C13.4 24.2 11.4 23 10.1 20.7" fill="none" stroke="#fff" stroke-width="4.4"/></svg> SIGEO ⇄ SEGES</b><span style="flex:1"></span><button data-a="fechar" title="Fechar" style="border:0;background:none;font-size:18px;cursor:pointer;color:#64748b">✕</button></div>' + html; };
  var lista = function(titulo, itens, cor){ if(!itens.length) return ''; return '<details' + (itens.length <= 6 ? ' open' : '') + ' style="margin:6px 0"><summary style="cursor:pointer;color:' + (cor || '#1f2937') + '"><b>' + titulo + ' (' + itens.length + ')</b></summary><ul style="margin:4px 0;padding-left:20px">' + itens.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>'; };
  acoes.fechar = function(){ p.remove(); };
  p.addEventListener('click', function(e){ var b = e.target.closest('[data-a]'); if(b && acoes[b.dataset.a]) acoes[b.dataset.a](); });
  var dist = function(a, b){
    var ant = [], cur, i, j;
    for(j = 0; j <= b.length; j++) ant.push(j);
    for(i = 1; i <= a.length; i++){
      cur = [i];
      for(j = 1; j <= b.length; j++) cur.push(Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
      ant = cur;
    }
    return ant[b.length];
  };
  var MARCA_F = 'SIGEO-SEGES-FALTAS-1', MARCA_DS = 'SEGES-SIGEO-NOTAS-1', MARCA_DF = 'SEGES-SIGEO-FALTAS-1';
  var copiarTxt = function(txt, aviso, resumo){
    var ok = function(){ aviso.style.color = '#15803d'; aviso.innerHTML = '✔ <b>Copiado</b> (' + esc(resumo) + '). No SIGEO, cole em <b>' + (txt.indexOf(MARCA_DF) === 0 ? 'Chamada › SEGES › Trazer faltas do SEGES' : 'Notas › 📥 Importar › SEGES') + '</b>.'; };
    var manual = function(){ aviso.style.color = '#b91c1c'; aviso.innerHTML = 'O navegador não deixou copiar sozinho. Selecione todo o texto abaixo e copie (Ctrl+C, ou toque e segure › Copiar):<textarea readonly style="width:100%;height:60px;box-sizing:border-box;font:11px monospace;margin-top:4px"></textarea>'; var t = aviso.querySelector('textarea'); t.value = txt; t.focus(); t.select(); };
    var velho = function(){ var t = document.createElement('textarea'), r = false; t.value = txt; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); try { r = document.execCommand('copy'); } catch(e){} t.remove(); return r; };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function(){ if(velho()) ok(); else manual(); });
    else if(velho()) ok(); else manual();
  };
  var blocoSigeo = function(o_que, soCopiar){ return '<div style="margin:0 0 10px;padding:8px 10px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px"><b>📥 Trazer para o SIGEO</b><br><span style="font-size:13px">Copia ' + o_que + ' desta página para importar no SIGEO. Aqui no SEGES nada muda.</span><br><button data-a="paraSigeo" style="' + BTP + '">📥 Copiar para o SIGEO</button><p data-ok style="margin:6px 0 0;font-size:13px"></p></div>' + (soCopiar ? '' : '<p style="margin:0 0 6px"><b>📤 Lançar aqui o que veio do SIGEO</b></p>'); };
  var etapaSeges = function(){ var m = document.body.innerText.match(/(\d)\s*[ºª°o]?\s*TRIMESTRE/i); return m ? m[1] + 'º trimestre' : ''; };
  /* etiqueta ao lado do nome (Transferido, Remanejado...), para o SIGEO criar a lista de uma turma vazia */
  var etiqueta = function(cel){ var l = cel ? cel.querySelector('.label') : null; return l ? l.textContent.replace(/\s+/g, ' ').trim() : ''; };
  /* nota mostrada como texto (apuração fechada, ou estudante que saiu da turma na tela aberta) */
  var valor = function(td){ var t = td ? td.textContent.replace(/\s+/g, ' ').trim() : ''; if(!t || /^-+$/.test(t)) return ''; if(/^(N\/?A|NA|N[AÃ]O AVALIADO)$/i.test(t)) return 'x'; return t; };
  var tabFaltas = document.querySelector('table.absences-table');
  if(tabFaltas){ faltas(tabFaltas); return; }

  var tabela = arr(document.querySelectorAll('table')).filter(function(t){ return t.tHead && t.tBodies[0] && t.querySelector('input[id^="vue_decimal_input"]') && /Aluno/i.test(t.tHead.textContent); })[0];
  if(!tabela){
    var tabFech = arr(document.querySelectorAll('table')).filter(function(t){ return t.tHead && t.tBodies[0] && /Aluno/i.test(t.tHead.textContent) && /Valor:/i.test(t.tHead.textContent) && !t.querySelector('input'); })[0];
    if(tabFech){ fechada(tabFech); return; }
  }
  if(!tabela){ mostrar('<p style="margin:0">Não encontrei a tabela de notas nem a de faltas nesta página.</p><p>Abra no SEGES a tela de <b>lançamento de notas</b> ou de <b>Lançar Faltas</b> da turma e da disciplina e clique no favorito de novo.</p>'); return; }
  var avsS = arr(tabela.tHead.rows[0].cells).filter(function(th){ return th.colSpan > 1; }).map(function(th){
    var tx = th.textContent.replace(/\s+/g, ' ').trim(), m = tx.match(/Valor:\s*([\d.,]+)/i);
    return { nome: tx.split(/Valor:/i)[0].trim(), valor: m ? num(m[1]) : null };
  });
  var linhas = arr(tabela.tBodies[0].rows).filter(function(r){ return !r.classList.contains('copy-all-row') && r.cells.length > 2; }).map(function(r){
    var cel = r.cells[1], q = cel.querySelector('p') || cel;
    var nome = arr(q.childNodes).filter(function(n){ return n.nodeType === 3; }).map(function(n){ return n.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
    return { nome: nome, sit: etiqueta(cel), ins: arr(r.querySelectorAll('input[id^="vue_decimal_input"]')), cels: r.cells };
  });
  var comCampos = linhas.filter(function(l){ return l.ins.length; });

  mostrar(blocoSigeo('as notas') + '<p style="margin:0 0 6px">Nesta página: <b>' + comCampos.length + ' estudantes</b> com campos de nota e <b>' + avsS.length + ' avaliações</b>.</p>'
    + '<p style="margin:0 0 6px">1. No SIGEO, na guia Notas da turma, abra o botão <b>SEGES</b> e clique em <b>📤 Copiar para o SEGES</b>.<br>2. Clique na caixa abaixo e pressione <b>Ctrl+V</b>.</p>'
    + '<textarea data-t placeholder="Cole aqui (Ctrl+V)" style="width:100%;height:64px;box-sizing:border-box;font:12px monospace;border:1px solid #94a3b8;border-radius:6px;padding:6px"></textarea><p data-msg style="color:#b91c1c;margin:6px 0 0"></p>');
  var ta = p.querySelector('[data-t]'); ta.focus();
  ta.addEventListener('input', function(){
    var txt = ta.value.trim(), msg = p.querySelector('[data-msg]');
    if(!txt) return;
    if(txt.indexOf('SEGES-SIGEO') === 0){ msg.textContent = 'Este texto foi copiado DAQUI do SEGES. Cole-o no SIGEO (Notas › 📥 Importar › SEGES).'; return; }
    if(txt.indexOf(MARCA_F) === 0){ msg.textContent = 'Estas são as FALTAS. Para elas, abra no SEGES a tela Lançar Faltas e clique no favorito lá. Aqui, cole as notas (botão “📤 Copiar para o SEGES” em Exportar para o SEGES).'; return; }
    if(txt.indexOf(MARCA) !== 0){ msg.textContent = 'Este texto não veio do botão “📤 Copiar para o SEGES” do SIGEO. Copie de novo e cole aqui.'; return; }
    var d; try { d = JSON.parse(txt.slice(MARCA.length)); } catch(e){ msg.textContent = 'O texto colado está incompleto. Copie de novo no SIGEO.'; return; }
    preparar(d);
  });

  acoes.paraSigeo = function(){
    var forma = 0;
    var al = comCampos.map(function(l){
      if(l.ins.length !== avsS.length * 2){ forma++; return null; }
      return { nome: l.nome, n: avsS.map(function(s, j){ return [0, 1].map(function(tp){ var el = l.ins[j * 2 + tp], cb = caixa(el); return cb && cb.checked ? 'x' : el.value.trim(); }); }) };
    }).filter(Boolean);
    /* 6.43: quem saiu da turma não tem campos, mas a nota que ficou lançada aparece como texto */
    var sairam = linhas.filter(function(l){ return l.nome && !l.ins.length && l.cels.length >= 2 + avsS.length * 3; }).map(function(l){
      return { nome: l.nome, n: avsS.map(function(s, j){ return [valor(l.cels[2 + j * 3]), valor(l.cels[3 + j * 3])]; }) };
    }).filter(function(a){ return a.n.some(function(par){ return par[0] !== '' || par[1] !== ''; }); });
    copiarTxt(MARCA_DS + '\n' + JSON.stringify({ pagina: document.title, etapa: etapaSeges(), avs: avsS, alunos: al.concat(sairam), lista: linhas.filter(function(l){ return l.nome; }).map(function(l){ return { nome: l.nome, sit: l.sit, fora: l.ins.length ? 0 : 1 }; }) }), p.querySelector('[data-ok]'), al.length + ' estudantes e ' + avsS.length + ' avaliações' + (forma ? '; ' + (forma === 1 ? '1 linha fora do padrão ficou de fora' : forma + ' linhas fora do padrão ficaram de fora') : ''));
  };
  function fechada(tab){
    var avsF = arr(tab.tHead.rows[0].cells).filter(function(th){ return th.colSpan > 1 && /Valor:/i.test(th.textContent); }).map(function(th){
      var tx = th.textContent.replace(/\s+/g, ' ').trim(), m = tx.match(/Valor:\s*([\d.,]+)/i);
      return { nome: tx.split(/Valor:/i)[0].trim(), valor: m ? num(m[1]) : null };
    });
    var linhasF = arr(tab.tBodies[0].rows).filter(function(r){ return r.cells.length >= 2 + avsF.length * 3; }).map(function(r){
      var nome = arr(r.cells[1].childNodes).filter(function(n){ return n.nodeType === 3; }).map(function(n){ return n.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
      return { nome: nome, sit: etiqueta(r.cells[1]), n: avsF.map(function(s, j){ return [valor(r.cells[2 + j * 3]), valor(r.cells[3 + j * 3])]; }) };
    }).filter(function(a){ return a.nome; });
    var comNota = linhasF.filter(function(a){ return a.n.some(function(par){ return par[0] !== '' || par[1] !== ''; }); }).length;
    mostrar(blocoSigeo('as notas', true)
      + '<p style="margin:0 0 6px">Nesta página: <b>' + linhasF.length + ' estudantes</b> (' + comNota + ' com nota) e <b>' + avsF.length + ' avaliações</b>' + (etapaSeges() ? ', ' + esc(etapaSeges()) : '') + '.</p>'
      + '<p style="margin:0;color:#475569">Esta apuração está <b>fechada</b> no SEGES: dá para copiar as notas para o SIGEO, mas não para lançar aqui.</p>');
    acoes.paraSigeo = function(){
      if(!avsF.length){ p.querySelector('[data-ok]').textContent = 'Não achei as avaliações nesta página.'; return; }
      copiarTxt(MARCA_DS + '\n' + JSON.stringify({ pagina: document.title, etapa: etapaSeges(), fechada: 1, avs: avsF, alunos: linhasF, lista: linhasF.map(function(a){ return { nome: a.nome, sit: a.sit }; }) }), p.querySelector('[data-ok]'), linhasF.length + ' estudantes e ' + avsF.length + ' avaliações');
    };
  }
  function preparar(d){
    var avsI = d.avs || [], mapa = [], modo = '';
    var porNome = avsS.map(function(s){ var ix = []; avsI.forEach(function(a, i){ if(norm(a.nome) === norm(s.nome)) ix.push(i); }); return ix.length === 1 ? ix[0] : -1; });
    var distintos = porNome.filter(function(i, k){ return i >= 0 && porNome.indexOf(i) === k; }).length === avsS.length;
    if(distintos && avsS.length === avsI.length){ mapa = porNome; modo = 'pelo nome'; }
    else if(avsS.length === avsI.length){ mapa = avsS.map(function(s, i){ return i; }); modo = 'pela ordem'; }
    else {
      mostrar('<p style="margin:0;color:#b91c1c"><b>As avaliações não batem. Nada foi preenchido.</b></p>'
        + '<p>O SEGES tem <b>' + avsS.length + '</b> ' + (avsS.length === 1 ? 'avaliação' : 'avaliações') + ' e o SIGEO (' + esc(d.turma) + ' · ' + esc(d.tri) + ') tem <b>' + avsI.length + '</b>. Deixe a mesma quantidade, na mesma ordem, e copie de novo.</p>'
        + lista('No SEGES', avsS.map(function(s){ return s.nome + ' (' + s.valor + ' pts)'; })) + lista('No SIGEO', avsI.map(function(a){ return a.nome + ' (' + a.valor + ' pts)'; }))
        + '<button data-a="fechar" style="' + BT + '">Fechar</button>');
      return;
    }
    var fila = {};
    (d.alunos || []).forEach(function(a){ var k = norm(a.nome); (fila[k] = fila[k] || []).push(a); });
    var pares = [], restoL = [];
    comCampos.forEach(function(l){ var f = fila[norm(l.nome)]; if(f && f.length) pares.push({ l: l, a: f.shift() }); else restoL.push(l); });
    var usados = pares.map(function(x){ return x.a; });
    var temNota = function(a){ return (a.n || []).some(function(par){ return par[0] !== '' || par[1] !== ''; }); };
    var semCampoNomes = linhas.filter(function(l){ return !l.ins.length; }).map(function(l){ return norm(l.nome); });
    var restoA = (d.alunos || []).filter(function(a){ return usados.indexOf(a) < 0 && semCampoNomes.indexOf(norm(a.nome)) < 0; });
    var melhor = function(x, lista2, nomeDe){
      var m = { d: 99, alvo: null, empate: false };
      lista2.forEach(function(y){ var k = dist(norm(x), norm(nomeDe(y))); if(k < m.d){ m = { d: k, alvo: y, empate: false }; } else if(k === m.d) m.empate = true; });
      return m;
    };
    var parecidos = [], semSigeo = [];
    restoL.forEach(function(l){
      var m = melhor(l.nome, restoA, function(a){ return a.nome; });
      var volta = m.alvo ? melhor(m.alvo.nome, restoL, function(x){ return x.nome; }) : null;
      if(m.alvo && m.d <= 2 && !m.empate && norm(l.nome).length >= 8 && volta.alvo === l && !volta.empate){
        pares.push({ l: l, a: m.alvo }); usados.push(m.alvo); restoA.splice(restoA.indexOf(m.alvo), 1);
        parecidos.push('SEGES: ' + l.nome + ' ↔ SIGEO: ' + m.alvo.nome);
      } else semSigeo.push(l.nome);
    });
    var sobra = (d.alunos || []).filter(function(a){ return usados.indexOf(a) < 0 && temNota(a); });
    var semCampo = sobra.filter(function(a){ return semCampoNomes.indexOf(norm(a.nome)) >= 0; }).map(function(a){ return a.nome; });
    var semSeges = sobra.filter(function(a){ return semCampoNomes.indexOf(norm(a.nome)) < 0; }).map(function(a){ return a.nome; });
    if(semCampo.length) semSeges = semSeges.concat(semCampo.map(function(n){ return n + ' (no SEGES está sem campos de nota: transferido?)'; }));
    var difValor = [];
    avsS.forEach(function(s, i){ var a = avsI[mapa[i]]; if(s.valor !== null && num(a.valor) !== s.valor) difValor.push(s.nome + ': vale ' + s.valor + ' no SEGES e ' + a.valor + ' no SIGEO'); });
    mostrar('<p style="margin:0 0 6px">Do SIGEO: <b>' + esc(d.turma) + '</b> · ' + esc(d.tri) + '</p>'
      + '<p style="margin:0 0 4px">Avaliações ligadas ' + modo + ':</p><ul style="margin:0 0 6px;padding-left:20px">' + avsS.map(function(s, i){ return '<li>' + esc(s.nome) + (norm(s.nome) !== norm(avsI[mapa[i]].nome) ? ' ← <i>' + esc(avsI[mapa[i]].nome) + '</i>' : '') + '</li>'; }).join('') + '</ul>'
      + lista('⚠ Valores diferentes', difValor, '#b45309')
      + '<p style="margin:6px 0"><b>' + pares.length + '</b> de ' + comCampos.length + ' estudantes encontrados no SIGEO.</p>'
      + lista('⚠ Ligados por nome parecido (confira; vale corrigir o nome no SIGEO)', parecidos, '#b45309')
      + lista('Estão no SEGES, mas não no SIGEO', semSigeo, '#b45309') + lista('Têm nota no SIGEO, mas não foram achados no SEGES', semSeges, '#b91c1c')
      + '<p style="margin:8px 0 0;color:#475569">Confira a turma e o trimestre antes de continuar: <b>o SEGES salva cada nota assim que ela é preenchida.</b></p>'
      + '<button data-a="preencher" style="' + BTP + '">Preencher</button><button data-a="fechar" style="' + BT + '">Cancelar</button>');
    acoes.preencher = function(){ preencher(d, mapa, pares, semSigeo, semSeges, difValor, parecidos); };
  }

  function escrever(el, v){
    var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    el.focus(); set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.blur();
  }

  var caixa = function(el){ var td = el.closest('td'); return td ? td.querySelector('input[type="checkbox"]') : null; };
  var marcar = function(f, cor, dica){ f.el.style.outline = cor ? '3px solid ' + cor : ''; f.el.style.outlineOffset = cor ? '-3px' : ''; f.el.title = dica || ''; };

  function preencher(d, mapa, pares, semSigeo, semSeges, difValor, parecidos){
    var nNotas = 0, nNA = 0, iguais = 0, subst = [], bloq = [], forma = [], semCaixa = [], tarefas = [];
    pares.forEach(function(x){
      if(x.l.ins.length !== avsS.length * 2){ forma.push(x.l.nome); return; }
      avsS.forEach(function(s, j){
        [0, 1].forEach(function(tipo){
          var par = x.a.n[mapa[j]] || [], v = par[tipo], el = x.l.ins[j * 2 + tipo], cb = caixa(el), rot = x.l.nome + ' · ' + s.nome + ' (' + (tipo ? 'Rec.' : 'Av.') + ')';
          if(v === '' || v == null) return;
          var antes = el.value.trim();
          if(v === 'x'){
            if(!cb){ semCaixa.push(rot); return; }
            if(cb.checked){ iguais++; return; }
            if(cb.disabled) return;
            tarefas.push({ tipo: 'na', el: el, cb: cb, antes: antes, rot: rot });
            return;
          }
          if(cb && cb.checked){
            if(cb.disabled){ bloq.push(rot + ': ' + v); return; }
            tarefas.push({ tipo: 'nota', el: el, cb: cb, v: v, antes: antes, eraNA: true, rot: rot });
            return;
          }
          if(el.disabled){ bloq.push(rot + ': ' + v); return; }
          if(antes && num(antes) === num(v)){ iguais++; return; }
          tarefas.push({ tipo: 'nota', el: el, cb: cb, v: v, antes: antes, rot: rot });
        });
      });
    });
    var feitos = [];
    acoes.desfazer = function(){
      p.innerHTML = '<p style="margin:0">Desfazendo…</p>';
      feitos.forEach(function(f){ if(f.tipo === 'na' && f.cb.checked) f.cb.click(); });
      setTimeout(function(){
        feitos.forEach(function(f){
          if(f.tipo === 'na'){ if(f.antes) escrever(f.el, f.antes); }
          else { escrever(f.el, f.eraNA ? '' : f.antes); if(f.eraNA && !f.cb.checked) f.cb.click(); }
          marcar(f);
        });
        mostrar('<p style="margin:0">Preenchimento desfeito: os campos voltaram ao que estava antes (o SEGES salva de novo sozinho).</p><button data-a="fechar" style="' + BT + '">Fechar</button>');
      }, 500);
    };
    p.innerHTML = '<p style="margin:0">Preenchendo…</p>';
    tarefas.forEach(function(f){ if(f.eraNA) f.cb.click(); });
    setTimeout(function(){
      tarefas.forEach(function(f){
        if(f.tipo === 'na'){
          f.cb.click(); feitos.push(f); marcar(f, '#7c3aed', 'SIGEO: marcado como não avaliado');
          if(f.antes) subst.push(f.rot + ': ' + f.antes + ' → não avaliado'); else nNA++;
          return;
        }
        if(f.el.disabled){ bloq.push(f.rot + ': ' + f.v); return; }
        escrever(f.el, f.v); feitos.push(f);
        var trocou = f.eraNA || f.antes;
        marcar(f, trocou ? '#f97316' : '#16a34a', trocou ? 'SIGEO: trocou ' + (f.eraNA ? 'não avaliado' : f.antes) + ' por ' + f.v : 'Preenchido pelo SIGEO');
        if(trocou) subst.push(f.rot + ': ' + (f.eraNA ? 'não avaliado' : f.antes) + ' → ' + f.v); else nNotas++;
      });
      setTimeout(relatorio, 600);
    }, tarefas.some(function(f){ return f.eraNA; }) ? 500 : 0);

    function relatorio(){
      var mudou = feitos.filter(function(f){ return f.tipo === 'na' ? !f.cb.checked : num(f.el.value) !== num(f.v); }).map(function(f){ return f.tipo === 'na' ? f.rot + ': a caixa “Não avaliado” não ficou marcada' : f.rot + ': enviado ' + f.v + ', o campo mostra ' + (f.el.value || 'vazio'); });
      var total = nNotas + subst.length + nNA;
      mostrar('<p style="margin:0 0 6px;color:#15803d"><b>✔ ' + plur(total, 'campo lançado', 'campos lançados') + '</b> em ' + plur(pares.length, 'estudante', 'estudantes') + (nNA ? ', incluindo ' + nNA + ' “não avaliado”' : '') + '.</p>'
        + '<p style="margin:0 0 6px;font-size:13px">borda <span style="outline:3px solid #16a34a;outline-offset:-3px;padding:0 6px">verde</span> = estava vazio · <span style="outline:3px solid #f97316;outline-offset:-3px;padding:0 6px">laranja</span> = trocado · <span style="outline:3px solid #7c3aed;outline-offset:-3px;padding:0 6px">roxo</span> = não avaliado' + (iguais ? ' · ' + iguais + (iguais > 1 ? ' já estavam iguais' : ' já estava igual') : '') + '</p>'
        + lista('⚠ O SEGES mudou o valor ao receber (confira)', mudou, '#b91c1c')
        + lista('⚠ Sem a caixa “Não avaliado” no SEGES (não mexi)', semCaixa, '#b91c1c')
        + lista('Notas trocadas', subst, '#b45309')
        + lista('⚠ Ligados por nome parecido (vale corrigir o nome no SIGEO)', parecidos, '#b45309')
        + lista('⚠ Campo bloqueado no SEGES, mas há nota no SIGEO', bloq, '#b91c1c')
        + lista('Linhas com campos diferentes do esperado (não mexi)', forma, '#b91c1c')
        + lista('Estão no SEGES, mas não no SIGEO', semSigeo, '#b45309') + lista('Têm nota no SIGEO, mas não foram achados no SEGES', semSeges, '#b91c1c')
        + lista('⚠ Valores diferentes', difValor, '#b45309')
        + '<p style="margin:8px 0 0;padding:8px;background:#eff6ff;border-radius:6px"><b>O SEGES salva cada nota sozinho</b> e destaca em amarelo as que salvou. Confira se as notas lançadas ficaram amarelas; se alguma não ficar, digite essa nota de novo no SEGES.</p>'
        + (feitos.length ? '<button data-a="desfazer" style="' + BT + '">↩ Desfazer preenchimento</button>' : '') + '<button data-a="fechar" style="' + BTP + '">Fechar</button>');
    }
  }

  function faltas(tab){
    var espera = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var dataBR = function(d){ return d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '?'; };
    var rotCol = function(c){ return dataBR(c.d) + (c.tot > 1 ? ' (' + c.n + 'ª aula)' : ''); };
    var NOME = { P: 'presença', F: 'F', J: 'FJ', '-': 'sem marca', '?': 'não acessado' };
    var rows = arr(tab.tBodies[0].rows).filter(function(r){ return r.cells.length > 2 && r.cells[0].tagName === 'TD'; });
    var heads = arr(tab.tHead.rows[1] ? tab.tHead.rows[1].cells : []);
    var ref = rows[0] ? arr(rows[0].cells).slice(2, 2 + heads.length) : [];
    var cont = {};
    var cols = heads.map(function(th, i){
      var a = th.querySelector('a'), td = ref[i], tt = td ? (td.getAttribute('data-original-title') || td.getAttribute('title') || '') : '', m = tt.match(/(\d{2})\/(\d{2})\/(\d{4})/);
      var d = m ? m[3] + '-' + m[2] + '-' + m[1] : '';
      cont[d] = (cont[d] || 0) + 1;
      return { i: i, th: th, d: d, n: cont[d], fech: !!a && a.classList.contains('cell-success'), bloq: !a || a.classList.contains('not-allowed') };
    });
    cols.forEach(function(c){ c.tot = cont[c.d]; });
    var alunosS = rows.map(function(r){
      var nome = arr(r.cells[1].childNodes).filter(function(n){ return n.nodeType === 3; }).map(function(n){ return n.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
      return { nome: nome, r: r, sit: etiqueta(r.cells[1]), inativo: !!r.cells[1].querySelector('.label') };
    });
    var ativos = alunosS.filter(function(x){ return !x.inativo; });
    var cel = function(al, c){ var td = al.r.cells[2 + c.i]; return td ? td.querySelector('a') : null; };
    var estado = function(a){ if(!a) return '?'; var t = a.textContent.replace(/\s+/g, ''); return t === '•' ? 'P' : t === 'F' ? 'F' : t === 'FJ' ? 'J' : t.indexOf('---') >= 0 ? '-' : '?'; };

    mostrar(blocoSigeo('as presenças e faltas do mês') + '<p style="margin:0 0 6px"><b>Lançar faltas</b> · nesta página: <b>' + ativos.length + ' estudantes</b> e <b>' + plur(cols.length, 'aula', 'aulas') + '</b>' + (cols.length ? ' (' + cols.map(rotCol).join(', ') + ')' : '') + '.</p>'
      + '<p style="margin:0 0 6px">1. No SIGEO, na <b>Chamada</b> da turma, clique em <b>SEGES</b> › <b>Enviar faltas para o SEGES</b> › <b>📤 Copiar</b>.<br>2. Clique na caixa abaixo e pressione <b>Ctrl+V</b>.</p>'
      + '<textarea data-t placeholder="Cole aqui (Ctrl+V)" style="width:100%;height:64px;box-sizing:border-box;font:12px monospace;border:1px solid #94a3b8;border-radius:6px;padding:6px"></textarea><p data-msg style="color:#b91c1c;margin:6px 0 0"></p>');
    var ta = p.querySelector('[data-t]'); ta.focus();
    ta.addEventListener('input', function(){
      var txt = ta.value.trim(), msg = p.querySelector('[data-msg]');
      if(!txt) return;
      if(txt.indexOf('SEGES-SIGEO') === 0){ msg.textContent = 'Este texto foi copiado DAQUI do SEGES. Cole-o no SIGEO (Chamada › SEGES › Trazer faltas do SEGES).'; return; }
      if(txt.indexOf(MARCA) === 0){ msg.textContent = 'Estas são as NOTAS. Para as faltas, copie no SIGEO pela Chamada da turma › SEGES › Enviar faltas para o SEGES.'; return; }
      if(txt.indexOf(MARCA_F) !== 0){ msg.textContent = 'Este texto não veio da Chamada do SIGEO (SEGES › Enviar faltas para o SEGES). Copie de novo e cole aqui.'; return; }
      var d; try { d = JSON.parse(txt.slice(MARCA_F.length)); } catch(e){ msg.textContent = 'O texto colado está incompleto. Copie de novo no SIGEO.'; return; }
      preparar(d);
    });

    acoes.paraSigeo = function(){
      if(!cols.length){ p.querySelector('[data-ok]').textContent = 'Não achei aulas nesta página.'; return; }
      var al = ativos.map(function(x){ return { nome: x.nome, m: cols.map(function(c){ return estado(cel(x, c)); }).join('') }; });
      var ds = cols.map(function(c){ return c.d; }).filter(Boolean);
      copiarTxt(MARCA_DF + '\n' + JSON.stringify({ pagina: document.title, aulas: cols.map(function(c){ return c.d; }), fech: cols.map(function(c){ return c.fech ? 1 : 0; }), alunos: al, lista: alunosS.filter(function(x){ return x.nome; }).map(function(x){ return { nome: x.nome, sit: x.sit, fora: x.inativo ? 1 : 0 }; }) }), p.querySelector('[data-ok]'), plur(cols.length, 'aula', 'aulas') + (ds.length ? ' de ' + dataBR(ds[0]) + ' a ' + dataBR(ds[ds.length - 1]) : '') + ', ' + al.length + ' estudantes');
    };
    function ligar(alunosI){
      var fila = {}, pares = [], restoL = [], parecidos = [], semSigeo = [];
      alunosI.forEach(function(a){ var k = norm(a.nome); (fila[k] = fila[k] || []).push(a); });
      ativos.forEach(function(l){ var f = fila[norm(l.nome)]; if(f && f.length) pares.push({ l: l, a: f.shift() }); else restoL.push(l); });
      var usados = pares.map(function(x){ return x.a; });
      var inativosN = alunosS.filter(function(x){ return x.inativo; }).map(function(x){ return norm(x.nome); });
      var restoA = alunosI.filter(function(a){ return usados.indexOf(a) < 0 && inativosN.indexOf(norm(a.nome)) < 0; });
      var melhor = function(x, lst, nomeDe){ var m = { d: 99, alvo: null, empate: false }; lst.forEach(function(y){ var k = dist(norm(x), norm(nomeDe(y))); if(k < m.d) m = { d: k, alvo: y, empate: false }; else if(k === m.d) m.empate = true; }); return m; };
      restoL.forEach(function(l){
        var m = melhor(l.nome, restoA, function(a){ return a.nome; });
        var volta = m.alvo ? melhor(m.alvo.nome, restoL, function(x){ return x.nome; }) : null;
        if(m.alvo && m.d <= 2 && !m.empate && norm(l.nome).length >= 8 && volta.alvo === l && !volta.empate){
          pares.push({ l: l, a: m.alvo }); usados.push(m.alvo); restoA.splice(restoA.indexOf(m.alvo), 1);
          parecidos.push('SEGES: ' + l.nome + ' ↔ SIGEO: ' + m.alvo.nome);
        } else semSigeo.push(l.nome);
      });
      var semSeges = alunosI.filter(function(a){ return usados.indexOf(a) < 0 && inativosN.indexOf(norm(a.nome)) < 0 && /F|J/.test(a.m); }).map(function(a){ return a.nome; });
      return { pares: pares, parecidos: parecidos, semSigeo: semSigeo, semSeges: semSeges };
    }

    function preparar(d){
      var aulas = d.aulas || [], alunosI = d.alunos || [];
      cols.forEach(function(c){ var ix = []; aulas.forEach(function(x, k){ if(x === c.d) ix.push(k); }); c.si = ix.length >= c.n ? ix[c.n - 1] : -1; });
      var meses = {}; cols.forEach(function(c){ meses[c.d.slice(0, 7)] = 1; });
      var cnt = {}, foraSeges = [];
      aulas.forEach(function(x){ cnt[x] = (cnt[x] || 0) + 1; if(meses[x.slice(0, 7)] && cnt[x] > (cont[x] || 0)) foraSeges.push(dataBR(x) + (cnt[x] > 1 ? ' (' + cnt[x] + 'ª aula)' : '')); });
      var semChamada = cols.filter(function(c){ return c.si < 0; }).map(function(c){ return rotCol(c) + ((d.abertas || []).indexOf(c.d) >= 0 ? ': chamada ainda aberta no SIGEO' : ': sem chamada concluída no SIGEO'); });
      var lig = ligar(alunosI), tarefas = [], iguais = 0, difFech = [], naoAcess = [], bloq = [], fjSeges = [];
      var usadas = cols.filter(function(c){ return c.si >= 0; });
      lig.pares.forEach(function(x){
        usadas.forEach(function(c){
          var v = x.a.m.charAt(c.si); if(v === '-' || !v) return;
          var alvo = v === 'P' ? 'P' : 'F', a = cel(x.l, c), e = estado(a), rot = rotCol(c) + ' · ' + x.l.nome;
          if(e === alvo || (e === 'J' && alvo === 'F')){ iguais++; return; }
          if(c.fech){ difFech.push(rot + ': SIGEO ' + (v === 'J' ? 'FJ' : NOME[alvo]) + ', SEGES ' + NOME[e]); return; }
          if(e === 'J'){ fjSeges.push(rot + ': SIGEO presença, SEGES FJ (atestado) — não mexi'); return; }
          if(c.bloq || !a || a.classList.contains('not-allowed') || e === '-'){ bloq.push(rot + ': SIGEO ' + NOME[alvo]); return; }
          if(e === '?'){ naoAcess.push(rot); return; }
          tarefas.push({ l: x.l, c: c, alvo: alvo, antes: e, rot: rot });
        });
      });
      var nF = tarefas.filter(function(f){ return f.alvo === 'F'; }).length, nP = tarefas.length - nF;
      mostrar('<p style="margin:0 0 6px">Do SIGEO: <b>' + esc(d.turma) + '</b></p>'
        + '<p style="margin:0 0 6px"><b>' + usadas.length + '</b> de ' + plur(cols.length, 'aula', 'aulas') + ' desta página ' + (usadas.length === 1 ? 'tem' : 'têm') + ' chamada concluída no SIGEO. <b>' + lig.pares.length + '</b> de ' + ativos.length + ' estudantes encontrados.</p>'
        + '<p style="margin:0 0 6px">A lançar: <b>' + plur(nF, 'falta', 'faltas') + '</b>' + (nP ? ' e <b>' + plur(nP, 'falta', 'faltas') + ' a tirar</b> (presença no SIGEO)' : '') + (iguais ? ' · ' + iguais + ' já iguais' : '') + '.</p>'
        + lista('Aulas do SEGES sem chamada no SIGEO (não mexo)', semChamada, '#b45309')
        + lista('Aulas do SIGEO que não aparecem nesta página do SEGES', foraSeges, '#b45309')
        + lista('⚠ Dias já concluídos no SEGES com diferença (não mexo: reabra e corrija à mão, se for o caso)', difFech, '#b91c1c')
        + lista('⚠ Ligados por nome parecido (vale corrigir o nome no SIGEO)', lig.parecidos, '#b45309')
        + lista('Estão no SEGES, mas não no SIGEO', lig.semSigeo, '#b45309') + lista('Têm falta no SIGEO, mas não foram achados no SEGES', lig.semSeges, '#b91c1c')
        + '<p style="margin:8px 0 0;color:#475569">O SEGES grava cada clique. O favorito <b>não conclui</b> os dias: depois, clique em cada data destacada para concluir e confirmar o conteúdo.</p>'
        + (tarefas.length ? '<button data-a="lancar" style="' + BTP + '">Lançar</button><button data-a="fechar" style="' + BT + '">Cancelar</button>' : '<p style="margin:6px 0 0"><b>Nada a lançar nos dias abertos.</b></p><button data-a="fechar" style="' + BT + '">Fechar</button>'));
      acoes.lancar = function(){ executar(tarefas, { difFech: difFech, naoAcess: naoAcess, bloq: bloq, fjSeges: fjSeges, parecidos: lig.parecidos, semSigeo: lig.semSigeo, semSeges: lig.semSeges }); };
    }

    async function levar(f, alvo){
      for(var g = 0; g < 3; g++){
        var a = cel(f.l, f.c), e = estado(a);
        if(e === alvo) return true;
        if(!a || a.classList.contains('not-allowed') || e === '?' || e === '-') return false;
        a.click();
        var ok = false;
        for(var w = 0; w < 20; w++){ await espera(100); if(estado(cel(f.l, f.c)) !== e){ ok = true; break; } }
        if(!ok) return false;
        await espera(250);
      }
      return estado(cel(f.l, f.c)) === alvo;
    }
    var marcarTd = function(f, cor, dica){ var td = f.l.r.cells[2 + f.c.i]; if(!td) return; td.style.outline = cor ? '3px solid ' + cor : ''; td.style.outlineOffset = cor ? '-3px' : ''; if(dica !== undefined) td.title = dica; };

    async function executar(tarefas, info){
      var feitos = [], erros = [], diasMexidos = [];
      for(var k = 0; k < tarefas.length; k++){
        var f = tarefas[k];
        p.innerHTML = '<p style="margin:0">Lançando… ' + (k + 1) + ' de ' + tarefas.length + '</p><p style="margin:4px 0 0;color:#64748b;font-size:13px">Não clique na tabela até terminar.</p>';
        var ok = await levar(f, f.alvo);
        if(ok){ feitos.push(f); marcarTd(f, f.alvo === 'F' ? '#dc2626' : '#16a34a', 'SIGEO: ' + NOME[f.antes] + ' → ' + NOME[f.alvo]); if(diasMexidos.indexOf(f.c) < 0) diasMexidos.push(f.c); }
        else erros.push(f.rot + ': ficou ' + NOME[estado(cel(f.l, f.c))] + ' (esperado ' + NOME[f.alvo] + ')');
      }
      diasMexidos.forEach(function(c){ c.th.style.outline = '3px solid #2563eb'; c.th.style.outlineOffset = '-3px'; c.th.title = 'Lançado pelo SIGEO: clique aqui para concluir o dia e confirmar o conteúdo'; });
      acoes.desfazer = async function(){
        for(var k = 0; k < feitos.length; k++){ p.innerHTML = '<p style="margin:0">Desfazendo… ' + (k + 1) + ' de ' + feitos.length + '</p>'; await levar(feitos[k], feitos[k].antes); marcarTd(feitos[k], '', ''); }
        diasMexidos.forEach(function(c){ c.th.style.outline = ''; });
        mostrar('<p style="margin:0">Desfeito: as células voltaram ao que estavam antes.</p><button data-a="fechar" style="' + BT + '">Fechar</button>');
      };
      var nF = feitos.filter(function(f){ return f.alvo === 'F'; }).length, nP = feitos.length - nF;
      mostrar('<p style="margin:0 0 6px;color:#15803d"><b>✔ ' + plur(nF, 'falta lançada', 'faltas lançadas') + '</b>' + (nP ? ' e ' + plur(nP, 'tirada', 'tiradas') : '') + '.</p>'
        + (diasMexidos.length ? '<div style="margin:0 0 8px;padding:8px;background:#eff6ff;border:1px solid #93c5fd;border-radius:6px"><b>Falta concluir no SEGES:</b> clique em cada data com borda azul (' + diasMexidos.map(rotCol).join(', ') + '), confira o conteúdo e confirme. Até lá, o SEGES não considera o dia concluído.</div>' : '')
        + '<p style="margin:0 0 6px;font-size:13px">célula com borda <span style="outline:3px solid #dc2626;outline-offset:-3px;padding:0 6px">vermelha</span> = falta lançada · <span style="outline:3px solid #16a34a;outline-offset:-3px;padding:0 6px">verde</span> = falta tirada</p>'
        + lista('⚠ Não consegui lançar (confira à mão)', erros, '#b91c1c')
        + lista('⚠ Dia não acessado no SEGES (célula com ⚠): abra o dia e rode o favorito de novo', info.naoAcess, '#b91c1c')
        + lista('⚠ Célula bloqueada no SEGES, mas com marca no SIGEO', info.bloq, '#b91c1c')
        + lista('FJ do SEGES (atestado) mantido', info.fjSeges, '#475569')
        + lista('⚠ Dias já concluídos no SEGES com diferença', info.difFech, '#b91c1c')
        + lista('⚠ Ligados por nome parecido', info.parecidos, '#b45309')
        + lista('Estão no SEGES, mas não no SIGEO', info.semSigeo, '#b45309') + lista('Têm falta no SIGEO, mas não foram achados no SEGES', info.semSeges, '#b91c1c')
        + (feitos.length ? '<button data-a="desfazer" style="' + BT + '">↩ Desfazer</button>' : '') + '<button data-a="fechar" style="' + BTP + '">Fechar</button>');
    }
  }
};
  var ID = 'sigeo-tm-botao';
  var temTela = function(){ return !!document.querySelector('table.absences-table, input[id^="vue_decimal_input"]'); };
  var entrada = function(){ return location.pathname.indexOf('/users/sign_in') === 0; };
  var avisar = function(){
    var A = 'sigeo-tm-aviso', d = document.getElementById(A); if(d){ d.remove(); return; }
    d = document.createElement('div'); d.id = A; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:14px;bottom:74px;z-index:2147483646;box-sizing:border-box;width:320px;max-width:calc(100vw - 28px);padding:14px 16px;border-radius:12px;border:1px solid #cbd5e1;background:#fff;color:#1d2330;font:15px/1.45 Arial,Helvetica,sans-serif;text-align:left;box-shadow:0 6px 22px rgba(0,0,0,.35)';
    d.innerHTML = '<b style="color:#15803d">✔ O botão SIGEO está funcionando</b><p style="margin:6px 0 12px">Entre no SEGES e abra a tela de <b>notas</b> ou de <b>Lançar Faltas</b>: ele aparece lá, neste mesmo canto.</p><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span style="color:#4d576b;font-size:13px">Versão 6.57.0</span><button type="button" style="min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #1d4ed8;background:#2563eb;color:#fff;font:bold 15px Arial,Helvetica,sans-serif;cursor:pointer">Entendi</button></div>';
    d.querySelector('button').addEventListener('click', function(){ d.remove(); });
    document.body.appendChild(d);
  };
  var ver = function(){
    if(!document.body) return;
    var b = document.getElementById(ID), ok = temTela() || entrada();
    if(!ok){ if(b) b.remove(); return; }
    if(b) return;
    b = document.createElement('button'); b.id = ID; b.type = 'button'; b.innerHTML = '<svg width="22" height="22" viewBox="0 0 32 32" style="flex:none"><rect width="32" height="32" rx="7" fill="#fff"/><path d="M0 8H4M0 16H4M0 24H4" stroke="#8db6fb" stroke-width="2"/><circle cx="4" cy="8" r="1" fill="#8db6fb"/><circle cx="4" cy="16" r="1" fill="#8db6fb"/><circle cx="4" cy="24" r="1" fill="#8db6fb"/><path transform="translate(2 0)" d="M21.3 11.1C20.1 9.1 18.4 7.85 16 7.85C13 7.85 11.1 9.5 11.1 11.9C11.1 14.5 13.2 15.2 16 15.9C18.8 16.6 21.05 17.6 21.05 20.1C21.05 22.6 19 24.2 16 24.2C13.4 24.2 11.4 23 10.1 20.7" fill="none" stroke="#1f6feb" stroke-width="4.4"/></svg><span>SIGEO</span>';
    b.title = entrada() ? 'Ver se o botão do SIGEO está funcionando' : 'Preencher as notas ou as faltas com o que foi copiado do SIGEO';
    b.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483646;padding:12px 18px;border-radius:26px;border:1px solid #1d4ed8;background:#2563eb;color:#fff;font:bold 16px Arial,Helvetica,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer;display:flex;align-items:center;gap:8px';
    b.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); if(temTela()) rodar(); else avisar(); });
    document.body.appendChild(b);
  };
  ver(); setInterval(ver, 1500);
})();
