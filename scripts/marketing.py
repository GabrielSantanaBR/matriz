"""Editorial content and static, keyboard-accessible fallbacks for Marketing."""
from html import escape as e

PLANS = {
    'google': ('Google Performance', 'Pesquisa do Google', 'Para pedidos de quem já procura seu serviço. Inclui palavras-chave, segmentação e revisão das buscas.', 'Google Ads'),
    'meta': ('Meta Performance', 'Instagram e Facebook', 'Anúncios com os seus materiais, testes de público e acompanhamento das mensagens e formulários.', 'Meta Ads'),
    'completo': ('Performance Integrada', 'Google, Instagram e Facebook', 'Coordenamos as campanhas e comparamos o custo por contato qualificado de cada canal.', 'Google Ads|Meta Ads'),
    'completo-site': ('Performance + Site', 'Um ou mais canais e site', 'Criamos ou adaptamos a página da campanha, conectamos o contato e testamos o caminho do anúncio ao pedido.', 'Google Ads|Meta Ads|Site ou landing page'),
    'crm': ('CRM e Inteligência Comercial', 'Organização das vendas', 'Configuramos o funil, os responsáveis e os relatórios no sistema escolhido ou em uma solução sob medida.', 'CRM e leads'),
    'growth': ('MATRIZ Growth', 'Estrutura completa', 'Google, Facebook, Instagram, site, CRM, gestão de leads, automações, rastreamento, painel e revisão estratégica.', 'Google Ads|Meta Ads|Site ou landing page|CRM e leads|Automação|Dados e conversões')
}
OPTIONS = {key: plan[0] for key,plan in PLANS.items()}
OPTIONS.update({'google-site':'Google Ads + site', 'meta-site':'Meta Ads + site'})
SERVICES = ['Google Ads','Meta Ads','Site ou landing page','CRM e leads','Automação','Dados e conversões']
SECTIONS = [('visao-geral','Visão geral'),('growth','Growth'),('google-ads','Google Ads'),('meta-ads','Meta Ads'),('crm','CRM'),('leads','Leads'),('automacao','Automação'),('dados','Dados'),('simulador','Simulador'),('planos','Planos'),('diagnostico','Diagnóstico')]

def choices(items):
    return ''.join(f'<option value="{e(value)}">{e(value)}</option>' for value in items)

def intro():
    links=''.join(f'<a href="#{id}">{text}</a>' for id,text in SECTIONS)
    return f'''<nav class="market-nav" aria-label="Marketing e Performance"><div class="container">
      <button type="button" hidden aria-expanded="false" aria-controls="market-links">Nesta página <span aria-hidden="true">+</span></button>
      <div id="market-links">{links}</div></div></nav>
      <section class="market-hero container" id="visao-geral">
      <div class="market-intro"><p class="overline">Marketing e Performance</p>
        <h1 itemprop="name">Publicidade que atrai.<br><em>Tecnologia que converte.</em></h1>
        <p itemprop="description">Anunciamos no Google, Instagram e Facebook. Ligamos cada pedido ao seu atendimento para você saber de onde vieram as vendas.</p>
        <div class="market-actions"><a class="button primary" href="#diagnostico">Solicitar diagnóstico</a><a href="#solucoes-marketing">Explorar soluções <span aria-hidden="true">↓</span></a></div>
      </div>
      <div class="journey-map" role="group" aria-label="Percurso demonstrativo de um pedido">
        <div class="map-top"><span>Origem do pedido</span><small>Demonstração</small></div>
        <div class="map-origins"><button type="button" aria-pressed="true" data-origin="google"><span class="google-g" aria-hidden="true">G</span>Google Ads</button>
        <button type="button" aria-pressed="false" data-origin="meta"><svg width="26" height="20" viewBox="0 0 32 20" aria-hidden="true"><path d="M16 10C12 4 10 2 8 2C4 2 1.8 9 1.8 14C1.8 19 6 20 10 15L18 5C23 -2 28 4 30 13C31 20 24 20 21 16Z" fill="none" stroke="#77a7ff" stroke-width="3.2" stroke-linejoin="round"/></svg>Meta Ads</button></div>
        <svg class="map-fork" viewBox="0 0 400 52" preserveAspectRatio="none" aria-hidden="true"><path d="M96 0V12Q96 26 110 26H186Q200 26 200 40V52"/><path d="M304 0V12Q304 26 290 26H214Q200 26 200 40V52"/></svg>
        <div class="map-lead">
          <progress class="map-progress" max="6" value="6" aria-hidden="true"></progress>
          <div class="map-ad"><b id="ad-text">Instalação de drywall no Rio</b><span id="ad-click">1 clique</span></div>
          <span id="lead-source">Site · Pedido de orçamento</span><strong id="lead-example">“Quanto fica a instalação na Tijuca?”</strong><small><span aria-hidden="true">✓</span> Lead registrado no CRM</small></div>
        <svg class="map-tail" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M200 0V40"/></svg>
        <div class="map-end"><span>Atendimento</span><b aria-hidden="true">→</b><span>Venda</span><b aria-hidden="true">→</b><span>Relatório</span></div>
        <div class="journey-out"><p id="lead-result" aria-live="polite">Uma instalação fechada pela busca no Google.</p><button id="play-map" type="button" hidden>Repetir ↻</button></div>
      </div></section>'''

