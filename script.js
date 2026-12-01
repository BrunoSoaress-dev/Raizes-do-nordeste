
const products = [
  {
    id: 1,
    name: "Baião de dois",
    category: "Pratos",
    price: 29.9,
    desc: "Arroz, feijão-fradinho, queijo coalho e cheiro-verde.",
    tag: "MAIS PEDIDO",
    image: "img/baiao.webp",
  },
  {
    id: 2,
    name: "Carne de sol com macaxeira",
    category: "Pratos",
    price: 36.9,
    desc: "Carne de sol acebolada, macaxeira e manteiga de garrafa.",
    tag: "DA CASA",
    image: "img/carne-de-sol.webp",
  },
  {
    id: 3,
    name: "Cuscuz nordestino",
    category: "Pratos",
    price: 22.9,
    desc: "Cuscuz de milho com ovos, queijo coalho e manteiga.",
    tag: "TRADICIONAL",
    image: "img/cuscuz.webp",
  },
  {
    id: 4,
    name: "Sanduíche sertanejo",
    category: "Lanches",
    price: 24.9,
    desc: "Pão artesanal, carne desfiada, queijo e molho da casa.",
    tag: "NOVIDADE",
    image: "img/sanduiche.webp",
  },
  {
    id: 5,
    name: "Tapioca de queijo",
    category: "Lanches",
    price: 16.9,
    desc: "Tapioca feita na hora com queijo coalho tostado.",
    tag: "SEM GLÚTEN",
    image: "img/tapioca.webp",
  },
  {
    id: 6,
    name: "Macaxeira frita",
    category: "Acompanhamentos",
    price: 12.9,
    desc: "Porção crocante com toque de páprica e ervas.",
    tag: "PARA COMPARTILHAR",
    image: "img/macaxeira-frita.webp",
  },
  {
    id: 7,
    name: "Suco de cajá",
    category: "Bebidas",
    price: 9.9,
    desc: "Polpa de cajá batida e servida bem gelada.",
    tag: "REGIONAL",
    image: "img/suco-caja.webp",
  },
  {
    id: 8,
    name: "Guaraná natural",
    category: "Bebidas",
    price: 7.9,
    desc: "Bebida gaseificada gelada, lata 350 ml.",
    tag: "GELADINHO",
    image: "img/pepsi.webp",
  },
  {
    id: 9,
    name: "Cartola",
    category: "Sobremesas",
    price: 14.9,
    desc: "Banana na chapa, queijo, canela e açúcar.",
    tag: "DOCE REGIONAL",
    image: "img/Cartola_Nordestina.webp",
  },
];

let cart = [];
let activeCategory = "Todos";
let coupon = false;
let selectedUnit = "Barueri · Centro";

const $ = (s) => document.querySelector(s);

const money = (n) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

function renderProducts() {
  const term = $("#searchInput").value.toLowerCase();

  const list = products.filter(
    (p) =>
      (activeCategory === "Todos" ||
        p.category === activeCategory) &&
      (p.name.toLowerCase().includes(term) ||
        p.desc.toLowerCase().includes(term))
  );

  $("#productGrid").innerHTML = list.length
    ? list
        .map(
          (p) => `
          <article class="product-card">
            <div class="product-image">
              <img src="${p.image}" alt="${p.name}" loading="lazy">
              <span class="product-tag">${p.tag}</span>
            </div>

            <div class="product-info">
              <h3>${p.name}</h3>
              <p>${p.desc}</p>

              <div class="product-bottom">
                <span class="price">${money(p.price)}</span>

                <button
                  class="add-btn"
                  data-add="${p.id}"
                  aria-label="Adicionar ${p.name}"
                >+</button>
              </div>
            </div>
          </article>
        `
        )
        .join("")
    : '<p class="empty-cart">Nenhum item encontrado. Tente outra busca.</p>';
}

function add(id) {
  const p = products.find((x) => x.id === id);
  const item = cart.find((x) => x.id === id);

  item ? item.qty++ : cart.push({ ...p, qty: 1 });

  renderCart();
  toast(`${p.name} adicionado à sacola.`);
}

function changeQty(id, delta) {
  const item = cart.find((x) => x.id === id);

  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter((x) => x.id !== id);
  }

  renderCart();
}

