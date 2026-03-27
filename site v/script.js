// ==================== MATRIX BACKGROUND ====================
const canvas = document.getElementById('matrixCanvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";
    const fontSize = 14;
    let columns = canvas.width / fontSize;
    let drops = [];
    
    function init() {
        columns = canvas.width / fontSize;
        drops = [];
        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100;
        }
    }
    
    function draw() {
        ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#0f0';
        ctx.font = fontSize + 'px monospace';
        
        for (let i = 0; i < drops.length; i++) {
            const char = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(char, i * fontSize, drops[i] * fontSize);
            
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }
    
    init();
    setInterval(draw, 35);
    window.addEventListener('resize', init);
}

// ==================== TYPING EFFECT ====================
const typingElement = document.querySelector('.typing');
if (typingElement) {
    const texts = ['Soluções em tecnologia', 'Manutenção de celulares', 'Produtos de informática'];
    let index = 0;
    
    function type() {
        typingElement.style.width = 'auto';
        typingElement.style.whiteSpace = 'nowrap';
        typingElement.style.overflow = 'hidden';
        typingElement.textContent = texts[index];
        index = (index + 1) % texts.length;
        setTimeout(type, 3000);
    }
    type();
}

// ==================== DADOS GLOBAIS ====================
let users = JSON.parse(localStorage.getItem('techfix_users')) || [];
let products = JSON.parse(localStorage.getItem('techfix_products')) || [];
let cart = JSON.parse(localStorage.getItem('techfix_cart')) || [];
let appliedCupom = null;
let freight = 0;
let freightOption = null;

// Cupons disponíveis
const cupons = {
    'TECH10': { desconto: 10, tipo: 'percentual' },
    'TECH20': { desconto: 20, tipo: 'percentual' },
    'FRETEGRATIS': { desconto: 0, tipo: 'frete_gratis' },
    'TECHFIX50': { desconto: 50, tipo: 'percentual' }
};

// Se não houver produtos, adicionar produtos padrão
if (products.length === 0) {
    products = [
        {
            nome: "Fone Bluetooth",
            preco: 199.90,
            desc: "Fone sem fio com qualidade de som excepcional",
            imagem: "fa-headphones",
            estoque: 10
        },
        {
            nome: "Mouse Gamer",
            preco: 149.90,
            desc: "Mouse com RGB e 7 botões programáveis",
            imagem: "fa-mouse",
            estoque: 5
        },
        {
            nome: "Teclado Mecânico",
            preco: 299.90,
            desc: "Teclado mecânico RGB switch blue",
            imagem: "fa-keyboard",
            estoque: 8
        },
        {
            nome: "Monitor 24",
            preco: 899.90,
            desc: "Monitor LED Full HD 75Hz",
            imagem: "fa-tv",
            estoque: 3
        },
        {
            nome: "SSD 480GB",
            preco: 249.90,
            desc: "SSD SATA III leitura 500MB/s",
            imagem: "fa-hdd",
            estoque: 15
        },
        {
            nome: "Carregador Portátil",
            preco: 89.90,
            desc: "Power bank 10000mAh",
            imagem: "fa-battery-full",
            estoque: 20
        }
    ];
    localStorage.setItem('techfix_products', JSON.stringify(products));
}

// ==================== FUNÇÕES AUXILIARES ====================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'block';
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) {
        // Criar toast se não existir
        const newToast = document.createElement('div');
        newToast.id = 'toast';
        newToast.className = `toast ${type}`;
        newToast.textContent = message;
        document.body.appendChild(newToast);
        setTimeout(() => {
            newToast.style.display = 'none';
        }, 3000);
        return;
    }
    
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

// ==================== LOGIN/CADASTRO ====================
// Tab Switching
const tabBtns = document.querySelectorAll('.tab-btn');
const forms = document.querySelectorAll('.auth-form');

if (tabBtns.length > 0) {
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            forms.forEach(form => form.classList.remove('active'));
            document.getElementById(`${tab}Form`).classList.add('active');
        });
    });
}