def ecosystem():
    steps=[
        ('Atração','Uma busca leva à confeitaria', 'A pessoa procura doces para uma festa no Google ou vê um anúncio no Instagram. Escolhemos o público e a região da campanha.', 'google-ads','Ver os canais',
         'Pesquisa no Google','brownie para festa','Patrocinado','Brownies por encomenda','Ver sabores e tamanhos'),
        ('Captação','O clique vira um pedido', 'O anúncio leva ao catálogo, formulário ou WhatsApp. A pessoa escolhe o produto e deixa uma forma de contato.', 'sites-campanha','Ver os sites',
         'Catálogo','Brownies de chocolate','Pedido recebido','24 unidades para sábado','Retirada na loja'),
        ('Organização','O pedido ganha uma ficha', 'No CRM ficam a origem, a necessidade e o histórico. O vendedor sabe por onde começar.', 'crm','Testar o CRM',
         'CRM','Nova oportunidade','Origem · Google Ads','Encomenda para festa','Prioridade alta'),
        ('Atendimento','A equipe recebe o aviso', 'O sistema encaminha o pedido e agenda o retorno. A equipe confere a disponibilidade antes de confirmar.', 'automacao','Simular o atendimento',
         'Agenda','Retorno às 15h','Tarefa atribuída','Confirmar sabores e horário','Atendimento da loja'),
        ('Conversão','A proposta vira uma venda', 'Depois do aceite, o vendedor confirma o pedido. A equipe mantém as propostas sem resposta no radar.', 'leads','Acompanhar contatos',
         'Proposta','24 brownies de chocolate','Aceite registrado','Encomenda confirmada','Sábado · 10h'),
        ('Análise','A venda volta ao relatório', 'Conferimos a origem, o custo do contato e o valor da venda. Esses dados ajudam a decidir onde investir no mês seguinte.', 'relatorio','Ver os indicadores',
         'Relatório','Google Ads','Venda atribuída','1 pedido confirmado','24 unidades vendidas')
    ]
    copy = ''.join(f'''<article id="growth-{i}"><h3><small>0{i}</small>{label}</h3><p>{desc}</p>
        <a href="#{link}">{action} →</a></article>''' for i,(label,title,desc,link,action,*_) in enumerate(steps,1))
    views = ''.join(f'''<div class="growth-view" {'hidden' if i else ''}>
        <div class="growth-screen"><span>{tag}</span><strong>{field}</strong>
         <small>{kind}</small><b>{value}</b><span>{end}</span></div>
        <p>{title}.</p></div>''' for i,(_,title,_,_,_,tag,field,kind,value,end) in enumerate(steps))
    controls = ''.join(f'<button type="button" aria-label="0{i} de 06, {row[0]}" aria-pressed="{str(i==1).lower()}">0{i}</button>' for i,row in enumerate(steps,1))
    return f'''<section class="market-band" id="solucoes-marketing"><div class="container market-pad" id="growth">
      <div class="market-row"><h2 class="growth-sign">MATRIZ <span>/</span> Growth</h2>
        <p>Anúncios, site, CRM e análise no mesmo projeto. Acompanhe uma encomenda de exemplo, da primeira busca à venda.</p></div>
      <div class="growth-layout">
        <div class="growth-studio">
          <div class="growth-film"><div class="growth-track" role="group" aria-label="Etapas do exemplo" hidden>{controls}</div>
          {views}</div>
          <a class="interest" href="#diagnostico" data-pick="growth">Solicitar diagnóstico para Growth →</a>
        </div>
        <div class="growth-story">{copy}</div>
      </div></div></section>'''