function totals() {
  const sub = cart.reduce((s, x) => s + x.price * x.qty, 0);
  const disc = coupon ? sub * 0.1 : 0;

  return {
    sub,
    disc,
    total: sub - disc,
  };
}

function renderCart() {
  const count = cart.reduce((s, x) => s + x.qty, 0);
  const t = totals();

  $("#cartCount").textContent = count;
  $("#drawerCount").textContent = `(${count})`;

  $("#cartItems").innerHTML = cart.length
    ? cart
        .map(
          (x) => `
          <div class="cart-item">
            <img src="${x.image}" alt="">

            <div>
              <h4>${x.name}</h4>
              <small>${money(x.price)} / unidade</small>

              <div class="qty">
                <button data-qty="${x.id}" data-delta="-1">−</button>
                <span>${x.qty}</span>
                <button data-qty="${x.id}" data-delta="1">+</button>
              </div>
            </div>

            <strong class="item-price">
              ${money(x.price * x.qty)}
            </strong>
          </div>
        `
        )
        .join("")
    : '<div class="empty-cart">Sua sacola ainda está vazia.<br>Escolha algo gostoso no cardápio!</div>';

  $("#subtotal").textContent = money(t.sub);
  $("#discount").textContent = "- " + money(t.disc);
  $("#total").textContent = money(t.total);

  $("#discountRow").hidden = !coupon || !t.disc;
  $("#checkoutBtn").disabled = !cart.length;
  $("#checkoutBtn").style.opacity = cart.length ? 1 : 0.5;
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#overlay").classList.add("show");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
}

function closeLayers() {
  $("#cartDrawer").classList.remove("open");
  $("#overlay").classList.remove("show");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#modal").classList.remove("show");
}

function showModal(html) {
  $("#modalContent").innerHTML = html;
  $("#modal").classList.add("show");
}

let toastTimer;

function toast(msg) {
  const el = $("#toast");

  el.textContent = msg;
  el.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(
    () => el.classList.remove("show"),
    2600
  );
}

function checkout() {
  const t = totals();

  showModal(`
    <span class="eyebrow">QUASE LÁ</span>
    <h2>Finalizar pedido</h2>

    <p>
      Informe os dados necessários para identificar seu pedido.
      Nesta demonstração, os dados não são enviados a um servidor.
    </p>

    <form id="checkoutForm">
      <label class="form-field">
        <span>Nome completo *</span>
        <input name="name" required minlength="3"
          placeholder="Como podemos chamar você?">
      </label>

      <label class="form-field">
        <span>E-mail *</span>
        <input name="email" type="email" required
          placeholder="voce@email.com">
      </label>

      <label class="form-field">
        <span>Forma de retirada</span>
        <select name="pickup">
          <option>Retirar no balcão</option>
          <option>Retirar no totem da unidade</option>
        </select>
      </label>

      <div class="summary-box">
        <b>Resumo</b><br>
        ${cart.map((x) => `${x.qty}× ${x.name}`).join("<br>")}
        <hr>
        Total: <b>${money(t.total)}</b><br>
        Unidade: ${selectedUnit}
      </div>

      <label class="form-check">
        <input type="checkbox" required>
        Li e concordo com o uso dos dados necessários para
        processar este pedido, conforme a Política de Privacidade. *
      </label>

      <label class="form-check">
        <input type="checkbox" name="marketing">
        Quero receber promoções e novidades por e-mail (opcional).
      </label>

      <button class="btn btn-primary full" type="submit">
        Ir para pagamento demonstrativo →
      </button>
    </form>
  `);

  $("#checkoutForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const order = Math.floor(10000 + Math.random() * 89999);
    const name = new FormData(e.target).get("name");

    showModal(`
      <span class="eyebrow">PEDIDO REGISTRADO</span>
      <h2>Obrigado, ${name.split(" ")[0]}!</h2>

      <p>
        Seu pedido <b>#${order}</b> foi criado para a unidade
        ${selectedUnit}.
      </p>

      <div class="summary-box">
        <b>Status:</b> Aguardando pagamento<br>
        <b>Pagamento:</b> Redirecionamento simulado para serviço externo<br>
        <b>Total:</b> ${money(t.total)}
      </div>

      <p>
        Em um ambiente real, o sistema enviaria a solicitação
        ao provedor de pagamento e aguardaria a confirmação
        por retorno seguro. Aqui, nenhuma cobrança é realizada.
      </p>

      <button class="btn btn-primary full" id="simulatePay">
        Simular pagamento aprovado
      </button>

      <button class="text-button full" id="simulateFail">
        Simular pagamento recusado
      </button>
    `);

    $("#simulatePay").onclick = () =>
      finishOrder(
        order,
        "Pagamento aprovado",
        "Seu pedido foi encaminhado para a cozinha."
      );

    $("#simulateFail").onclick = () =>
      finishOrder(
        order,
        "Pagamento não aprovado",
        "Nenhuma cobrança foi realizada. Você pode tentar novamente."
      );
  });
}

