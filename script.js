// CONFIGURAÇÃO: Insira sua chave ativa aqui
const API_KEY = "3038323d0c4576cb467293d23c5fad6c"; 

const cityInput = document.getElementById('cityInput');
const btnSearch = document.getElementById('btnSearch');
const btnLocation = document.getElementById('btnLocation');
const historyContainer = document.getElementById('historyContainer');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');

// 1. AO INICIAR: Carrega dados salvos e histórico
window.onload = () => {
    const savedWeather = localStorage.getItem('clima_salvo');
    if (savedWeather) {
        exibirDados(JSON.parse(savedWeather));
    }
    renderizarHistorico();
};

// 2. EVENTOS DE BUSCA
btnSearch.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) buscarClimaPorCidade(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) buscarClimaPorCidade(city);
    }
});

// DESAFIO NÍVEL 2: Geolocalização
btnLocation.addEventListener('click', () => {
    if (navigator.geolocation) {
        // Mostra um alerta visual simples de "carregando"
        btnLocation.textContent = "⌛";
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                buscarClimaPorCoordenadas(latitude, longitude);
                btnLocation.textContent = "📍";
            },
            () => {
                alert("Não foi possível obter sua localização. Verifique as permissões do navegador.");
                btnLocation.textContent = "📍";
            }
        );
    } else {
        alert("Seu navegador não suporta geolocalização.");
    }
});

// 3. FUNÇÕES DE COMUNICAÇÃO COM A API
async function buscarClimaPorCidade(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pt_br`;
    await fazerRequisicao(url);
}

async function buscarClimaPorCoordenadas(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt_br`;
    await fazerRequisicao(url);
}

async function fazerRequisicao(url) {
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error("Erro na busca");
        }

        const data = await response.json();
        
        // Persistência: Salva o último clima e atualiza histórico
        localStorage.setItem('clima_salvo', JSON.stringify(data));
        atualizarHistorico(data.name);
        
        exibirDados(data);
        errorMessage.classList.add('hidden');
    } catch (error) {
        weatherCard.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}

// 4. FUNÇÃO PARA EXIBIR NA TELA
function exibirDados(data) {
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temperature').textContent = Math.floor(data.main.temp);
    document.getElementById('description').textContent = data.weather[0].description;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('wind').textContent = `${data.wind.speed} km/h`;
    
    const iconCode = data.weather[0].icon;
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    weatherCard.classList.remove('hidden');
}

// 5. DESAFIO NÍVEL 1: LÓGICA DO HISTÓRICO
function atualizarHistorico(cidade) {
    let historico = JSON.parse(localStorage.getItem('historico_cidades')) || [];

    // Remove a cidade se ela já existir na lista (para evitar duplicados)
    historico = historico.filter(c => c.toLowerCase() !== cidade.toLowerCase());
    
    // Adiciona no início do array
    historico.unshift(cidade);

    // Mantém apenas as 5 últimas
    if (historico.length > 5) {
        historico.pop();
    }

    localStorage.setItem('historico_cidades', JSON.stringify(historico));
    renderizarHistorico();
}

function renderizarHistorico() {
    const historico = JSON.parse(localStorage.getItem('historico_cidades')) || [];
    historyContainer.innerHTML = '';

    historico.forEach(cidade => {
        const btn = document.createElement('button');
        btn.textContent = cidade;
        btn.classList.add('history-btn');
        btn.onclick = () => buscarClimaPorCidade(cidade);
        historyContainer.appendChild(btn);
    });
}