def ads(google):
    return f'''<section id="google-ads" class="container channel-section market-split market-pad">
      <div class="channel-copy"><p class="overline">Google Ads</p><h2>Apareça na hora da busca.</h2>
      <p>Quem pesquisa “placa de drywall perto de mim” já tem uma compra em mente. Definimos os termos, a área de atendimento e a página para pedir uma cotação.</p>
      <details><summary>O que fazemos no Google</summary><p>Analisamos concorrentes e termos de busca, escolhemos palavras-chave e excluímos pesquisas irrelevantes. Escrevemos anúncios, configuramos recursos como links e chamadas, revisamos a verba toda semana e relatamos as conversões todo mês.</p>
      <p>Na pesquisa, o escopo inicial prevê até duas campanhas. Avaliamos Display, YouTube, Google Shopping, Performance Max e remarketing conforme a oferta, o material disponível, a infraestrutura e as políticas aplicáveis.</p></details>
      <details><summary>Para quem faz sentido?</summary><p>Comércios locais, clínicas, prestadores de serviço, construção, lojas virtuais e empresas que vendem para outras empresas (B2B). É útil principalmente quando a pessoa sabe o que quer e pesquisa antes de pedir orçamento.</p></details>
      <a class="interest" href="#planos" data-pick="google">Planejar campanha no Google →</a></div>
      <div>{google}</div></section>
      <section id="meta-ads" class="container channel-section market-split">
      <div class="channel-copy"><p class="overline">Meta Ads · Facebook e Instagram</p><h2>Da foto da fornada ao pedido no WhatsApp.</h2>
      <p>Uma foto no Instagram pode apresentar a confeitaria a quem ainda não conhece a loja. Adaptamos o anúncio para iniciar uma conversa, receber um cadastro ou vender.</p>
      <details><summary>Públicos, anúncios e testes</summary><p>Configuramos o Gerenciador de Anúncios e os ativos da empresa. Escolhemos entre reconhecimento, tráfego, engajamento, geração de leads ou vendas. Podemos usar WhatsApp, formulários instantâneos e testes A/B para comparar fotos, vídeos e textos.</p>
      <p>Conforme a disponibilidade e as permissões, avaliamos públicos personalizados e semelhantes, remarketing, Meta Pixel, API de Conversões e integração dos contatos com o CRM.</p></details>
      <details><summary>Quem cuida dos materiais e do perfil?</summary><p>Combinamos o uso, a criação ou a adaptação de fotos e vídeos na proposta. A gestão de anúncios não inclui publicações orgânicas recorrentes, produção contínua de vídeos, atendimento de comentários ou gestão diária da comunidade.</p></details>
      <a class="interest" href="#planos" data-pick="meta">Planejar campanha na Meta →</a></div>
      <div class="social-demo">
        <label for="placement">Prévia ilustrativa</label><select id="placement">
        <option value="instagram">Feed do Instagram</option><option value="stories">Stories</option><option value="reels">Reels</option><option value="facebook">Feed do Facebook</option><option value="formulario">Formulário de contato</option><option value="whatsapp">Anúncio para WhatsApp</option></select>
        <div class="social-stage" data-format="instagram">
          <div class="social-art">
           <img loading="lazy" decoding="async" src="assets/previews/anuncio-brownie.webp" alt="Brownies de chocolate da confeitaria de demonstração" width="1200" height="900">
           <div class="social-brand">Nossas Delícias<small>Patrocinado</small></div>
           <p>Brownies<br><i>de sábado.</i></p>
           <a href="nossas-delicias.html">Ver cardápio <span aria-hidden="true">↗</span></a>
           <button type="button" id="ad-action" hidden>Ver exemplo</button>
          </div>
          <div hidden class="ad-reply">
            <small>Exemplo de atendimento</small><h3>Encomenda de sábado</h3>
            <p></p><dl hidden><dt>Nome</dt><dd>Marina · Exemplo</dd><dt>Preferência de contato</dt><dd>WhatsApp</dd></dl><button type="button" id="ad-back">Voltar ao anúncio</button>
          </div></div>
      </div></section>
      <section class="comparison container market-pad"><h2>Dois caminhos para a mesma encomenda.</h2>
        <div class="converge">
          <div class="branch-copy"><p><strong>Pesquisa no Google</strong>“Brownie para festa”</p><p><strong>Feed do Instagram</strong>Foto da fornada</p></div>
          <svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M144 0V12Q144 32 164 32H280Q300 32 300 52V60"/><path pathLength="1" d="M456 0V12Q456 32 436 32H320Q300 32 300 52V60"/></svg>
          <a href="#crm">Pedido no WhatsApp <span>→</span> CRM</a>
        </div>
        <div class="comparison-more"><p>No Google, a pessoa já procura doces para a festa. No Instagram, pode descobrir a confeitaria ao ver a publicação. Os dois pedidos entram no mesmo atendimento, com a origem registrada.</p>
          <details><summary>Como comparar os canais?</summary><p>Acompanhamos o custo por contato qualificado e por venda. Conferimos o histórico no CRM para não contar duas vezes quem descobriu o produto em um anúncio e depois fez uma pesquisa.</p></details>
          <a class="interest" href="#planos" data-pick="completo">Comparar os planos →</a>
        </div></section>'''