function finishOrder(order, status, message) {
  showModal(`
    <span class="eyebrow">ATUALIZAÇÃO DO PEDIDO #${order}</span>
    <h2>${status}</h2>
    <p>${message}</p>

    <div class="summary-box">
      Status atual:
      <b>
        ${
          status === "Pagamento aprovado"
            ? "Em preparação"
            : "Aguardando nova tentativa"
        }
      </b><br>
      Você pode acompanhar o andamento nesta tela de demonstração.
    </div>

    <button class="btn btn-primary full" id="doneBtn">
      Voltar ao cardápio
    </button>
  `);

  $("#doneBtn").onclick = () => {
    cart = [];
    coupon = false;

    renderCart();
    closeLayers();

    toast("Pedido demonstrativo finalizado.");
  };
}

function login() {
  showModal(`
    <span class="eyebrow">BEM-VINDO DE VOLTA</span>
    <h2>Acesse sua conta</h2>

    <p>
      Entre para acompanhar pedidos e consultar seus pontos Raízes+.
    </p>

    <form id="loginForm">
      <label class="form-field">
        <span>E-mail</span>
        <input type="email" required placeholder="voce@email.com">
      </label>

      <label class="form-field">
        <span>Senha</span>
        <input type="password" required minlength="4"
          placeholder="Sua senha">
      </label>

      <button class="btn btn-primary full">Entrar</button>

      <p class="hint">
        Demonstração acadêmica: autenticação real não está conectada.
      </p>
    </form>
  `);

  $("#loginForm").onsubmit = (e) => {
    e.preventDefault();

    closeLayers();

    toast(
      "Acesso demonstrativo: conecte um back-end para autenticação real."
    );
  };
}

function unitModal() {
  showModal(`
    <span class="eyebrow">ESCOLHA ONDE RETIRAR</span>
    <h2>Sua unidade</h2>

    <p>
      O cardápio e a disponibilidade podem variar de acordo
      com a unidade selecionada.
    </p>

    <label class="form-field">
      <span>Unidade</span>
      <select id="unitChoice">
        <option>Barueri · Centro</option>
        <option>Carapicuíba · Centro</option>
        <option>Osasco · Vila Yara</option>
      </select>
    </label>

    <button class="btn btn-primary full" id="saveUnit">
      Confirmar unidade
    </button>
  `);

  $("#unitChoice").value = selectedUnit;

  $("#saveUnit").onclick = () => {
    selectedUnit = $("#unitChoice").value;
    $("#unitLabel").textContent = selectedUnit;

    closeLayers();

    toast("Unidade atualizada.");
  };
}

function privacy() {
  showModal(`
    <span class="eyebrow">TRANSPARÊNCIA E CONTROLE</span>
    <h2>Política de privacidade</h2>

    <p>
      Este protótipo coleta apenas os dados digitados nos formulários
      durante a simulação local. Em uma implantação real, nome e
      e-mail seriam tratados para identificar o pedido, autenticar
      a conta e prestar o serviço solicitado.
    </p>

    <p>
      O envio de ofertas e campanhas depende de consentimento
      opcional, separado da contratação. O usuário poderá revogar
      essa autorização e solicitar acesso, correção ou exclusão
      de dados, observadas as obrigações legais de retenção.
    </p>

    <p>
      O pagamento é processado por provedor externo: os dados de
      cartão não devem ser armazenados pela interface da lanchonete.
      A integração deve utilizar conexão segura e retorno autenticado
      do provedor.
    </p>

    <p>
      <b>Controlador:</b> Rede Raízes do Nordeste
      (empresa fictícia para fins acadêmicos).
      Esta política é demonstrativa e deverá ser revisada
      juridicamente antes de uso real.
    </p>

    <button class="btn btn-primary full" data-close>
      Entendi
    </button>
  `);
}