// Cadastro
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nome = document.getElementById('regNome').value;
        const email = document.getElementById('regEmail').value;
        const telefone = document.getElementById('regTelefone').value;
        const senha = document.getElementById('regSenha').value;
        const confirmar = document.getElementById('regConfirmar').value;
        const msg = document.getElementById('registerMessage');
        
        if (senha !== confirmar) {
            msg.textContent = 'As senhas não coincidem';
            msg.className = 'auth-message error';
            return;
        }
        
        if (users.find(u => u.email === email)) {
            msg.textContent = 'E-mail já cadastrado';
            msg.className = 'auth-message error';
            return;
        }
        
        users.push({ nome, email, telefone, senha });
        localStorage.setItem('techfix_users', JSON.stringify(users));
        
        msg.textContent = 'Cadastro realizado com sucesso!';
        msg.className = 'auth-message success';
        
        setTimeout(() => {
            registerForm.reset();
            msg.textContent = '';
            msg.className = 'auth-message';
        }, 2000);
    });
}

// Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const senha = document.getElementById('loginPassword').value;
        const msg = document.getElementById('loginMessage');
        
        const user = users.find(u => u.email === email && u.senha === senha);
        
        if (user) {
            localStorage.setItem('techfix_logged', JSON.stringify(user));
            msg.textContent = 'Login realizado! Redirecionando...';
            msg.className = 'auth-message success';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            msg.textContent = 'E-mail ou senha incorretos';
            msg.className = 'auth-message error';
        }
    });
}

// ==================== ADMIN ====================
// Navegação Admin
const adminNavs = document.querySelectorAll('.admin-nav');
const adminPages = document.querySelectorAll('.admin-page');

if (adminNavs.length > 0) {
    adminNavs.forEach(nav => {
        nav.addEventListener('click', (e) => {
            e.preventDefault();
            const page = nav.dataset.page;
            
            adminNavs.forEach(n => n.classList.remove('active'));
            nav.classList.add('active');
            adminPages.forEach(p => p.classList.remove('active'));
            document.getElementById(page).classList.add('active');
        });
    });
}

// Atualizar Dashboard
function updateDashboard() {
    const totalProdutos = document.getElementById('totalProdutos');
    const totalClientes = document.getElementById('totalClientes');
    
    if (totalProdutos) totalProdutos.textContent = products.length;
    if (totalClientes) totalClientes.textContent = users.length;
}

// Listar Produtos no Admin
function listProducts() {
    const container = document.getElementById('productsList');
    if (!container) return;
    
    container.innerHTML = '';
    products.forEach((prod, index) => {
        const div = document.createElement('div');
        div.className = 'product-item';
        div.innerHTML = `
            <div>
                <strong>${prod.nome}</strong> - R$ ${parseFloat(prod.preco).toFixed(2)}
                <p style="font-size:0.8rem; color:#888">${prod.desc || ''}</p>
                <small>Estoque: ${prod.estoque || 0} unidades</small>
            </div>
            <button class="delete-btn" onclick="deleteProduct(${index})">Excluir</button>
        `;
        container.appendChild(div);
    });
}

// Adicionar Produto
const productForm = document.getElementById('productForm');
if (productForm) {
    productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nome = document.getElementById('prodNome').value;
        const preco = parseFloat(document.getElementById('prodPreco').value);
        const desc = document.getElementById('prodDesc').value;
        const estoque = parseInt(document.getElementById('prodEstoque')?.value) || 0;
        
        products.push({ nome, preco, desc, imagem: "fa-box", estoque });
        localStorage.setItem('techfix_products', JSON.stringify(products));
        
        productForm.reset();
        listProducts();
        updateDashboard();
        loadProductsSlider();
        
        showToast('Produto adicionado!', 'success');
    });
}

// Deletar Produto
window.deleteProduct = function(index) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
        products.splice(index, 1);
        localStorage.setItem('techfix_products', JSON.stringify(products));
        listProducts();
        updateDashboard();
        loadProductsSlider();
        showToast('Produto removido!', 'info');
    }
};