def commercial():
    stages=['Novo lead','Primeiro contato','Em negociação','Proposta enviada','Venda concluída']
    funnel=[('Visitante','Viu o catálogo.'),('Lead','Deixou um contato.'),('Lead qualificado','Tem uma demanda que você atende.'),('Oportunidade','Está avaliando a proposta.'),('Cliente','Concluiu a compra.')]
    sequence=['Formulário recebido','Lead registrado','Responsável notificado','Atendimento iniciado','Retorno agendado']
    return f'''<section class="market-band market-pad" id="crm"><div class="container">
      <p class="overline">CRM e leads</p><div class="market-row"><h2>Em que pé está cada proposta?</h2><p>O CRM é o sistema que organiza o relacionamento com os clientes. Nele, sua equipe sabe de onde veio cada contato, quem está atendendo e quando voltar a conversar.</p></div>
      <div class="sales-demo" data-lab="crm">
        <div class="desk-bar"><h3>Funil de vendas</h3><div class="desk-switch" role="group" aria-label="Visualização do CRM" hidden>
          <button type="button" aria-pressed="true" data-mode="board">Quadro</button>
          <button type="button" aria-pressed="false" data-mode="list">Lista</button></div></div>
        <div class="sales-head"><div><p>Dados fictícios. Abra uma ficha para mudar a etapa ou arraste o cartão.</p></div>
        <div><label for="source">Origem</label><select id="source"><option value="">Todas</option>{choices(['Google Ads','Instagram','Facebook','Site','WhatsApp'])}</select><button type="button" id="restore">Restaurar</button></div></div>
        <div class="sales-stats" role="status" id="sales-stats"></div>
        <div class="board-summary" role="status" id="activity"></div>
        <div class="board" role="region" aria-label="Etapas de venda. Role para ver mais colunas." tabindex="0">
          {''.join(f'<section data-stage="{n}"><h4>{stage} <span></span></h4><div></div></section>' for n,stage in enumerate(stages))}
        </div>
        <noscript>Ative o JavaScript para mover as oportunidades de exemplo.</noscript>
        <dialog id="lead-card" aria-labelledby="lead-name"><form method="dialog"><button class="close" aria-label="Fechar ficha" value="cancel">×</button><h3 id="lead-name"></h3><dl></dl><h4>Histórico da oportunidade</h4><ol id="lead-history"></ol>
          <label for="lead-stage">Etapa da venda</label><select id="lead-stage">{choices(stages)}</select>
          <button class="button primary" value="save">Atualizar etapa</button></form></dialog>
      </div>
      <details class="sales-more"><summary>O que dá para personalizar no CRM?</summary>
        <p>Podemos desenvolver um sistema sob medida ou configurar uma ferramenta de terceiros. Definimos na proposta os cadastros, o histórico de interações, as etapas, as propostas, os responsáveis, as anotações e os lembretes de retorno. Motivos de perda, indicadores, relatórios, permissões e exportação também dependem do escopo.</p>
        <p>Conexões com formulários, sites, plataformas de publicidade e a API oficial do WhatsApp são avaliadas e contratadas à parte. Este quadro funciona só no seu navegador e não acessa contas reais.</p></details>
      <a class="interest" href="#planos" data-pick="crm">Conhecer o plano de CRM →</a>
    </div></section>
    <section class="container market-pad market-split" id="leads">
      <div><p class="overline">Geração de leads</p><h2>De onde veio o pedido?</h2><p>Um lead é alguém que demonstrou interesse e deixou uma forma de contato. Clicar no WhatsApp sem mandar uma mensagem ainda não é um pedido.</p>
      <details><summary>De onde vêm os leads?</summary><p>De Google Ads, Meta Ads ou visitas orgânicas. Podem chegar pelo WhatsApp, catálogo digital, landing page, pedido de orçamento, formulário do site ou formulário instantâneo no anúncio.</p></details>
      <details><summary>Como priorizar o atendimento?</summary><p>Registramos a origem, o produto, a região e a urgência para distribuir os pedidos e acompanhar as conversões. Em operações maiores, podemos aplicar uma pontuação de prioridade (lead scoring). A qualidade depende também da oferta, do público, do mercado e do atendimento.</p></details></div>
      <div class="lead-inbox">
        <p>Origens de exemplo</p>
        <div class="source-buttons" role="group" aria-label="Escolha uma origem">{''.join(f'<button type="button" data-inbox="{i}" aria-pressed="{str(i==0).lower()}">{label}</button>' for i,label in enumerate(['Google','Instagram','Facebook','Site','WhatsApp','Formulário']))}</div>
        <svg viewBox="0 0 360 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 0V8Q60 22 75 22H164Q180 22 180 36V44"/><path pathLength="1" d="M180 0V44"/><path pathLength="1" d="M300 0V8Q300 22 285 22H196Q180 22 180 36V44"/></svg>
        <div class="inbox-record" role="status"><small>CRM · Google</small><h3>Rafael Costa</h3><p>Campanha de pesquisa</p><dl><div><dt>Qualificação</dt><dd>Em análise</dd></div><div><dt>Prioridade</dt><dd>Normal</dd></div><div><dt>Etapa</dt><dd>Novo lead</dd></div></dl></div>
        <details><summary>Da visita à venda</summary><ol class="lead-funnel">{''.join(f'<li><strong>{step}</strong><span>{text}</span></li>' for step,text in funnel)}</ol></details>
      </div>
    </section>
    <section class="container market-split" id="automacao">
      <div><p class="overline">Automação comercial</p><h2>O próximo passo fica agendado.</h2>
      <p>Quando chega um pedido pelo site, o vendedor pode receber a ficha pronta e um lembrete para retornar. A conversa continua com quem conhece o cliente.</p>
      <details><summary>Integrações e limites</summary><p>Conforme as ferramentas contratadas, conectamos formulários e CRM, identificamos duplicidades, distribuímos contatos e atualizamos propostas, etapas e relatórios. Avisos por e-mail ou WhatsApp Business usam canais oficiais e permissões adequadas.</p>
      <p>APIs e webhooks permitem que um sistema avise o outro quando algo muda. O fluxo depende da infraestrutura e das autorizações da empresa. Não fazemos disparos indiscriminados.</p></details></div>
      <div class="auto-demo"><label for="flow-type">Exemplo de automação</label><select id="flow-type">{choices(['Pedido de orçamento','Contato pelo Instagram','Formulário do site','Lembrete de retorno','Envio de proposta','Mudança de etapa'])}</select>
        <ol>{''.join(f'<li><span>0{i}</span><b>{item}</b></li>' for i,item in enumerate(sequence,1))}</ol><button type="button" id="run-flow">Simular pedido <span aria-hidden="true">→</span></button><span class="visually-hidden" role="status" id="flow-state"></span></div>
    </section>'''

