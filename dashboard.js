const DATA_EVENTO = new Date('2026-04-25T16:00:00-03:00'); // ajuste a data/hora

function atualizaTimer() {
  const agora = new Date();
  const diff = DATA_EVENTO - agora;

  const el = (id, v) => (document.getElementById(id).textContent = v);

  if (diff <= 0) {
    el('dias', 0); el('horas', 0); el('minutos', 0); el('segundos', 0);
    return;
  }

  const dias     = Math.floor(diff / (1000 * 60 * 60 * 24));
  const horas    = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutos  = Math.floor((diff / (1000 * 60)) % 60);
  const segundos = Math.floor((diff / 1000) % 60);

  el('dias', dias);
  el('horas', horas);
  el('minutos', minutos);
  el('segundos', segundos);
}
setInterval(atualizaTimer, 1000);
atualizaTimer();


(function () {
  const track   = document.querySelector('.car-track');
  const items   = Array.from(document.querySelectorAll('.car-item'));
  const prevBtn = document.querySelector('.car-btn.prev');
  const nextBtn = document.querySelector('.car-btn.next');
  const dotsBox = document.getElementById('carDots');
  const AUTOPLAY_MS = 4000;

  if (!track) return;

  // cria os pontinhos
  items.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(dot);
  });

  let index = 0;
  let timer = null;

  function setActiveDot() {
    [...dotsBox.children].forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  }

  function goTo(i) {
    index = (i + items.length) % items.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    setActiveDot();
    restartAutoplay();
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  function startAutoplay() {
    timer = setInterval(next, AUTOPLAY_MS);
  }
  function restartAutoplay() {
    clearInterval(timer);
    startAutoplay();
  }

  // pausa autoplay no hover (desktop)
  const carousel = document.getElementById('carousel');
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', startAutoplay);

  // init
  setActiveDot();
  startAutoplay();
})();

const formComent = document.getElementById('formComentario');
const lista = document.getElementById('listaComentarios');
const STORAGE_KEY = 'comentariosCasamento';

const AVATAR_COLORS = ['#b56549','#8d4a34','#d29b5f','#e7a34b','#c87f5a','#a66d4a'];

