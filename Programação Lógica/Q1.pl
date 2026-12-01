conexao(estacao1,estacao2).
conexao(estacao2,estacao3).
conexao(estacao3,estacao4).
conexao(estacao2,estacao5).

ligada(A,B):-conexao(A,B).
ligada(A,B):-conexao(B,A).

grau(Estacao, N) :-
    findall(V, ligada(Estacao, V), Vizinhos),
    sort(Vizinhos, Unicos),
    length(Unicos, N).

menor_grau([E], G) :-
    grau(E, G).
menor_grau([E1, E2 | Resto], Min) :-
    grau(E1, G1),
    menor_grau([E2 | Resto], GResto),
    Min is min(G1, GResto).

menor_vizinhanca(Estacoes, X) :-
    menor_grau(Estacoes, Min),
    member(X, Estacoes),
    grau(X, Min).