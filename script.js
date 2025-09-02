document.addEventListener("DOMContentLoaded", function() {
    const instrucoesBtn = document.getElementById('instrucoes-btn');
    const painelInstrucoes = document.getElementById('painel-instrucoes');
    const fecharInstrucoes = document.getElementById('fechar-instrucoes');
    const classificacoesBtn = document.getElementById('classificacoes-btn');
    const painelClassificacoes = document.getElementById('painel-classificacoes');
    const fecharClassificacoes = document.getElementById('fechar-classificacoes');
    const desistirBtn = document.getElementById('desistir-btn'); 
    const vitoriasHumanoElement = document.getElementById('vitorias-humano');
    const vitoriasComputadorElement = document.getElementById('vitorias-computador');
    const form = document.getElementById("register-form");
    const status = document.getElementById("register-status");

    
    form.addEventListener("submit", function (event) {
        event.preventDefault(); 

        nick = document.getElementById("nick").value.trim();
        password = document.getElementById("password").value.trim();

        if (!validarEntrada(nick, password)) {
            const status = document.getElementById("register-status");
            status.textContent = "Erro: Nick e senha devem ser válidos!";
            return;
        }
        
        register(nick, password);
    });

    function validarEntrada(nick, password) {
        const regex = /^[a-zA-Z][a-zA-Z0-9]{1,15}$/;
        if (!regex.test(nick)) {
            console.log("Nick inválido: deve começar com uma letra e ter entre 3 e 16 caracteres.");
            return false;
        }
        if (!regex.test(password)) {
            console.log("Senha inválida: deve começar com uma letra e ter entre 3 e 16 caracteres.");
            return false;
        }
        return true;
    }

    function register(nick, password) {
        if (!validarEntrada(nick, password)) {
            const status = document.getElementById("register-status");
            status.textContent = "Erro: Nick e senha devem ser válidos!";
            return;
        }
    
        fetch("http://twserver.alunos.dcc.fc.up.pt:8008/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nick, password }),
        })
            .then((response) => {
                if (response.ok) {
                    const status = document.getElementById("register-status");
                    status.textContent = "Registro/Login bem-sucedido!";
                    return;
                }
                return response.json().then((data) => {
                    throw new Error(data.error); 
                });
            })
            .catch((error) => {
                const status = document.getElementById("register-status");
                status.textContent = `Erro: ${error.message}`;
                console.error("Erro:", error);
            });
    }

    let nick = "";
    let password = "";
    let multiplayer = false; 
    let currentGameId = null;
    let eventSource = null;

    

    function update(game, nick) {
        if (!game || typeof game !== "string") {
            console.error("Erro: 'game' é obrigatório e deve ser uma string válida.");
            return;
        }
        if (!nick || typeof nick !== "string") {
            console.error("Erro: 'nick' é obrigatório e deve ser uma string válida.");
            return;
        }
    
        if (eventSource) {
            fecharAtualizacao();
        }

        const url = `http://twserver.alunos.dcc.fc.up.pt:8008/update?nick=${encodeURIComponent(nick)}&game=${encodeURIComponent(game)}`;~
        console.log("{}");
        console.log("Iniciando monitoramento com URL:", url);
        eventSource = new EventSource(url);
    
        eventSource.onmessage = (event) => {
            console.log("Mensagem recebida do servidor:", event.data);
    
            const data = JSON.parse(event.data);
            if (data.board) {
                atualizarInterfaceDoJogo(data.board); 
                processarTabuleiro(data.board);
            }
            
            if (data.move) {
                console.log("Jogada recebida:", data.move);
                const { from, to } = data.move;
                moverPecaNoTabuleiro(from.square, from.position, to.square, to.position);
            }
            if (data.winner) {
                console.log("Jogo finalizado. Vencedor:", data.winner);
                const status = document.getElementById("game-status");
                status.textContent = `Jogo finalizado. Vencedor: ${data.winner}`;
                alert(`Fim de jogo! Vencedor: ${data.winner}`);
                fecharAtualizacao();
            }

            eventSource.onerror = (error) => {
                console.error("Erro no EventSource:", error);
                fecharAtualizacao();
            };
        };
    
        eventSource.onerror = (error) => {
            console.error("Erro no EventSource:", error);
            fecharAtualizacao(); 
            const status = document.getElementById("game-status");
            status.textContent = "Erro ao atualizar o jogo.";
        };
    }
    

    const joinForm = document.getElementById("join-form");

    joinForm.addEventListener("submit", function (event) {
        event.preventDefault(); 
    
        const group = document.getElementById("group").value; 
        nick = document.getElementById("nick").value.trim();
        password = document.getElementById("password").value.trim();
        const size = document.getElementById("size").value;  
    
        join(group, nick, password, size);
    });

    function join(group, nick, password, size) {
        group = parseInt(group, 10);
        size = parseInt(size, 10);
        if (!Number.isInteger(group) || group <= 0) {
            console.error("Erro: 'group' deve ser um número inteiro positivo.");
            return;
        }
        if (!Number.isInteger(size) || size <= 0) {
            console.error("Erro: 'size' deve ser um número inteiro maior que zero.");
            return;
        }
        if (!Number.isInteger(size) || size <= 0) {
            console.error("Erro: 'size' deve ser um número inteiro maior que zero.");
            return;
        }
        if (!nick || typeof nick !== "string") {
            exibirMensagem("Erro: 'nick' deve ser uma string válida.")
            console.error("Erro: 'nick' deve ser uma string válida.");
            return;
        }
        if (!password || typeof password !== "string") {
            exibirMensagem("Erro: 'password' deve ser uma string válida.")
            console.error("Erro: 'password' deve ser uma string válida.");
            return;
        }

        fetch("http://twserver.alunos.dcc.fc.up.pt:8008/join", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ group, nick, password, size }),
        })
            .then((response) => response.json())
            .then((data) => {
                if (data.error) {
                    console.error("Erro no join:", data.error);
                    alert(`Erro: ${data.error}`);
                } else {
                    currentGameId = data.game || null;
                    multiplayer = currentGameId !== null;
                    console.log("Entrou no jogo. Multiplayer:", multiplayer);

                    if (multiplayer) {
                        update(currentGameId, nick); 
                    } else {
                        alert("Jogo iniciado contra a IA!");
                    }
                }
            })
            .catch((error) => {
                console.error("Erro na comunicação com o servidor:", error);
            });
    }

    
    function leave(nick, password) {
        if (!nick || typeof nick !== "string") {
            console.error("Erro: 'nick' é obrigatório e deve ser uma string.");
            return;
        }
        if (!password || typeof password !== "string") {
            console.error("Erro: 'password' é obrigatório e deve ser uma string.");
            return;
        }
        if (!currentGameId) {
            console.error("Erro: Nenhum game ID disponível. Você deve entrar em um jogo primeiro.");
            const status = document.getElementById("leave-status");
            status.textContent = "Erro: Nenhum jogo ativo para abandonar.";
            return;
        }
    
        console.log("Game ID usado para o leave:", currentGameId);
    
        fetch("http://twserver.alunos.dcc.fc.up.pt:8008/leave", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nick, password, game: currentGameId }),
        })
            .then((response) => response.json())
            .then((data) => {
                if (data.error) {
                    console.error("Erro no leave:", data.error);
                    const status = document.getElementById("leave-status");
                    status.textContent = `Erro: ${data.error}`;
                } else {
                    console.log("Você abandonou o jogo com sucesso!", data);
                    const status = document.getElementById("leave-status");
                    status.textContent = "Você abandonou o jogo com sucesso!";
                    currentGameId = null; 
                }
            })
            .catch((error) => {
                console.error("Erro na comunicação com o servidor:", error);
                const status = document.getElementById("leave-status");
                status.textContent = "Erro na comunicação com o servidor.";
            });
    }

        function notify(nick, password, game, cell) {
            
                const requestData = {
                    nick: nick,
                    password: password,
                    game: game,
                    cell: cell 
                };
                console.log("Enviando notificação com os seguintes dados:", requestData);
            
                fetch("http://twserver.alunos.dcc.fc.up.pt:8008/notify", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData) 
                })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Erro ao notificar jogada: " + response.statusText);
                    }
                    return response.json();
                })
                .then(data => {
                    console.log("Resposta do servidor:", data);
                })
                .catch(error => {
                    console.error("Erro ao notificar jogada:", error.message);
                });
            }
            
    
    function fecharAtualizacao() {
        if (eventSource) {
            eventSource.close();
            eventSource = null;
        }
    }
    
    function atualizarInterfaceDoJogo(data) {
        const board = document.getElementById("board"); 
        const status = document.getElementById("game-status");
    
        if (board) {
            board.textContent = data.board ? `Tabuleiro: ${JSON.stringify(data.board)}` : "Nenhum tabuleiro disponível.";
        } else {
            console.error("Elemento com ID 'board' não encontrado.");
        }
    
        if (status) {
            status.textContent = data.turn ? `É a vez de: ${data.turn}` : "Sem informações do turno.";
        } else {
            console.error("Elemento com ID 'game-status' não encontrado.");
        }
    }

    function moverPecaNoTabuleiro(fromSquare, fromPosition, toSquare, toPosition) {
        const peca = pecas.find(p => p.square === fromSquare && p.position === fromPosition);
        if (peca) {
            peca.square = toSquare;
            peca.position = toPosition;
    
            desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
            pecas.forEach(peca => desenharPeca(calcularX(peca.square), calcularY(peca.position), peca.jogador));
        }
    }

    function calcularSquare(x, y) {
        if(x===75 && y===75) return 2;
        if(x===250 && y===75) return 2;
        if(x===425 && y===75) return 2;
        if(x===75 && y===425) return 2;
        if(x===250 && y===425) return 2;
        if(x===425 && y===425) return 2;
        if(x===75 && y===250) return 2;
        if(x===425 && y===250) return 2;
        if(x===125 && y===125) return 1;
        if(x===125 && y===250) return 1;
        if(x===125 && y===375) return 1;
        if(x===375 && y===125) return 1;
        if(x===375 && y===250) return 1;
        if(x===375 && y===375) return 1;
        if(x===250 && y===125) return 1;
        if(x===250 && y===375) return 1;
        if(x===175 && y===175) return 0;
        if(x===175 && y===250) return 0;
        if(x===175 && y===325) return 0;
        if(x===325 && y===175) return 0;
        if(x===325 && y===250) return 0;
        if(x===325 && y===325) return 0;
        if(x===250 && y===175) return 0;
        if(x===250 && y===325) return 0;
        
    }

    function calcularPosition(x, y) {
        if(x===75 && y===75) return 0;
        if(x===250 && y===75) return 6;
        if(x===425 && y===75) return 1;
        if(x===75 && y===425) return 2;
        if(x===250 && y===425) return 7;
        if(x===425 && y===425) return 3;
        if(x===75 && y===250) return 4;
        if(x===425 && y===250) return 5;
        if(x===125 && y===125) return 0;
        if(x===125 && y===250) return 4;
        if(x===125 && y===375) return 2;
        if(x===375 && y===125) return 1;
        if(x===375 && y===250) return 5;
        if(x===375 && y===375) return 3;
        if(x===250 && y===125) return 6;
        if(x===250 && y===375) return 7;
        if(x===175 && y===175) return 0;
        if(x===175 && y===250) return 4;
        if(x===175 && y===325) return 2;
        if(x===325 && y===175) return 1;
        if(x===325 && y===250) return 5;
        if(x===325 && y===325) return 3;
        if(x===250 && y===175) return 6;
        if(x===250 && y===325) return 7;
    }

    function processarTabuleiro(board) {
        ctx.clearRect(0, 0, canvas.width, canvas.height); 
        desenharTabuleiro(3); 
    
        const centroX = canvas.width / 2;
        const centroY = canvas.height / 2;
        const tamanhoMinimo = 150;
        const incremento = 100;   
    
        const tamanhosQuadrados = [];
        for (let i = 0; i < 3; i++) {
            tamanhosQuadrados.push(tamanhoMinimo + i * incremento);
        }
    
        board.forEach((square, squareIndex) => {
            const offset = tamanhosQuadrados[squareIndex] / 2;
    
            square.forEach((position, positionIndex) => {
                if (position !== "empty") { 
                    let casaX, casaY;
    
                    switch (positionIndex) {
                        case 0: casaX = centroX - offset; casaY = centroY - offset; break; 
                        case 1: casaX = centroX + offset; casaY = centroY - offset; break; 
                        case 2: casaX = centroX - offset; casaY = centroY + offset; break; 
                        case 3: casaX = centroX + offset; casaY = centroY + offset; break; 
                        case 4: casaX = centroX - offset; casaY = centroY; break;         
                        case 5: casaX = centroX + offset; casaY = centroY; break;       
                        case 6: casaX = centroX; casaY = centroY - offset; break;       
                        case 7: casaX = centroX; casaY = centroY + offset; break;     
                    }
    
                    const jogador = position === "blue" ? 1 : 2;
                    desenharPeca(casaX, casaY, jogador);
                }
            });
        });
    }
    
    document.getElementById("ranking-btn").addEventListener("click", function() {
        const group = document.getElementById("group").value.trim(); 
        const size = parseInt(document.getElementById("size").value.trim()); 
    
        if (isNaN(size) || size <= 0) {
            alert("Por favor, insira um tamanho de tabuleiro válido.");
            return;
        }
    
        if (!group) {
            alert("Por favor, insira um grupo válido.");
            return;
        }
    
        getRanking(group, size); 
    });
    
    function getRanking(group, size) {
        const requestData = { group: group, size: size };
    
        console.log("Enviando pedido de ranking com os seguintes dados:", requestData);
    
        fetch("http://twserver.alunos.dcc.fc.up.pt:8008/ranking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
        })
        .then(response => response.json())
        .then(data => {
            console.log("Ranking recebido:", data);
            
            if (data.error) {
                alert("Erro ao obter ranking: " + data.error);
                return;
            }
            
            exibirRanking(data.ranking);  
        })
        .catch(error => {
            console.error("Erro ao obter ranking:", error.message);
            alert("Erro ao obter ranking. Verifique os parâmetros.");
        });
    }
    
    function exibirRanking(ranking) {
        const painelRanking = document.getElementById("painel-ranking");
        const tabelaRanking = document.getElementById("tabela-ranking").getElementsByTagName('tbody')[0];
    
        painelRanking.style.display = "block"; 
    
        tabelaRanking.innerHTML = "";
    
        if (ranking && ranking.length > 0) {
            ranking.forEach((entry) => {
                const row = tabelaRanking.insertRow();
                const cellNick = row.insertCell(0);
                const cellGames = row.insertCell(1);
                const cellVictories = row.insertCell(2);
    
                cellNick.textContent = entry.nick || "Desconhecido"; 
                cellGames.textContent = entry.games;
                cellVictories.textContent = entry.victories;
            });
        } else {
            alert("Não há dados de ranking disponíveis.");
        }
    }

    document.getElementById("fechar-ranking").addEventListener("click", function() {
        document.getElementById("painel-ranking").style.display = "none";
    });
    
    

    const leaveForm = document.getElementById("leave-form");

    leaveForm.addEventListener("submit", function (event) {
        event.preventDefault(); 

        const nick = document.getElementById("nick").value;
        const password = document.getElementById("password").value;

        leave(nick, password); 
    });
    

    instrucoesBtn.addEventListener('click', function() {
        painelInstrucoes.style.display = 'flex'; 
    });
    fecharInstrucoes.addEventListener('click', function() {
        painelInstrucoes.style.display = 'none'; 
    });

    classificacoesBtn.addEventListener('click', function() {
        painelClassificacoes.style.display = 'flex'; 
    });
    fecharClassificacoes.addEventListener('click', function() {
        painelClassificacoes.style.display = 'none'; 
    });

    const canvas = document.getElementById("tabuleiro-canvas");
    const ctx = canvas.getContext("2d");
    const tamanhoTabuleiroSelect = document.getElementById("tamanho-tabuleiro");

    canvas.width = 500;
    canvas.height = 500;

    let pecas = [];
    let jogadorAtual = 1;
    let intersecoes = [];
    let fase = "drop"; 
    let pecaSelecionada = null;
    let vitoriasHumano = localStorage.getItem('vitoriasHumano') || 0;
    let vitoriasComputador = localStorage.getItem('vitoriasComputador') || 0;

    function atualizarClassificacoes() {
        vitoriasHumanoElement.textContent = vitoriasHumano;
        vitoriasComputadorElement.textContent = vitoriasComputador;
    }

    classificacoesBtn.addEventListener('click', function() {
        painelClassificacoes.style.display = 'block';
        atualizarClassificacoes();  
    });

    fecharClassificacoes.addEventListener('click', function() {
        painelClassificacoes.style.display = 'none';
    });

    function incrementarVitoriaComputador() {
        vitoriasComputador++;
        localStorage.setItem('vitoriasComputador', vitoriasComputador);
    }

    function incrementarVitoriaHumano() {
        vitoriasHumano++;
        localStorage.setItem('vitoriasHumano', vitoriasHumano);
    }

    desistirBtn.addEventListener('click', function() {
        iniciarJogo(parseInt(tamanhoTabuleiroSelect.value, 10));
        exibirMensagem("Você perdeu! O computador ganhou.");
        incrementarVitoriaComputador();
        atualizarClassificacoes();
    });
    atualizarClassificacoes();

    function atualizarNumeroDePecas(tamanho) {
        return tamanho * 3;
    }

    function exibirMensagem(mensagem) {
        const mensagemDiv = document.createElement("div");
        mensagemDiv.textContent = mensagem;
        mensagemDiv.style.position = "absolute";
        mensagemDiv.style.top = "10px";
        mensagemDiv.style.left = "50%";
        mensagemDiv.style.transform = "translateX(-50%)";
        mensagemDiv.style.backgroundColor = "#222";
        mensagemDiv.style.color = "#fff";
        mensagemDiv.style.padding = "10px";
        mensagemDiv.style.borderRadius = "5px";
        document.body.appendChild(mensagemDiv);

        setTimeout(() => {
            mensagemDiv.remove();
        }, 3000);
    }

    function iniciarJogo(tamanho) {
        pecasRestantesJogador1 = atualizarNumeroDePecas(tamanho);
        pecasRestantesJogador2 = atualizarNumeroDePecas(tamanho);
        pecas = [];
        jogadorAtual = 1;
        pecaSelecionada = null;
        fase = "drop";
        desenharTabuleiro(tamanho);
    }


    function desenharPeca(x, y, jogador, selecionada = false) {
        const raioPeca = 15;
        ctx.beginPath();
        ctx.arc(x, y, raioPeca, 0, Math.PI * 2, false);
        ctx.fillStyle = jogador === 1 ? "red" : "blue";
        ctx.fill();
        ctx.strokeStyle = selecionada ? "yellow" : "black";
        ctx.lineWidth = selecionada ? 3 : 1;
        ctx.stroke();
    }

    function desenharCasa(x, y) {
        const raioCasa = 10;
        ctx.beginPath();
        ctx.arc(x, y, raioCasa, 0, Math.PI * 2, false);
        ctx.fillStyle = "#3498db";
        ctx.fill();
        ctx.strokeStyle = "#2c3e50";
        ctx.stroke();
        intersecoes.push({ x, y });
    }

    function desenharTabuleiro(numQuadrados) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const centroX = canvas.width / 2;
        const centroY = canvas.height / 2;
        const tamanhoMinimo = 150;
        const incremento = 100;
        const tamanhosQuadrados = [];
        intersecoes = [];

        for (let i = 0; i < numQuadrados; i++) {
            tamanhosQuadrados.push(tamanhoMinimo + (i * incremento));
        }

        const raioCasa = 10;

        function desenharCasa(x, y) {
            ctx.beginPath();
            ctx.arc(x, y, raioCasa, 0, Math.PI * 2, false);
            ctx.fillStyle = "#3498db";
            ctx.fill();
            ctx.strokeStyle = "#2c3e50";
            ctx.stroke();
            intersecoes.push({ x, y });
        }

        tamanhosQuadrados.forEach(tamanho => {
            const offset = tamanho / 2;

            const cantoSuperiorEsquerdo = { x: centroX - offset, y: centroY - offset };
            const cantoSuperiorDireito = { x: centroX + offset, y: centroY - offset };
            const cantoInferiorEsquerdo = { x: centroX - offset, y: centroY + offset };
            const cantoInferiorDireito = { x: centroX + offset, y: centroY + offset };

            const meioLadoEsquerdo = { x: centroX - offset, y: centroY };
            const meioLadoDireito = { x: centroX + offset, y: centroY };
            const meioLadoSuperior = { x: centroX, y: centroY - offset };
            const meioLadoInferior = { x: centroX, y: centroY + offset };

            desenharCasa(cantoSuperiorEsquerdo.x, cantoSuperiorEsquerdo.y);
            desenharCasa(cantoSuperiorDireito.x, cantoSuperiorDireito.y);
            desenharCasa(cantoInferiorEsquerdo.x, cantoInferiorEsquerdo.y);
            desenharCasa(cantoInferiorDireito.x, cantoInferiorDireito.y);

            desenharCasa(meioLadoEsquerdo.x, meioLadoEsquerdo.y);
            desenharCasa(meioLadoDireito.x, meioLadoDireito.y);
            desenharCasa(meioLadoSuperior.x, meioLadoSuperior.y);
            desenharCasa(meioLadoInferior.x, meioLadoInferior.y);

            ctx.beginPath();
            ctx.moveTo(meioLadoEsquerdo.x, meioLadoEsquerdo.y);
            ctx.lineTo(meioLadoDireito.x, meioLadoDireito.y);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(meioLadoSuperior.x, meioLadoSuperior.y);
            ctx.lineTo(meioLadoInferior.x, meioLadoInferior.y);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cantoSuperiorEsquerdo.x, cantoSuperiorEsquerdo.y);
            ctx.lineTo(cantoSuperiorDireito.x, cantoSuperiorDireito.y);
            ctx.lineTo(cantoInferiorDireito.x, cantoInferiorDireito.y);
            ctx.lineTo(cantoInferiorEsquerdo.x, cantoInferiorEsquerdo.y);
            ctx.closePath();
            ctx.stroke();
        });

        conectarQuadrados(tamanhosQuadrados);
    }

    function conectarQuadrados(tamanhosQuadrados) {
        const centroX = canvas.width / 2;
        const centroY = canvas.height / 2;

        for (let i = 0; i < tamanhosQuadrados.length - 1; i++) {
            const tamanhoAtual = tamanhosQuadrados[i] / 2;
            const tamanhoProximo = tamanhosQuadrados[i + 1] / 2;

            const posicoesAtuais = [
                { x: centroX - tamanhoAtual, y: centroY },
                { x: centroX + tamanhoAtual, y: centroY },
                { x: centroX, y: centroY - tamanhoAtual },
                { x: centroX, y: centroY + tamanhoAtual }
            ];

            const posicoesProximas = [
                { x: centroX - tamanhoProximo, y: centroY },
                { x: centroX + tamanhoProximo, y: centroY },
                { x: centroX, y: centroY - tamanhoProximo },
                { x: centroX, y: centroY + tamanhoProximo }
            ];

            posicoesAtuais.forEach((posAtual, index) => {
                const posProxima = posicoesProximas[index];

                ctx.beginPath();
                ctx.moveTo(posAtual.x, posAtual.y);
                ctx.lineTo(posProxima.x, posProxima.y);
                ctx.stroke();
            });
        }
    }

    function verificarFase() {
        if (pecasRestantesJogador1 === 0 && pecasRestantesJogador2 === 0) {
            fase = "move";
            exibirMensagem("Todas as peças foram colocadas! Fase de movimentação iniciada.");
        }
    }

    function posicaoEstaVazia(x, y) {
        return !pecas.some(peca => peca.x === x && peca.y === y);
    }

    function encontrarPecaNaPosicao(x, y) {
        return pecas.find(peca => peca.x === x && peca.y === y);
    }

    
    function casasSaoContiguas(x1, y1, x2, y2) {
        const contiguas = (
            (x1 === 75 && x2 === 75 && Math.abs(y1 - y2) === 175) ||
            (x1 === 425 && x2 === 425 && Math.abs(y2 - y1) === 175) ||
            (x1 === 125 && x2 === 125 && Math.abs(y2 - y1) === 125) ||
            (x1 === 375 && x2 === 375 && Math.abs(y2 - y1) === 125) ||
            (x1 === 175 && x2 === 175 && Math.abs(y2 - y1) === 75) ||
            (x1 === 325 && x2 === 325 && Math.abs(y2 - y1) === 75) ||
            (y1 === 75 && y2 === 75 && Math.abs(x2 - x1) === 175) ||
            (y1 === 425 && y2 === 425 && Math.abs(x2 - x1) === 175) ||
            (y1 === 125 && y2 === 125 && Math.abs(x2 - x1) === 125) ||
            (y1 === 375 && y2 === 375 && Math.abs(x2 - x1) === 125) ||
            (y1 === 175 && y2 === 175 && Math.abs(x2 - x1) === 75) ||
            (y1 === 325 && y2 === 325 && Math.abs(x2 - x1) === 75) ||
            (x1 === 250 && x2 === 250 && Math.abs(y2 - y1) <= 75) ||
            (y1 === 250 && y2 === 250 && Math.abs(x2 - x1) <= 75) ||
            (x1 === 25 && x2 === 25 && Math.abs(y2 - y1) <= 225) ||
            (x1 === 475 && x2 === 475 && Math.abs(y2 - y1) <= 225) ||
            (y1 === 25 && y2 === 25 && Math.abs(x2 - x1) <= 225) ||
            (y1 === 475 && y2 === 475 && Math.abs(x2 - x1) <= 225)

        );
        return contiguas;
    }

    function verificarSequencia175(x, y, jogador) {
        let contagemHorizontal = 1;
        let posX = x - 175;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX -= 175;
        }
        posX = x + 175;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX += 175;
        }
        let contagemVertical = 1;
        let posY = y - 175;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY -= 175;
        }
        posY = y + 175;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY += 175;
        }
        return contagemHorizontal >= 3 || contagemVertical >= 3;
    }

    function verificarSequencia75(x, y, jogador) {
        let contagemHorizontal = 1;
        let posX = x - 75;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX -= 75;
        }
        posX = x + 75;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX += 75;
        }
        let contagemVertical = 1;
        let posY = y - 75;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY -= 75;
        }
        posY = y + 75;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY += 75;
        }
        return contagemHorizontal >= 3 || contagemVertical >= 3;
    }

    function verificarSequencia125(x, y, jogador) {
        let contagemHorizontal = 1;
        let posX = x - 125;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX -= 125;
        }
        posX = x + 125;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX += 125;
        }
        let contagemVertical = 1;
        let posY = y - 125;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY -= 125;
        }
        posY = y + 125;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY += 125;
        }
        return contagemHorizontal >= 3 || contagemVertical >= 3;
    }
    
    function verificarSequencia225(x, y, jogador) {
        let contagemHorizontal = 1;
        let posX = x - 225;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX -= 225;
        }
        posX = x + 225;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX += 225;
        }
        let contagemVertical = 1;
        let posY = y - 225;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY -= 225;
        }
        posY = y + 225;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY += 225;
        }
        return contagemHorizontal >= 3 || contagemVertical >= 3;
    }

    function verificarSequencia50(x, y, jogador) {
        let contagemHorizontal = 1;
        let posX = x - 50;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX -= 50;
        }
        posX = x + 50;
        while (encontrarPecaNaPosicao(posX, y)?.jogador === jogador) {
            contagemHorizontal++;
            posX += 50;
        }
        let contagemVertical = 1;
        let posY = y - 50;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY -= 50;
        }
        posY = y + 50;
        while (encontrarPecaNaPosicao(x, posY)?.jogador === jogador) {
            contagemVertical++;
            posY += 50;
        }
        return contagemHorizontal >= 3 || contagemVertical >= 3;
    }
    
    function removerPeca(x, y) {
        const index = pecas.findIndex(peca => peca.x === x && peca.y === y);
        if (index !== -1) {
            pecas.splice(index, 1);
            desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
            pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador));
        } else {
            console.log("Peça ou posição não encontrada para remoção na posição:", x, y);
        }
    }

    let emModoCaptura = false;

    function iniciarCaptura() {
        emModoCaptura = true;
    }

    function capturarPecaEscolhida(x, y, jogador) {
        const inimigo = jogador === "Jogador" ? "IA" : "Jogador";
        const peca = encontrarPecaNaPosicao(x, y);
    
        if (peca && peca.jogador !== jogador) {
            removerPeca(x, y);
            exibirMensagem("Peça capturada!");
            emModoCaptura = false;
            jogadorAtual = 2;
            setTimeout(jogadaComputador, 500);
            return true;
        } else {
            exibirMensagem("Nenhuma peça inimiga nessa posição para capturar!");
            return false; 
        }

    }   
    
    function jogadorTemApenas3Pecas(jogador) {
        const pecasJogador = pecas.filter(peca => peca.jogador === jogador);
        return pecasJogador.length === 3;
    }
    
    function computadorTemApenas3Pecas() {
        const pecasComputador = pecas.filter(peca => peca.jogador === 2);
        return pecasComputador.length === 3;
    }

    
    function jogadaComputador() {
        if (fase === "drop") {
            const casasVazias = intersecoes.filter(casa => 
                !pecas.some(peca => peca.x === casa.x && peca.y === casa.y)
            );

            if (casasVazias.length > 0) {
                const indexAleatorio = Math.floor(Math.random() * casasVazias.length);
                const casaEscolhida = casasVazias[indexAleatorio];
                desenharPeca(casaEscolhida.x, casaEscolhida.y, 2);
                pecas.push({ x: casaEscolhida.x, y: casaEscolhida.y, jogador: 2 });
                pecasRestantesJogador2--;
                verificarFase();
                jogadorAtual = 1;
            }
        } else if (fase === "move") {
            const pecasComputador = pecas.filter(peca => peca.jogador === 2);
            const movimentoLivre = computadorTemApenas3Pecas();
            let jogadaFeita = false;
            if (pecasComputador.length === 0) return;
        
            while (!jogadaFeita && jogadorAtual === 2) {
                const pecaAleatoria = pecasComputador[Math.floor(Math.random() * pecasComputador.length)];
                const casasVazias = intersecoes.filter(casa => {
                    const vazia = posicaoEstaVazia(casa.x, casa.y);
                    const contiguas = movimentoLivre || casasSaoContiguas(pecaAleatoria.x, pecaAleatoria.y, casa.x, casa.y);
                    return vazia && contiguas;
                });
                if (casasVazias.length > 0) {
                    const novaCasa = casasVazias[Math.floor(Math.random() * casasVazias.length)];
                    pecaAleatoria.x = novaCasa.x;
                    pecaAleatoria.y = novaCasa.y;
        
                    desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
                    pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador));
                    const moinhoFormado = verificarSequencia175(novaCasa.x, novaCasa.y, jogadorAtual) || 
                        verificarSequencia125(novaCasa.x, novaCasa.y, jogadorAtual) || 
                        verificarSequencia75(novaCasa.x, novaCasa.y, jogadorAtual) || 
                        verificarSequencia225(novaCasa.x, novaCasa.y, jogadorAtual) || 
                        verificarSequencia50(novaCasa.x, novaCasa.y, jogadorAtual);
        
                    if (moinhoFormado) {
                        iniciarCaptura();
                        const casasInimigas = pecas.filter(peca => peca.jogador === 1);
                        if (casasInimigas.length > 0) {
                            const pecaInimiga = casasInimigas[Math.floor(Math.random() * casasInimigas.length)];
                            capturarPecaEscolhida(pecaInimiga.x, pecaInimiga.y, "IA");
                        }
                    }
                    jogadaFeita = true;
                    jogadorAtual = 1;
                } else {
                    pecasComputador.splice(pecasComputador.indexOf(pecaAleatoria), 1);
                    if (pecasComputador.length === 0) {
                        jogadaFeita = true;
                        jogadorAtual = 1;
                    }
                }
            }
        }
        
}

    //AI DIFICIL------------------------------------ 
    /*function jogadaComputador() {
        if (fase === "drop") {
            const casasVazias = intersecoes.filter(casa => 
                !pecas.some(peca => peca.x === casa.x && peca.y === casa.y)
            );
            let casaEscolhida = null;
            for (const casa of casasVazias) {
                pecas.push({ x: casa.x, y: casa.y, jogador: 2 });
                if (verificarSequencia175(casa.x, casa.y, 2) || verificarSequencia125(casa.x, casa.y, 2) ||
                    verificarSequencia75(casa.x, casa.y, 2) || verificarSequencia225(casa.x, casa.y, 2) ||
                    verificarSequencia50(casa.x, casa.y, 2)) {
                    casaEscolhida = casa; 
                }
                pecas.pop();
                if (casaEscolhida) break;
            }
            if (!casaEscolhida) {
                for (const casa of casasVazias) {
                    pecas.push({ x: casa.x, y: casa.y, jogador: 1 });
                    if (verificarSequencia175(casa.x, casa.y, 1) || verificarSequencia125(casa.x, casa.y, 1) ||
                        verificarSequencia75(casa.x, casa.y, 1) || verificarSequencia225(casa.x, casa.y, 1) ||
                        verificarSequencia50(casa.x, casa.y, 1)) {
                        casaEscolhida = casa;
                    }
                    pecas.pop(); 
                    if (casaEscolhida) break;
                }
            }

            if (!casaEscolhida && casasVazias.length > 0) {
                casaEscolhida = casasVazias[Math.floor(Math.random() * casasVazias.length)];
            }

            if (casaEscolhida) {
                desenharPeca(casaEscolhida.x, casaEscolhida.y, 2);
                pecas.push({ x: casaEscolhida.x, y: casaEscolhida.y, jogador: 2 });
                pecasRestantesJogador2--;
                verificarFase();
                jogadorAtual = 1;
            }
        } else if (fase === "move") {
            const pecasComputador = pecas.filter(peca => peca.jogador === 2);
            const movimentoLivre = pecasComputador.length === 3;

            let jogadaFeita = false;

            for (const peca of pecasComputador) {
                const casasPossiveis = intersecoes.filter(casa => {
                    const vazia = posicaoEstaVazia(casa.x, casa.y);
                    const contiguas = movimentoLivre || casasSaoContiguas(peca.x, peca.y, casa.x, casa.y);
                    return vazia && contiguas;
                });

                for (const novaCasa of casasPossiveis) {
                    const posicaoOriginal = { x: peca.x, y: peca.y };
                    peca.x = novaCasa.x;
                    peca.y = novaCasa.y;

                    if (verificarSequencia175(novaCasa.x, novaCasa.y, 2) || verificarSequencia125(novaCasa.x, novaCasa.y, 2) ||
                        verificarSequencia75(novaCasa.x, novaCasa.y, 2) || verificarSequencia225(novaCasa.x, novaCasa.y, 2) ||
                        verificarSequencia50(novaCasa.x, novaCasa.y, 2)) {
                        jogadaFeita = true;
                        desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
                        pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador));
                        iniciarCaptura();
                        const casasInimigas = pecas.filter(peca => peca.jogador === 1);
                        if (casasInimigas.length > 0) {
                            const pecaInimiga = casasInimigas[Math.floor(Math.random() * casasInimigas.length)];
                            capturarPecaEscolhida(pecaInimiga.x, pecaInimiga.y, "IA");
                        }
                        jogadorAtual = 1;
                        return;
                    }

                    peca.x = posicaoOriginal.x;
                    peca.y = posicaoOriginal.y;
                }
            }
            if (!jogadaFeita) {
                while (!jogadaFeita && jogadorAtual === 2) {
                    const pecaAleatoria = pecasComputador[Math.floor(Math.random() * pecasComputador.length)];

                    const casasVazias = intersecoes.filter(casa => {
                        const vazia = posicaoEstaVazia(casa.x, casa.y);
                        const contiguas = movimentoLivre || casasSaoContiguas(pecaAleatoria.x, pecaAleatoria.y, casa.x, casa.y);
                        return vazia && contiguas;
                    });

                    if (casasVazias.length > 0) {
                        const novaCasa = casasVazias[Math.floor(Math.random() * casasVazias.length)];
                        pecaAleatoria.x = novaCasa.x;
                        pecaAleatoria.y = novaCasa.y;
                        desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
                        pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador));
                        jogadorAtual = 1;
                        jogadaFeita = true;
                    }
                }
            }
        }
    }*/


    canvas.addEventListener("click", function(event) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const casaSelecionada = intersecoes.find(casa => 
            Math.sqrt((casa.x - x) ** 2 + (casa.y - y) ** 2) < 15
        );
    
        if (!casaSelecionada) return;
    
        if (emModoCaptura) {
            capturarPecaEscolhida(casaSelecionada.x, casaSelecionada.y, "Jogador");
            return;
        }
    
        if (fase === "drop") {
            if (posicaoEstaVazia(casaSelecionada.x, casaSelecionada.y)) {
                //console.log("test:", casaSelecionada.x, casaSelecionada.y, tamanhoTabuleiroSelect.value);
                const square = calcularSquare(casaSelecionada.x, casaSelecionada.y);
                //console.log("Square calculado:", square);
                const position= calcularPosition(casaSelecionada.x, casaSelecionada.y);
                console.log("Position calculado:", position);
                if (square === undefined) {
                    console.error("Erro: Square inválido.");
                    return;
                }
                const cell = { square: square, position: position };
                //console.log("Objeto Cell enviado para notify:", cell);
                if (multiplayer) {
                    pecasRestantesJogador1=18;
                    pecasRestantesJogador2=18;
                    //console.log("Nick:", nick);
                    //console.log("Password:", password);
                    //console.log("Game ID:", currentGameId);
                    //console.log("Cell recebido:", cell);
                    //const move = {square: cell.square, position: cell.position};
                    if (typeof cell.square === "number" && typeof cell.position === "number") {
                        //console.log("Preparando para notificar jogada:");
                        //console.log("Cell:", cell);
                        notify(nick, password, currentGameId, cell);
                        pecasRestantesJogador1--;
                        pecasRestantesJogador2--;
                        if(pecasRestantesJogador1 === 0 && pecasRestantesJogador2===0){
                            fase = "move";
                            exibirMensagem("Todas as peças foram colocadas! Fase de movimentação iniciada.");
                        }
                        
                    }else{
                        console.error("Erro: O objeto 'move' está mal formatado.", move);}

                    }
                else{
                    desenharPeca(casaSelecionada.x, casaSelecionada.y, 1);
                    pecas.push({ x: casaSelecionada.x, y: casaSelecionada.y, jogador: 1 });
                    pecasRestantesJogador1--;
                    verificarFase();
                    jogadorAtual = 2;
                    setTimeout(jogadaComputador, 500);
                }
            }
        } else if (fase === "move") {
            const movimentoLivre = jogadorTemApenas3Pecas(jogadorAtual);
    
            if (pecaSelecionada) {
                if (pecaSelecionada.x === casaSelecionada.x && pecaSelecionada.y === casaSelecionada.y) {
                    pecaSelecionada = null;
                    exibirMensagem("Seleção de peça anulada.");
                    return;
                }

                if (posicaoEstaVazia(casaSelecionada.x, casaSelecionada.y) &&
                    (movimentoLivre || casasSaoContiguas(pecaSelecionada.x, pecaSelecionada.y, casaSelecionada.x, casaSelecionada.y))) {
                    const fromSquare = calcularSquare(pecaSelecionada.x, pecaSelecionada.y);
                    const toSquare = calcularSquare(casaSelecionada.x, casaSelecionada.y);
                    const fromPosition= calcularPosition(pecaSelecionada.x, pecaSelecionada.y);
                    const toPosition= calcularPosition(casaSelecionada.x, casaSelecionada.y);
                    if (multiplayer) {
                        notify(nick, password, currentGameId, {
                        from: { square: fromSquare, position: fromPosition },
                        to: { square: toSquare, position: toPosition }});
                    }
                    else{
                        pecaSelecionada.x = casaSelecionada.x;
                        pecaSelecionada.y = casaSelecionada.y;
                        pecaSelecionada = null;
                        desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
                        pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador));
        
                        if (verificarSequencia175(casaSelecionada.x, casaSelecionada.y, jogadorAtual) || 
                            verificarSequencia125(casaSelecionada.x, casaSelecionada.y, jogadorAtual) || 
                            verificarSequencia75(casaSelecionada.x, casaSelecionada.y, jogadorAtual) || 
                            verificarSequencia225(casaSelecionada.x, casaSelecionada.y, jogadorAtual) || 
                            verificarSequencia50(casaSelecionada.x, casaSelecionada.y, jogadorAtual)) {
        
                            exibirMensagem("Moinho! Selecione uma peça inimiga para capturar.");
                            iniciarCaptura();
                            return;
                        } else {
                            jogadorAtual = 2;
                            setTimeout(jogadaComputador, 500);
                        }
        
                        verificarDerrota();
                        verificarEmpate();
                        verificarJogadaValida();
                    }
                } else {
                    pecaSelecionada = null;
                    desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
                    pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador));
                    exibirMensagem("Jogada inválida.");
                }
            } else {
                const pecaNaPosicao = encontrarPecaNaPosicao(casaSelecionada.x, casaSelecionada.y);
                if (pecaNaPosicao && pecaNaPosicao.jogador === jogadorAtual) {
                    pecaSelecionada = pecaNaPosicao;
    

                    desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
                    pecas.forEach(peca => desenharPeca(peca.x, peca.y, peca.jogador, peca === pecaSelecionada));
                }
            }
        }
    });
    

    function verificarDerrota() {
        const pecasJogador1 = pecas.filter(peca => peca.jogador === 1);
        const pecasJogador2 = pecas.filter(peca => peca.jogador === 2);

        if (pecasJogador1.length <= 2) {
            exibirMensagem("Jogador 2 venceu!");
            incrementarVitoriaComputador
            terminarJogo();
        } else if (pecasJogador2.length <= 2) {
            exibirMensagem("Jogador 1 venceu!");
            incrementarVitoriaHumano()
            terminarJogo();
        }
    } 

    let contagemJogadas = 0; 

    function verificarEmpate() {
        const pecasJogador1 = pecas.filter(peca => peca.jogador === 1);
        const pecasJogador2 = pecas.filter(peca => peca.jogador === 2);


        if (pecasJogador1.length === 3 && pecasJogador2.length === 3) {
            contagemJogadas++;
            if (contagemJogadas >= 10) {
                exibirMensagem("Empate! Nenhum vencedor após 10 jogadas.");
                terminarJogo();
            }
        }
    }

    function verificarJogadaValida() {
        const casasVazias = intersecoes.filter(casa => 
            !pecas.some(peca => peca.x === casa.x && peca.y === casa.y)
        );
        const jogadasValidasJogador1 = pecas.filter(peca => peca.jogador === 1).some(peca => {
            return casasVazias.some(casa => casasSaoContiguas(peca.x, peca.y, casa.x, casa.y));
        });
    
        const jogadasValidasJogador2 = pecas.filter(peca => peca.jogador === 2).some(peca => {
            return casasVazias.some(casa => casasSaoContiguas(peca.x, peca.y, casa.x, casa.y));
        });
        if (!jogadasValidasJogador1 && !jogadasValidasJogador2) {
            exibirMensagem("Empate! Nenhum movimento válido restante.");
            terminarJogo();
        }
    }

    function terminarJogo() {
        exibirMensagem("O jogo terminou!");
        setTimeout(reiniciarJogo, 2000);
    }

    function limparTabuleiro() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function reiniciarJogo() {
        limparTabuleiro();
        pecas = [];
        pecasRestantesJogador1 = 9;
        pecasRestantesJogador2 = 9; 
        fase = "drop";
        contagemJogadas = 0;
        desenharTabuleiro(parseInt(tamanhoTabuleiroSelect.value, 10));
        jogadorAtual = 1;
    }

    tamanhoTabuleiroSelect.addEventListener("change", function() {
        const numQuadrados = parseInt(tamanhoTabuleiroSelect.value, 10);
        iniciarJogo(numQuadrados);
    });

    iniciarJogo(parseInt(tamanhoTabuleiroSelect.value, 10));    
    
});