def sites(examples):
    return f'''<section id="sites-campanha" class="container market-pad">
      <p class="overline">Sites e landing pages</p><div class="market-row"><h2>Depois do clique, o que o cliente encontra?</h2>
      <div><p>Quem clicou para marcar um horário precisa encontrar a agenda. Para uma encomenda, precisa ver as opções e fazer o pedido. Teste dois projetos do nosso portfólio.</p>
      <details><summary>O que podemos criar?</summary><p>Sites institucionais, landing pages dedicadas a um produto ou serviço, lojas virtuais, catálogos e páginas de orçamento. Planejamos chamadas para ação, formulários personalizados e conexões com WhatsApp, CRM e ferramentas de análise conforme a proposta. Testamos a velocidade, a navegação no celular e as ações de conversão.</p></details></div></div>
      <div class="work-pair">{examples}</div>
      <a class="interest" href="#planos" data-pick="completo-site">Incluir um site na campanha →</a>
    </section>'''

def results():
    return '''<section id="dados" class="market-band market-pad"><div class="container">
      <p class="overline">Dados e conversões</p><div class="market-row"><h2>Quanto custou cada venda?</h2>
      <div><p>O anúncio trouxe uma visita. A pessoa pediu orçamento? A equipe conseguiu falar com ela? O pedido virou uma venda? O relatório separa cada resposta.</p>
        <details><summary>O que dá para medir?</summary><p>Cliques no WhatsApp e no telefone, formulários enviados e solicitações de orçamento. Em uma loja, acompanhamos visualizações de produtos, adições ao carrinho, início de checkout, compras concluídas e valores. No CRM identificamos leads qualificados, oportunidades e vendas confirmadas.</p></details>
        <details><summary>Ferramentas e privacidade</summary><p>Conforme o projeto, configuramos Google Analytics 4, Google Tag Manager, Google Ads Conversion Tracking, Meta Pixel e Meta Conversions API. Parâmetros UTM identificam a campanha. Integrações com CRM, importação de conversões offline e dashboards personalizados dependem dos acessos e da qualidade dos dados.</p>
        <p>Planejamos o tratamento de dados conforme a LGPD, com coleta limitada à finalidade, base legal definida e consentimento quando necessário. Dados pessoais ficam fora das URLs e dos eventos de demonstração. <a href="privacy.html">Privacidade da MATRIZ</a></p></details></div></div>
      <div class="dashboard" id="relatorio" data-lab="painel">
        <div class="dash-head"><div><h3>Painel de desempenho</h3><p>Simulação com dados fictícios</p></div>
          <div><label>Período<select id="period"><option value="nov">Novembro</option><option value="out">Outubro</option></select></label>
          <label>Plataforma<select id="platform"><option value="total">Todos os canais</option><option value="google">Google Ads</option><option value="meta">Meta Ads</option></select></label></div></div>
        <div id="highlights" class="stat-line"></div>
        <div class="dash-split"><div><h4>Leads por semana</h4><div id="graph"></div><div class="chart-key" id="chart-key"></div></div>
        <div><h4>Funil comercial</h4><p class="funnel-note">Percentuais em relação à etapa anterior.</p><ol id="conversion-steps"></ol><p id="period-comparison" role="status"></p></div></div>
        <div class="channel-share"><h4>Verba por canal</h4><div id="distribution"></div></div>
        <details id="more-stats"><summary>Mais indicadores de desempenho</summary>
          <div id="metrics" class="stat-line"></div>
          <p>Na simulação, os públicos das duas plataformas são distintos. A receita considera as vendas atribuídas à publicidade. O retorno sobre a verba não desconta despesas nem equivale ao lucro.</p></details>
        <noscript>O painel usa JavaScript para calcular os indicadores.</noscript>
      </div></div></section>'''