// EVENTOS GERAIS
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add]");

  if (addBtn) {
    add(Number(addBtn.dataset.add));
  }

  const qty = e.target.closest("[data-qty]");

  if (qty) {
    changeQty(
      Number(qty.dataset.qty),
      Number(qty.dataset.delta)
    );
  }

  if (e.target.matches("[data-close]")) {
    closeLayers();
  }
});

// CATEGORIAS DO CARDÁPIO
$("#categoryTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-category]");

  if (!b) return;

  activeCategory = b.dataset.category;

  $("#categoryTabs")
    .querySelectorAll("button")
    .forEach((x) =>
      x.classList.toggle("active", x === b)
    );

  renderProducts();
});

// BUSCA DE PRODUTOS
$("#searchInput").addEventListener("input", renderProducts);

// CARRINHO
$("#openCart").onclick = openCart;
$("#overlay").onclick = closeLayers;
$("#checkoutBtn").onclick = checkout;

// LOGIN
$("#loginBtn").onclick = login;

// UNIDADE
$("#changeUnit").onclick = unitModal;

// FIDELIDADE
$("#loyaltyBtn").onclick = () =>
  showModal(`
    <span class="eyebrow">RAÍZES+</span>
    <h2>Seus pontos começam aqui.</h2>

    <p>
      Faça login ou crie uma conta para acompanhar seu saldo
      e trocar pontos por recompensas. A regra demonstrativa
      é de 1 ponto por R$ 1 em compras aprovadas.
    </p>

    <button class="btn btn-primary full" id="loyaltyLogin">
      Entrar ou cadastrar
    </button>
  `);

document.addEventListener("click", (e) => {
  if (e.target.id === "loyaltyLogin") {
    login();
  }
});

// CUPOM DE DESCONTO
$("#applyCoupon").onclick = () => {
  if (
    $("#couponInput").value.trim().toUpperCase() === "RAIZES10"
  ) {
    coupon = true;

    $("#couponMessage").textContent =
      "Cupom aplicado: 10% de desconto.";

    renderCart();
  } else {
    $("#couponMessage").textContent =
      "Cupom não encontrado. Tente RAIZES10.";
  }
};

// PRIVACIDADE E LGPD
const privacyBanner = $("#privacyBanner");
const privacyAccept = $("#privacyAccept");
const privacyReject = $("#privacyReject");
const privacyLink = $("#privacyLink");

// Exibe o aviso sempre que a página é carregada
if (privacyBanner) {
  privacyBanner.hidden = false;
  privacyBanner.classList.remove("hidden");
}

// Aceitar preferências
if (privacyAccept && privacyBanner) {
  privacyAccept.onclick = () => {
    privacyBanner.hidden = true;
    privacyBanner.classList.add("hidden");

    toast("Preferências de privacidade salvas.");
  };
}

// Rejeitar opcionais
if (privacyReject && privacyBanner) {
  privacyReject.onclick = () => {
    privacyBanner.hidden = true;
    privacyBanner.classList.add("hidden");

    toast("Somente dados necessários serão utilizados.");
  };
}

// Abrir política de privacidade
if (privacyLink) {
  privacyLink.onclick = (e) => {
    e.preventDefault();
    privacy();
  };
}

// SELEÇÃO DE CANAIS
$("#channelSelect").onchange = (e) => {
  const c = e.target.value;

  document.body.dataset.channel = c;

  toast(
    c === "totem"
      ? "Modo totem selecionado (simulação)."
      : c === "app"
      ? "Modo aplicativo selecionado (simulação)."
      : "Modo web selecionado."
  );
};

// MENU MOBILE
$("#menuToggle").onclick = () =>
  showModal(`
    <h2>Navegação</h2>

    <p><a href="#cardapio" data-close>Cardápio</a></p>
    <p><a href="#fidelidade" data-close>Fidelidade</a></p>
    <p><a href="#sobre" data-close>Nossa história</a></p>
  `);

// RENDERIZAÇÃO INICIAL
renderProducts();
renderCart();
