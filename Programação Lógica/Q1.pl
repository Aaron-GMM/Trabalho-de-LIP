% Questao 1 - Grafo simples nao orientado de estacoes de metro

conexao(estacao1, estacao2).
conexao(estacao2, estacao3).
conexao(estacao3, estacao4).
conexao(estacao4, estacao5).
conexao(estacao2, estacao5).

% Verifica se duas estacoes sao diretamente ligadas (nao orientado)
ligada(A, B) :- conexao(A, B).
ligada(A, B) :- conexao(B, A).

% Predicados auxiliares para calculo de grau e menor vizinhanca
grau(Estacao, N) :-
    findall(V, ligada(Estacao, V), Vizinhos),
    sort(Vizinhos, Unicos),
    length(Unicos, N).

todas_estacoes(Estacoes) :-
    findall(E, (conexao(E, _) ; conexao(_, E)), Lista),
    sort(Lista, Estacoes).

menor_grau([E], G) :-
    grau(E, G).
menor_grau([E1, E2 | Resto], Min) :-
    grau(E1, G1),
    menor_grau([E2 | Resto], GResto),
    Min is min(G1, GResto).

menor_vizinhanca_lista(Estacoes, X) :-
    Estacoes \= [],
    menor_grau(Estacoes, Min),
    member(X, Estacoes),
    grau(X, Min).

% Verifica a estacao com menor numero de ligacoes diretas (menor grau)
menor_vizinhanca(Estacoes, X) :-
    var(Estacoes), !,
    todas_estacoes(Estacoes),
    menor_vizinhanca_lista(Estacoes, X).
menor_vizinhanca(Estacoes, X) :-
    menor_vizinhanca_lista(Estacoes, X).

% Verifica se existe percurso entre duas estacoes (DFS com controle de visitados)
existe_caminho(A, B) :-
    nonvar(A), nonvar(B), !,
    once(caminho(A, B, [A])).
existe_caminho(A, B) :-
    caminho(A, B, [A]).

caminho(Atual, Destino, Visitados) :-
    ligada(Atual, Destino),
    \+ member(Destino, Visitados).
caminho(Atual, Destino, Visitados) :-
    ligada(Atual, Prox),
    \+ member(Prox, Visitados),
    caminho(Prox, Destino, [Prox | Visitados]).