def simulator():
    controls = [('media','Investimento mensal em anúncios','R$',1500,1,100000000),('cpl','Custo estimado por lead','R$',25,.01,10000000),('quality','Leads qualificados','%',60,0,100),('closing','Conversão dos qualificados em vendas','%',25,0,100),('ticket','Ticket médio por venda','R$',450,0,10000000)]
    scales={'media':(15000,50),'cpl':(250,1),'quality':(100,1),'closing':(100,1),'ticket':(4000,10)}
    fields=''.join(f'''<div class="estimate-control"><label>{name}<span><b>{unit}</b><input id="sim-{key}" type="number" inputmode="decimal" required min="{low}" max="{high}" step="0.01" value="{value}"></span></label>
      <input type="range" data-for="sim-{key}" aria-label="Ajustar {name.lower()}" value="{value}" min="{low}" max="{scales[key][0]}" data-increment="{scales[key][1]}" step="any" disabled></div>''' for key,name,unit,value,low,high in controls)
    rows=''.join(f'<div><dt>{name}</dt><dd id="est-{key}">—</dd></div>' for key,name in [('leads','Leads'),('qualified','Leads qualificados'),('sales','Vendas'),('cpa','Custo por aquisição'),('revenue','Receita atribuída'),('roas','Retorno sobre a verba (ROAS)')])
    return f'''<section class="container market-pad" id="simulador" data-lab="simulador">
      <p class="overline">Simulador de investimento</p><h2>Simule uma campanha.</h2>
      <div class="market-split calc-layout">
        <fieldset id="assumptions"><legend class="visually-hidden">Hipóteses para um mês</legend>{fields}
        <p class="calc-error" role="alert"></p><button type="button" id="reset-estimates">Restaurar valores</button></fieldset>
        <div class="projection"><h3>Cenário para um mês</h3><p>Exemplo hipotético, sem garantia de resultados. A verba é só para anúncios. Gestão e outros custos comerciais ficam de fora.</p>
          <dl aria-live="polite" aria-atomic="true">{rows}</dl>
          <div class="conversion-ratio"><span id="estimate-label">60% dos leads se qualificam e 15% viram vendas.</span><svg aria-hidden="true" viewBox="0 0 300 12" preserveAspectRatio="none"><rect width="300" height="12" fill="#d9dbd6"/><rect id="bar-quality" width="180" height="12" fill="#95bca7"/><rect id="bar-sales" width="45" height="12" fill="#246044"/></svg></div>
          <details><summary>Como calculamos?</summary><p>Dividimos a verba pelo custo por lead. Aplicamos a taxa de qualificação e depois a de fechamento, contando pessoas e vendas inteiras em cada etapa. O custo por aquisição é a verba por venda. A receita é o número de vendas vezes o ticket médio. O ROAS divide a receita pela verba. Sem vendas, o custo por aquisição fica indefinido.</p></details>
          <a href="#diagnostico" id="take-estimate">Usar esta verba no diagnóstico →</a></div>
      </div><a class="interest" href="assets/demos/trafego/">Prefere simular pelo custo por clique? Abrir simulador de busca →</a>
    </section>'''

def plans():
    categories={'google':'Publicidade','completo-site':'Estrutura digital','crm':'Inteligência comercial','growth':'Solução integrada'}
    rows=''.join((f'<tr class="plan-family"><th colspan="4">{categories[key]}</th></tr>' if key in categories else '')+f'''<tr data-plan="{key}" itemprop="itemListElement" itemscope itemtype="https://schema.org/Offer">
      <th scope="row" itemprop="name">{label}</th><td>{where}</td><td itemprop="description">{copy}</td>
      <td><a data-pick="{key}" data-services="{services}" href="#diagnostico">Escolher<span class="visually-hidden"> {label}</span> →</a></td></tr>''' for key,(label,where,copy,services) in PLANS.items())
    return f'''<section id="planos" class="plan-sheet market-pad"><div class="container">
      <p class="overline">Planos e soluções</p>
      <div class="market-row"><h2>Qual é a sua prioridade?</h2><p>Escolha o serviço que mais se aproxima do que precisa. Você pode ajustar os canais e incluir um site no diagnóstico. Preparamos uma proposta personalizada.</p></div>
      <table itemprop="hasOfferCatalog" itemscope itemtype="https://schema.org/OfferCatalog">
      <caption class="visually-hidden" itemprop="name">Comparação dos serviços de marketing da MATRIZ</caption>
      <thead><tr><th scope="col">Plano</th><th scope="col">Onde atua</th><th scope="col">O que inclui</th><th scope="col"><span class="visually-hidden">Proposta</span></th></tr></thead>
      <tbody>{rows}</tbody></table>
      <div class="site-combos"><span>Quer incluir o site?</span><a data-pick="google-site" data-services="Google Ads|Site ou landing page" href="#diagnostico">Google + site</a>
        <a data-pick="meta-site" data-services="Meta Ads|Site ou landing page" href="#diagnostico">Meta + site</a>
        <a data-pick="completo-site" href="#diagnostico">Google, Instagram e Facebook + site</a></div>
      <details class="feature-map"><summary>Comparar o que está incluído</summary>
        <div>{''.join(f'<section><h3>{name}</h3><p>{text}</p></section>' for name,text in [('Anúncios','Google Performance ou Meta Performance para um canal. Performance Integrada e Growth para os dois.'),('Site ou página de campanha','Performance + Site combina desenvolvimento com Google, Meta ou ambos. O Growth já inclui essa etapa.'),('Funil e atendimento','CRM e Inteligência Comercial e Growth incluem implantação ou adaptação do CRM.'),('Visão completa','O Growth reúne a publicidade, o site, o CRM, os fluxos automáticos, o painel e o acompanhamento estratégico.')])}</div>
      </details>
      <div id="investimento"><p><strong>Gestão mensal.</strong> Planejamento, ajustes semanais e relatório mensal. O valor da gestão é separado da verba paga diretamente ao Google ou à Meta.</p><p><strong>Projeto e ferramentas.</strong> Site, personalizações e integrações dependem do escopo. Informamos custos adicionais de licenças, hospedagem, domínio ou manutenção antes da aprovação.</p></div>
      </div></section>'''