// Listar Clientes
function listClients() {
    const container = document.getElementById('clientsList');
    if (!container) return;
    
    container.innerHTML = '';
    users.forEach(user => {
        const div = document.createElement('div');
        div.className = 'client-item';
        div.innerHTML = `
            <div>
                <strong>${user.nome}</strong><br>
                ${user.email} | ${user.telefone}
            </div>
        `;
        container.appendChild(div);
    });
}

// Configurações
const settingsForm = document.getElementById('settingsForm');
if (settingsForm) {
    const savedWhatsapp = localStorage.getItem('whatsappNumber');
    const savedColor = localStorage.getItem('primaryColor');
    
    if (savedWhatsapp) document.getElementById('whatsappNumber').value = savedWhatsapp;
    if (savedColor) {
        document.getElementById('primaryColor').value = savedColor;
        document.documentElement.style.setProperty('--primary', savedColor);
    }
    
    settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const whatsapp = document.getElementById('whatsappNumber').value;
        const color = document.getElementById('primaryColor').value;
        
        localStorage.setItem('whatsappNumber', whatsapp);
        localStorage.setItem('primaryColor', color);
        document.documentElement.style.setProperty('--primary', color);
        
        showToast('Configurações salvas!', 'success');
    });
}

// Inicializar Admin
if (document.querySelector('.admin-container')) {
    updateDashboard();
    listProducts();
    listClients();
}

// ==================== HAMBURGER MENU ====================
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });
}

// Fechar menu ao clicar em um link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger?.classList.remove('active');
        navLinks?.classList.remove('active');
    });
});

// ==================== PRODUTOS (Carrossel) ====================
function loadProductsSlider() {
    const slider = document.getElementById('productsSlider');
    if (!slider) return;
    
    slider.innerHTML = '';
    
    products.forEach((prod, index) => {
        const slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML = `
            <div class="product-card">
                <div class="product-image">
                    <i class="fas ${prod.imagem || 'fa-box'}"></i>
                </div>
                <div class="product-info">
                    <h3>${prod.nome}</h3>
                    <p class="product-description">${prod.desc || ''}</p>
                    <p class="product-price">R$ ${prod.preco.toFixed(2)}</p>
                    <p class="product-stock ${prod.estoque <= 0 ? 'out' : ''}">
                        ${prod.estoque > 0 ? `📦 ${prod.estoque} unidades` : '❌ Fora de estoque'}
                    </p>
                    <button class="btn-buy" onclick="addToCart(${index})" ${prod.estoque <= 0 ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus"></i> Adicionar ao carrinho
                    </button>
                </div>
            </div>
        `;
        slider.appendChild(slide);
    });
    
    // Inicializar Swiper (se existir)
    if (typeof Swiper !== 'undefined') {
        new Swiper('.products-slider', {
            slidesPerView: 1,
            spaceBetween: 20,
            loop: true,
            autoplay: {
                delay: 3000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
            breakpoints: {
                640: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
            },
        });
    }
}

// ==================== VÍDEO ====================
function setupVideo() {
    const videoPlaceholder = document.getElementById('videoPlaceholder');
    const video = document.getElementById('presentationVideo');
    
    if (!videoPlaceholder || !video) return;
    
    // Verificar se há vídeo salvo no localStorage
    const savedVideo = localStorage.getItem('techfix_video');
    if (savedVideo) {
        video.src = savedVideo;
        videoPlaceholder.classList.add('hidden');
    }
    
    videoPlaceholder.addEventListener('click', () => {
        if (!localStorage.getItem('techfix_video')) {
            showToast('Nenhum vídeo cadastrado. Acesse o admin para fazer upload.', 'info');
            return;
        }
        video.play();
        videoPlaceholder.classList.add('hidden');
    });
}

// ==================== FORMULÁRIOS ====================
// Contato
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
        contactForm.reset();
    });
}

// Newsletter
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Inscrição realizada! Você receberá nossas novidades.', 'success');
        newsletterForm.reset();
    });
}