function getColorFor(name){
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function renderComentario({nome,msg,data}){
  const li = document.createElement('li');
  li.className = 'comment';

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = nome.trim()[0].toUpperCase();
  avatar.style.background = getColorFor(nome);

  const header = document.createElement('div');
  header.className = 'comment-header';

  const strong = document.createElement('strong');
  strong.textContent = nome;

  const time = document.createElement('time');
  time.textContent = data;

  header.appendChild(avatar);
  header.appendChild(strong);
  header.appendChild(time);

  const p = document.createElement('p');
  p.textContent = msg;

  li.appendChild(header);
  li.appendChild(p);
  return li;
}

function carregaComentarios(){
  if (!lista) return;
  const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  lista.innerHTML = '';
  arr.forEach(c => lista.appendChild(renderComentario(c)));
}

// Seed inicial (só se não tiver nada)
(function seedComentarios(){
  const existe = localStorage.getItem(STORAGE_KEY);
  if (existe) return;

  const seed = [
    {
      nome: 'Tio Ronaldo',
      msg: 'Que alegria ver vocês dando esse passo! Estarei lá vibrando por cada momento. Amo vocês!',
      data: new Date().toLocaleString('pt-BR')
    },
    {
      nome: 'Tia Priscilla',
      msg: 'Meus queridos, que Deus abençoe essa união linda. Já estou emocionada só de pensar no grande dia!',
      data: new Date().toLocaleString('pt-BR')
    },
    {
      nome: 'Primo Juan',
      msg: 'Partiu festa! Contem comigo pra tudo – e claro, para as melhores fotos! 😄',
      data: new Date().toLocaleString('pt-BR')
    }
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
})();

if (formComent) {
  formComent.addEventListener('submit', e => {
    e.preventDefault();
    const nome = document.getElementById('nomeComent').value.trim();
    const msg  = document.getElementById('msgComent').value.trim();
    if (!nome || !msg) return;

    const novo = { nome, msg, data: new Date().toLocaleString('pt-BR') };
    const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    arr.unshift(novo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));

    formComent.reset();
    carregaComentarios();
  });

  carregaComentarios();
}


const nomeVisitante = localStorage.getItem('nomeVisitante');
if (nomeVisitante) {
  console.log(`Bem-vindo(a), ${nomeVisitante}!`);
}

const overlay     = document.getElementById('giftOverlay');
const overlayImg  = overlay.querySelector('.gift-overlay__img');
const overlayTit  = document.getElementById('giftTitle');
const formCotas   = document.getElementById('formCotas');
const totalEl     = document.getElementById('giftTotal');
const btnConfirm  = document.getElementById('btnConfirmarCotas');
const btnClose    = overlay.querySelector('.gift-close');

const BTN_SELECTOR = '.gift-open';

const MAP_COTAS = {
  disney: [
    {nome:'Cota Passagem', valor:200},
    {nome:'Cota Ingresso Parque', valor:150},
    {nome:'Cota Hospedagem', valor:250}
  ],
  montanhas: [
    {nome:'Cota Chalé', valor:180},
    {nome:'Passeio guiado', valor:120},
    {nome:'Jantar especial', valor:100}
  ],
  jantar: [
    {nome:'Menu degustação', valor:90},
    {nome:'Vinho', valor:70}
  ],
  praia: [
    {nome:'Cota Hotel', valor:220},
    {nome:'Passeio de barco', valor:130}
  ],
  panelas: [
    {nome:'Panela 1', valor:60},
    {nome:'Panela 2', valor:60},
    {nome:'Panela 3', valor:60}
  ],
  cachorro: [
    {nome:'Ração 3 meses', valor:80},
    {nome:'Veterinário', valor:120}
  ]
};

function formatBR(n){
  return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
}

function renderCotas(id){
  const cotas = MAP_COTAS[id] || [];
  formCotas.innerHTML = cotas.map((c, i)=>`
    <div class="cota">
      <input type="checkbox" name="c${i}" value="${c.valor}" data-index="${i}">
      <div>
        <strong>${c.nome}</strong><br>
        <span>${formatBR(c.valor)}</span>
      </div>
      <input type="number" min="1" value="1" disabled data-qty-for="c${i}">
      <button type="button" class="btn-secondary" data-presentear="${i}">Presentear</button>
    </div>
  `).join('');
}

function calcTotal(){
  let total = 0;
  formCotas.querySelectorAll('input[type="checkbox"]:checked').forEach(chk=>{
    const valor = Number(chk.value);
    const qty   = Number(formCotas.querySelector(`[data-qty-for="${chk.name}"]`).value);
    total += valor * qty;
  });
  totalEl.textContent = formatBR(total);
}

function openGift({title,img,id}){
  overlayImg.style.backgroundImage = `url('${img}')`;
  overlayTit.textContent = title;
  renderCotas(id);
  overlay.classList.add('is-open');
  document.body.classList.add('body-locked');
  calcTotal();
}

function closeGift(){
  overlay.classList.remove('is-open');
  document.body.classList.remove('body-locked');
}

/* Delegação de eventos */
document.addEventListener('click', e=>{
  const btnOpen = e.target.closest(BTN_SELECTOR);
  if(btnOpen){
    openGift({
      title: btnOpen.dataset.title,
      img: btnOpen.dataset.img,
      id:  btnOpen.dataset.id
    });
    return;
  }

  // botão presentear individual (marca checkbox)
  if(e.target.dataset.presentear !== undefined){
    const idx = e.target.dataset.presentear;
    const chk = formCotas.querySelector(`input[name="c${idx}"]`);
    chk.checked = true;
    const qty = formCotas.querySelector(`[data-qty-for="c${idx}"]`);
    qty.disabled = false;
    calcTotal();
  }
});

formCotas.addEventListener('change', e=>{
  const t = e.target;

  // checkbox habilita/desabilita qty
  if(t.type === 'checkbox'){
    const qty = formCotas.querySelector(`[data-qty-for="${t.name}"]`);
    qty.disabled = !t.checked;
    calcTotal();
  }

  if(t.type === 'number'){
    if(t.value < 1) t.value = 1;
    calcTotal();
  }
});

btnConfirm.addEventListener('click', ()=>{
  alert(`Obrigado! Total das cotas selecionadas: ${totalEl.textContent}`);
  closeGift();
});

btnClose.addEventListener('click', closeGift);
overlay.addEventListener('click', e=>{
  if(e.target === overlay) closeGift();
});

// Scroll reveal
const opts = { threshold: 0.15 }; 
const io = new IntersectionObserver((entries, obs)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('show');
      obs.unobserve(entry.target); 
    }
  });
}, opts);

document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

function verificarLogin() {
  return fetch('verificar_login.php', {
    method: 'GET',
    credentials: 'include'
  })
  .then(res => res.json())
  .then(data => {
    if (!data.logado) {
      alert("Sua sessão foi encerrada.");
      window.location.href = "../index.html";
      return false;
    }
    return true;
  });
}

verificarLogin().then((logado) => {
  if (logado) {
    setInterval(verificarLogin, 30000); 
  }
});

function inicializarCarrossel() {
  const track   = document.querySelector('.car-track');
  const items   = Array.from(document.querySelectorAll('.car-item'));
  const prevBtn = document.querySelector('.car-btn.prev');
  const nextBtn = document.querySelector('.car-btn.next');
  const dotsBox = document.getElementById('carDots');
  const carousel = document.getElementById('carousel');

  if (!track || items.length === 0) return;

  let index = 0;
  
  function setActiveDot() {
    [...dotsBox.children].forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  }

  function goTo(i) {
  index = (i + items.length) % items.length;
  track.style.transform = `translateX(-${index * 100}%)`;
  setActiveDot();
}


  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }


  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);


  setActiveDot();
  startAutoplay();
}


document.addEventListener('DOMContentLoaded', () => {
  const carTrack = document.getElementById('carTrack');
  const carDots  = document.getElementById('carDots');

  fetch('../painelFotografo/listar_fotos.php')
    .then(res => res.json())
    .then(data => {
      if (!data.fotos || !data.fotos.length) return;

      carTrack.innerHTML = '';
      carDots.innerHTML = '';

      data.fotos.forEach((foto, index) => {
      const item = document.createElement('div');
      item.className = 'car-item';
      item.innerHTML = `<img src="../fotos/${foto}" alt="Momento ${index + 1}">`;
      carTrack.appendChild(item);

      const dot = document.createElement('span');
      dot.className = 'car-dot';
      if (index === 0) dot.classList.add('active');
      dot.dataset.index = index;
      carDots.appendChild(dot);
    });
      inicializarCarrossel(); 
    });
});