def timeline():
    stages=[
        ('Diagnóstico','Entendemos o negócio, o público, a região, os produtos e o que você considera um bom pedido.'),
        ('Planejamento','Escolhemos canais, verba, responsáveis e indicadores. A proposta separa as entregas e os custos.'),
        ('Implementação','Configuramos anúncios, páginas, ferramentas e integrações contratadas. Testamos os contatos e a medição antes da sua aprovação.'),
        ('Operação','Com o seu aval, publicamos a campanha. Sua equipe atende os contatos e compartilha o andamento das oportunidades.'),
        ('Otimização','Revisamos buscas, públicos e materiais toda semana. No relatório mensal, comparamos gastos, leads e vendas registradas.'),
        ('Evolução','Decidimos juntos quando vale ampliar os canais, automatizar tarefas ou adaptar o sistema ao volume de pedidos.')]
    items=''.join(f'<details name="inicio-projeto"{" open" if i==1 else ""}><summary><small>0{i}</small>{label}</summary><p>{copy}</p></details>' for i,(label,copy) in enumerate(stages,1))
    return f'''<section class="container market-pad market-split" id="gestao"><div><p class="overline">Como contratar</p><h2>Da conversa inicial à revisão das vendas.</h2></div><div class="milestones">{items}</div></section>'''

FAQ=[
    ('Qual a diferença entre Google Ads e Meta Ads?', 'A pesquisa do Google alcança quem já está procurando uma solução. Instagram e Facebook ajudam a apresentar sua oferta a quem pode se interessar. Podemos combinar os dois.'),
    ('Quanto preciso investir em anúncios?', 'Começamos pela região, concorrência, valor de cada venda e capacidade de atendimento. O simulador ajuda a comparar hipóteses. Você aprova a verba antes da publicação.'),
    ('A verba está incluída na mensalidade?', 'Não. A mensalidade paga a gestão da MATRIZ. A cobrança dos anúncios é feita pelas plataformas.'),
    ('Preciso ter um site?', 'Na Meta podemos levar a pessoa diretamente ao WhatsApp. Para anúncios de pesquisa, avaliamos sua página atual. Se precisar de outra, orçamos a criação ou adaptação.'),
    ('O que é CRM?', 'É o sistema de gestão do relacionamento com os clientes. Ele guarda o histórico das conversas, as propostas e os próximos passos de cada negociação.'),
    ('Como os leads são organizados?', 'Definimos a origem, o interesse, a etapa, a prioridade, o responsável e o próximo contato. No exemplo acima você pode mover uma ficha para ver o efeito nos indicadores.'),
    ('Posso receber contatos pelo WhatsApp?', 'Sim. Podemos direcionar o anúncio ou o botão do site para a conversa. O atendimento é da sua equipe. A integração automática com o CRM depende dos canais oficiais contratados.'),
    ('A MATRIZ gerencia redes sociais?', 'O serviço é a gestão de publicidade paga. A rotina de posts, comentários e comunidade não faz parte do plano.'),
    ('Quem produz os materiais dos anúncios?', 'Podemos usar material da sua empresa com autorização. Criação e adaptação de fotos, vídeos ou peças são combinadas na proposta.'),
    ('É possível integrar meu sistema atual?', 'Verificamos as permissões, APIs, custos e limites do fornecedor antes de incluir a integração no escopo.'),
    ('Como acompanho os resultados?', 'O relatório mensal separa gastos, cliques, pedidos e custo por contato. Com os registros da sua equipe, podemos acompanhar negociações e vendas.'),
    ('Em quanto tempo posso começar a anunciar?', 'O prazo depende de acessos, materiais, testes e aprovação da plataforma. Definimos as datas na proposta e publicamos com o seu aval.'),
    ('A MATRIZ garante vendas?', 'Não. A oferta, o mercado, o investimento, a concorrência e a qualidade do atendimento influenciam as vendas. Não garantimos posição no Google.'),
    ('Posso contratar só um serviço?', 'Sim. Você pode contratar apenas Google, Meta, CRM ou um site. Também podemos trabalhar com a estrutura que já utiliza.'),
    ('Dá para montar uma estrutura personalizada?', 'Sim. Selecione os serviços de interesse no diagnóstico. Detalhamos as etapas, o que depende de terceiros e os custos recorrentes.'),
    ('As contas de anúncio ficam em nome da empresa?', 'Preferimos que sua empresa seja dona das contas e dos ativos. A MATRIZ recebe só as permissões necessárias para a gestão. Você acompanha os gastos e pode revogar o acesso, sem compartilhar senhas.'),
    ('Já apareço no Google Maps. Por que anunciar?', 'O Perfil da Empresa informa localização, horário e telefone. O anúncio pode destacar uma oferta em uma pesquisa. Conferimos os dados do perfil antes da campanha.'),
    ('Posso alcançar só os bairros onde atendo?', 'Configuramos as áreas disponíveis em cada plataforma e revisamos a origem dos contatos. A localização é aproximada.')]