// ==================== CARRINHO ====================
// Função para adicionar ao carrinho
function addToCart(productId) {
    const product = products[productId];
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            nome: product.nome,
            preco: product.preco,
            quantity: 1,
            imagem: product.imagem || 'fa-box'
        });
    }
    
    localStorage.setItem('techfix_cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
    
    showToast(`${product.nome} adicionado ao carrinho!`, 'success');
}

// Atualizar contador do carrinho
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = total;
        
        cartCount.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
        }, 200);
    }
}

// Renderizar itens do carrinho
function renderCartItems() {
    const container = document.getElementById('cartItemsList');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
                <button onclick="closeModal('cartModal')" class="btn btn-primary">
                    Continuar comprando
                </button>
            </div>
        `;
        updateCartSummary();
        return;
    }
    
    container.innerHTML = '';
    
    cart.forEach((item, index) => {
        const subtotal = item.preco * item.quantity;
        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-image">
                    <i class="fas ${item.imagem || 'fa-box'}"></i>
                </div>
                <div class="cart-item-details">
                    <h4>${item.nome}</h4>
                    <p class="price">R$ ${item.preco.toFixed(2)}</p>
                </div>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">
                    <i class="fas fa-minus"></i>
                </button>
                <span class="quantity-value">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <div class="cart-item-subtotal">
                R$ ${subtotal.toFixed(2)}
            </div>
            <div>
                <button class="remove-item-btn" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(row);
    });
    
    updateCartSummary();
}

// Atualizar quantidade
function updateQuantity(index, change) {
    const item = cart[index];
    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
        removeFromCart(index);
    } else {
        item.quantity = newQuantity;
        localStorage.setItem('techfix_cart', JSON.stringify(cart));
        renderCartItems();
        updateCartCount();
    }
}

// Remover do carrinho
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('techfix_cart', JSON.stringify(cart));
    renderCartItems();
    updateCartCount();
    showToast('Item removido do carrinho', 'info');
}

// Calcular subtotal
function calculateSubtotal() {
    return cart.reduce((sum, item) => sum + (item.preco * item.quantity), 0);
}

// Calcular desconto do cupom
function calculateDiscount(subtotal) {
    if (!appliedCupom) return 0;
    
    const cupom = cupons[appliedCupom];
    if (!cupom) return 0;
    
    if (cupom.tipo === 'percentual') {
        return (subtotal * cupom.desconto) / 100;
    }
    return 0;
}

// Calcular frete
function calculateFreight(cep) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const prefix = cep.substring(0, 5);
            let valor = 0;
            let prazo = '';
            
            if (prefix >= '01000' && prefix <= '05999') {
                valor = 15.00;
                prazo = '1 dia útil';
            } else if (prefix >= '06000' && prefix <= '09999') {
                valor = 20.00;
                prazo = '2 dias úteis';
            } else if (prefix >= '10000' && prefix <= '19999') {
                valor = 25.00;
                prazo = '3 dias úteis';
            } else {
                valor = 35.00;
                prazo = '5 dias úteis';
            }
            
            resolve({ valor, prazo });
        }, 500);
    });
}

// Atualizar resumo do pedido
function updateCartSummary() {
    const subtotal = calculateSubtotal();
    const desconto = calculateDiscount(subtotal);
    const subtotalComDesconto = subtotal - desconto;
    const total = subtotalComDesconto + freight;
    
    const subtotalEl = document.getElementById('cartSubtotal');
    const totalEl = document.getElementById('cartTotal');
    const freteEl = document.getElementById('cartFrete');
    
    if (subtotalEl) subtotalEl.textContent = `R$ ${subtotal.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `R$ ${total.toFixed(2)}`;
    if (freteEl) freteEl.textContent = freight > 0 ? `R$ ${freight.toFixed(2)}` : 'A calcular';
    
    // Mostrar desconto se aplicado
    if (appliedCupom && desconto > 0) {
        const summaryRows = document.querySelector('.cart-summary');
        let descontoRow = document.querySelector('.discount-row');
        
        if (!descontoRow && summaryRows) {
            descontoRow = document.createElement('div');
            descontoRow.className = 'summary-row discount-row';
            const totalRow = document.querySelector('.summary-row.total');
            if (totalRow) {
                summaryRows.insertBefore(descontoRow, totalRow);
            }
        }
        
        if (descontoRow) {
            descontoRow.innerHTML = `
                <span>Desconto (${appliedCupom}):</span>
                <span style="color: #4caf50;">- R$ ${desconto.toFixed(2)}</span>
            `;
        }
    }
}

// Calcular frete - Event Listener
const calcularFreteBtn = document.getElementById('calcularFreteBtn');
if (calcularFreteBtn) {
    calcularFreteBtn.addEventListener('click', async () => {
        const cepInput = document.getElementById('cepInput');
        const freteMessage = document.getElementById('freteMessage');
        let cep = cepInput?.value.replace(/\D/g, '') || '';
        
        if (cep.length !== 8) {
            if (freteMessage) {
                freteMessage.textContent = 'CEP inválido. Digite 8 números.';
                freteMessage.className = 'frete-message error';
            }
            return;
        }
        
        if (freteMessage) {
            freteMessage.textContent = 'Calculando...';
            freteMessage.className = 'frete-message';
        }
        
        const result = await calculateFreight(cep);
        freight = result.valor;
        freightOption = result;
        
        if (freteMessage) {
            freteMessage.innerHTML = `✅ Frete: R$ ${freight.toFixed(2)} - Entrega em ${result.prazo}`;
            freteMessage.className = 'frete-message success';
        }
        
        updateCartSummary();
    });
}

// Aplicar cupom - Event Listener
const aplicarCupomBtn = document.getElementById('aplicarCupomBtn');
if (aplicarCupomBtn) {
    aplicarCupomBtn.addEventListener('click', () => {
        const cupomInput = document.getElementById('cupomInput');
        const cupomMessage = document.getElementById('cupomMessage');
        const codigo = cupomInput?.value.toUpperCase() || '';
        
        if (cupons[codigo]) {
            appliedCupom = codigo;
            if (cupomMessage) {
                cupomMessage.textContent = `✅ Cupom ${codigo} aplicado com sucesso!`;
                cupomMessage.className = 'cupom-message success';
            }
            
            if (cupons[codigo].tipo === 'frete_gratis') {
                freight = 0;
                updateCartSummary();
            } else {
                updateCartSummary();
            }
        } else {
            if (cupomMessage) {
                cupomMessage.textContent = '❌ Cupom inválido ou expirado';
                cupomMessage.className = 'cupom-message error';
            }
        }
    });
}

// Finalizar compra - Event Listener
const finalizarCompraBtn = document.getElementById('finalizarCompraBtn');
if (finalizarCompraBtn) {
    finalizarCompraBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('Seu carrinho está vazio!', 'error');
            return;
        }
        
        const loggedUser = JSON.parse(localStorage.getItem('techfix_logged'));
        const nomeInput = document.getElementById('checkoutNome');
        const telefoneInput = document.getElementById('checkoutTelefone');
        
        if (loggedUser) {
            if (nomeInput) nomeInput.value = loggedUser.nome || '';
            if (telefoneInput) telefoneInput.value = loggedUser.telefone || '';
        }
        
        updateCheckoutSummary();
        openModal('checkoutModal');
    });
}

