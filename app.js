// =====================================================
// LOURIÇA FIRE LOCATOR
// Versão 1.0
// =====================================================

// ----------------------------
// POSTO DA LOURIÇA
// ----------------------------

const posto = {
    nome: "Posto da Louriça",
    lat: 41.813822,
    lon: -8.195428
};

// ----------------------------
// VARIÁVEIS GLOBAIS
// ----------------------------
let dadosLugares = {};
let linha = null;
let dadosFreguesias = null;
let camadaFreguesias = null;
let freguesiasEncontradas = [];
let freguesiaSelecionada = null;

// ----------------------------
// MAPA
// ----------------------------

const map = L.map("map").setView(
    [posto.lat, posto.lon],
    11
);

// ----------------------------
// CAMADAS
// ----------------------------

const mapa = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "© OpenStreetMap"
    }
);

const satelite = L.tileLayer(

    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        attribution: "© Esri"
    })
const labels = L.tileLayer(
    "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    {
        attribution: "© Esri"
    }

);
const topografico = L.tileLayer(
    "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    {
        attribution: "© OpenTopoMap"
    }

);

mapa.addTo(map);
labels.addTo(map);

L.control.layers(
    {
        "Mapa": mapa,
        "Satélite": satelite,
        "Topográfico": topografico
    }
).addTo(map);

// ----------------------------
// MARCADOR DO POSTO
// ----------------------------

L.marker([posto.lat, posto.lon])
    .addTo(map)
    .bindPopup(posto.nome)
    .openPopup();

// ----------------------------
// BOTÕES
// ----------------------------

document
    .getElementById("btnMostrar")
    .addEventListener("click", desenharLinha);

document
    .getElementById("btnLimpar")
    .addEventListener("click", limparMapa);
    // ----------------------------
// CARREGAR FREGUESIAS
// ----------------------------

fetch("data/freguesias.geojson")
    .then(response => response.json())
    .then(data => {
        fetch("data/lugares.json")
    .then(response => response.json())
    .then(data => {

        dadosLugares = data;

        console.log("Lugares carregados.");

    })
    .catch(function(erro){

        console.log("Erro ao carregar lugares:", erro);

    });

        dadosFreguesias = data;

        camadaFreguesias = L.geoJSON(dadosFreguesias, {

            style: {
                color: "#0066cc",
                weight: 1,
                fillColor: "#66ccff",
                fillOpacity: 0.10
            },
        
            onEachFeature: function(feature, layer) {

                const nome =
                    feature.properties.nome ||
                    feature.properties.NOME ||
                    feature.properties.Name ||
                    "Sem nome";

                layer.bindPopup(nome);

layer.on("click", function () {

    camadaFreguesias.resetStyle();

    layer.setStyle({
        color: "#ff0000",
        weight: 3,
        fillColor: "#ffff00",
        fillOpacity: 0.45
    });

    

});

            }

        }).addTo(map);

    })
    .catch(function(erro){

        console.log("Erro ao carregar GeoJSON:", erro);

    });



    

// ----------------------------
// DESENHAR LINHA
// ----------------------------

function desenharLinha() {

    const az =
        Number(document.getElementById("bearing").value);

    if (isNaN(az) || az < 0 || az > 359) {

        alert("Introduz um azimute entre 0 e 359.");

        return;

    }

    if (linha) {

        map.removeLayer(linha);

    }

    const distancia = 0.8;

    const rad = az * Math.PI / 180;

    const lat2 =
        posto.lat +
        distancia * Math.cos(rad);

    const lon2 =
        posto.lon +
        distancia *
        Math.sin(rad) /
        Math.cos(posto.lat * Math.PI / 180);

    linha = L.polyline(

        [
            [posto.lat, posto.lon],
            [lat2, lon2]
        ],

        {
            color: "red",
            weight: 3
        }

    ).addTo(map);

    map.fitBounds(linha.getBounds());

    procurarFreguesias();

}
// ----------------------------
// LIMPAR MAPA
// ----------------------------

function limparMapa() {

    if (linha) {

        map.removeLayer(linha);
        linha = null;

    }

    document.getElementById("resultado").innerHTML =
        "Introduz um azimute.";

    document.getElementById("listaFreguesias").innerHTML = "";

   

    freguesiasEncontradas = [];

    if (camadaFreguesias) {

        camadaFreguesias.setStyle({
            color: "#0066cc",
            weight: 1,
            fillColor: "#66ccff",
            fillOpacity: 0.10
        });

    }

}

// ----------------------------
// PROCURAR FREGUESIAS
// ----------------------------

function procurarFreguesias() {

    if (!linha || !dadosFreguesias) return;

    const coords = linha.getLatLngs();

    const linhaTurf = turf.lineString([
        [coords[0].lng, coords[0].lat],
        [coords[1].lng, coords[1].lat]
    ]);

    let lista = []; 
    freguesiasEncontradas = [];

    dadosFreguesias.features.forEach(function(feature){

        try{

            if(turf.booleanIntersects(linhaTurf, feature)){

                const nome =
                    feature.properties.nome ||
                    feature.properties.NOME ||
                    feature.properties.Name;

                const centro = turf.centroid(feature);

                const distancia = turf.distance(

                    turf.point([posto.lon, posto.lat]),

                    centro,

                    {units:"kilometers"}

                );

                lista.push({

                    nome:nome,

                    distancia:distancia

                });

                freguesiasEncontradas.push(nome);

            }

        }

        catch(e){

            console.log(e);

        }

    });

    lista.sort(function(a,b){

        return a.distancia-b.distancia;

    });
        const div = document.getElementById("listaFreguesias");

    div.innerHTML = "<h3>Freguesias atravessadas</h3>";

    if (lista.length === 0) {

        div.innerHTML += "Nenhuma freguesia encontrada.";

    } else 

        

    lista.forEach(function(item) {

    div.innerHTML +=
        "<div class='freguesiaItem' style='cursor:pointer;padding:4px;' ('" +
        item.nome +
        "')\">" +
        "• <strong>" +
        item.nome +
        "</strong> - " +
        item.distancia.toFixed(1) +
        " km" +
        "</div>";

}); 

  if (camadaFreguesias) {

    camadaFreguesias.setStyle({

        color: "#0066cc",
        weight: 1,
        fillColor: "#66ccff",
        fillOpacity: 0.10

    });
    }
}
if ("serviceWorker" in navigator) {

    navigator.serviceWorker.register("./service-worker.js")
        .then(() => console.log("Service Worker registado"))
        .catch(err => console.log(err));

}