def questions():
    groups=['Anúncios e investimento','Atendimento e materiais','Integrações e resultados','Contratação e alcance']
    panels=[]
    for title,(a,b) in zip(groups,[(0,4),(4,9),(9,13),(13,18)]):
        items=''.join(f'<details name="resposta"><summary>{q}</summary><p>{answer}</p></details>' for q,answer in FAQ[a:b])
        panels.append(f'<details name="perguntas"><summary>{title}</summary><div>{items}</div></details>')
    return '<section id="duvidas-trafego" class="container market-split"><h2>Dúvidas frequentes</h2><div class="questions">'+''.join(panels)+'</div></section>'

def diagnosis(whatsapp,contact):
    def field(name,title,maxlen=100,kind='text',auto='off',required=False):
        return f'<label>{title}<input name="{name}" type="{kind}" maxlength="{maxlen}" autocomplete="{auto}"{" required" if required else ""}></label>'
    def select(name,title,opts):
        return f'<label>{title}<select name="{name}"><option value="">A definir</option>{choices(opts)}</select></label>'
    topics=''.join(f'<label><input type="checkbox" name="services" value="{topic}">{topic}</label>' for topic in SERVICES)
    return f'''<section id="diagnostico" class="container market-pad market-split">
    <div><p class="overline">Diagnóstico comercial</p><h2>Por onde começamos?</h2><p>Conte o que sua empresa faz e onde você quer chegar. Gabriel Santana, da MATRIZ, recebe seu pedido pelo WhatsApp.</p>
    <a class="interest" id="email-instead" href="{e(contact)}">Prefiro pedir uma proposta por e-mail →</a></div>
    <form id="diagnosis" data-number="{whatsapp}" method="post" inert>
      <div class="wiz-top"><span id="step-title" role="status">Etapa 1 de 4</span><progress max="4" value="1" aria-label="Progresso do diagnóstico"></progress></div>
      <label class="honeypot" aria-hidden="true">Deixe vazio<input name="botcheck" autocomplete="off" tabindex="-1"></label>
      <fieldset><legend>O que você quer melhorar?</legend>
        <label>Principal objetivo<input required name="objective" maxlength="140" placeholder="Ex. Receber pedidos de orçamento na minha região"></label>
        <p>Serviços de interesse. Escolha quantos quiser.</p><div class="services-grid">{topics}</div>
        <p id="chosen-plan" role="status">Se estiver em dúvida, podemos orientar você.</p>
        {select("budget","Verba mensal para anúncios",['Até R$ 1.000','De R$ 1.001 a R$ 3.000','De R$ 3.001 a R$ 10.000','Acima de R$ 10.000','Quero orientação','Não pretendo anunciar agora'])}
      </fieldset>
      <fieldset hidden><legend>Sobre a empresa</legend>
        {field('company','Empresa',100,'text','organization',True)}
        <div class="pair">{field('sector','Segmento',80)}{field('region','Cidade ou região',100,'text','address-level2',True)}</div>
        {select('website','Possui site?',['Sim','Não','Em construção'])}
        {select('advertising','Já investe em anúncios?',['Sim','Já investi antes','Ainda não'])}
        {select('crm','Usa algum CRM?',['Sim','Não','Uso planilhas','Não sei'])}
      </fieldset>
      <fieldset hidden><legend>Como falar com você?</legend>
        {field('name','Nome',80,'text','name',True)}
        <div class="pair">{field('phone','Telefone ou WhatsApp',25,'tel','tel',True)}{field('email','E-mail',160,'email','email',True)}</div>
        <label>Informações adicionais (opcional)<textarea name="notes" maxlength="450" rows="3" placeholder="Evite incluir dados sensíveis ou informações de outras pessoas."></textarea></label>
      </fieldset>
      <fieldset hidden><legend>Confira seu pedido</legend>
        <div id="review"></div>
        <label class="authorize"><input type="checkbox" name="consent" required><span>Autorizo a MATRIZ a usar estes dados para responder ao meu pedido. Li a <a href="privacy.html" rel="noopener noreferrer" target="_blank">política de privacidade</a>.</span></label>
        <p>O WhatsApp vai abrir com o texto pronto. Confira e toque em enviar no aplicativo para concluir.</p>
      </fieldset>
      <p id="diagnosis-status" role="status"></p>
      <div class="wiz-buttons"><button type="button" id="back" hidden>Voltar</button><button type="submit" class="button primary">Continuar</button></div>
    </form>
    <noscript><a class="button primary" href="{e(contact)}">Pedir proposta</a></noscript>
    </section>'''

def page(google,examples,whatsapp,contact,lab_assets):
    body=''.join([intro(),ecosystem(),ads(google),commercial(),sites(examples),results(),simulator(),plans(),timeline(),questions(),diagnosis(whatsapp,contact)])
    return f'<div class="marketing" itemscope itemtype="https://schema.org/Service" data-modules="{lab_assets}"><meta itemprop="serviceType" content="Gestão de tráfego pago, CRM e automação comercial"><span itemprop="provider" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="MATRIZ"></span>{body}</div>'