// Atualizar resumo no checkout
function updateCheckoutSummary() {
    const container = document.getElementById('checkoutResumo');
    if (!container) return;
    
    const subtotal = calculateSubtotal();
    const desconto = calculateDiscount(subtotal);
    const total = subtotal - desconto + freight;
    
    let html = '';
    cart.forEach(item => {
        html += `
            <div class="order-summary-item">
                <span>${item.quantity}x ${item.nome}</span>
                <span>R$ ${(item.preco * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    html += `<div class="order-summary-item"><span>Subtotal</span><span>R$ ${subtotal.toFixed(2)}</span></div>`;
    
    if (desconto > 0) {
        html += `<div class="order-summary-item" style="color: #4caf50;">
            <span>Desconto (${appliedCupom})</span>
            <span>- R$ ${desconto.toFixed(2)}</span>
        </div>`;
    }
    
    html += `<div class="order-summary-item"><span>Frete</span><span>${freight > 0 ? `R$ ${freight.toFixed(2)}` : 'Grátis'}</span></div>`;
    html += `<div class="order-summary-total"><span>Total</span><span>R$ ${total.toFixed(2)}</span></div>`;
    
    container.innerHTML = html;
}

// Enviar pedido via WhatsApp
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nome = document.getElementById('checkoutNome')?.value || '';
        const telefone = document.getElementById('checkoutTelefone')?.value || '';
        const endereco = document.getElementById('checkoutEndereco')?.value || '';
        const observacao = document.getElementById('checkoutObservacao')?.value || '';
        
        const subtotal = calculateSubtotal();
        const desconto = calculateDiscount(subtotal);
        const total = subtotal - desconto + freight;
        
        let message = `🛍️ *NOVO PEDIDO - TechFix* 🛍️\n\n`;
        message += `👤 *Cliente:* ${nome}\n`;
        message += `📞 *WhatsApp:* ${telefone}\n`;
        
        if (endereco) message += `📍 *Endereço:* ${endereco}\n`;
        if (observacao) message += `📝 *Observação:* ${observacao}\n`;
        
        message += `\n━━━━━━━━━━━━━━━━━━━━\n`;
        message += `📦 *ITENS DO PEDIDO:*\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
        
        cart.forEach(item => {
            message += `• ${item.quantity}x ${item.nome}\n`;
            message += `  R$ ${(item.preco * item.quantity).toFixed(2)}\n`;
        });
        
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
        message += `💰 *Subtotal:* R$ ${subtotal.toFixed(2)}\n`;
        
        if (desconto > 0) {
            message += `🏷️ *Desconto (${appliedCupom}):* -R$ ${desconto.toFixed(2)}\n`;
        }
        
        message += `🚚 *Frete:* ${freight > 0 ? `R$ ${freight.toFixed(2)}` : 'Grátis'}\n`;
        message += `💵 *TOTAL:* R$ ${total.toFixed(2)}\n\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
        message += `🔢 *Formas de pagamento:*\n`;
        message += `• Pix (10% OFF)\n`;
        message += `• Cartão de crédito\n`;
        message += `• Boleto bancário\n\n`;
        message += `✅ Aguardo confirmação do pagamento!`;
        
        // Salvar pedido no histórico
        const orders = JSON.parse(localStorage.getItem('techfix_orders')) || [];
        const newOrder = {
            id: Date.now(),
            date: new Date().toISOString(),
            userEmail: JSON.parse(localStorage.getItem('techfix_logged'))?.email || 'visitante',
            customerName: nome,
            customerPhone: telefone,
            items: [...cart],
            subtotal: subtotal,
            discount: desconto,
            freight: freight,
            total: total,
            cupom: appliedCupom,
            status: 'pending'
        };
        orders.push(newOrder);
        localStorage.setItem('techfix_orders', JSON.stringify(orders));
        
        // Abrir WhatsApp
        const whatsappNumber = localStorage.getItem('whatsappNumber') || '5511999999999';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
        
        // Limpar carrinho
        cart = [];
        localStorage.setItem('techfix_cart', JSON.stringify(cart));
        appliedCupom = null;
        freight = 0;
        freightOption = null;
        
        renderCartItems();
        updateCartCount();
        closeModal('checkoutModal');
        closeModal('cartModal');
        
        showToast('Pedido enviado com sucesso!', 'success');
    });
}

// Máscara para CEP
const cepInputField = document.getElementById('cepInput');
if (cepInputField) {
    cepInputField.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 8) value = value.slice(0, 8);
        if (value.length > 5) {
            value = value.slice(0, 5) + '-' + value.slice(5);
        }
        e.target.value = value;
    });
}

// ==================== SCROLL SMOOTH ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== INICIALIZAR ====================
document.addEventListener('DOMContentLoaded', () => {
    loadProductsSlider();
    setupVideo();
    renderCartItems();
    updateCartCount();
});