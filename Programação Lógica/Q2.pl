% Questao 2 - Predicados genericos sobre listas (sem usar o modulo lists)

% adiciona_fim(X, L1, L2): L2 e a lista L1 com X acrescentado ao final
adiciona_fim(X, [], [X]).
adiciona_fim(X, [H | T], [H | R]) :-
    adiciona_fim(X, T, R).

% remove_todos(X, L1, L2): L2 e a lista L1 sem nenhuma ocorrencia de X
remove_todos(_, [], []).
remove_todos(X, [X | T], R) :-
    remove_todos(X, T, R).
remove_todos(X, [H | T], [H | R]) :-
    H \= X,
    remove_todos(X, T, R).

% inverte_lista(L1, L2): L2 e a lista L1 com a ordem dos elementos invertida
inverte_lista(L1, L2) :-
    var(L1), nonvar(L2), !,
    inverte_aux(L2, [], L1).
inverte_lista(L1, L2) :-
    inverte_aux(L1, [], L2).

inverte_aux([], Acc, Acc).
inverte_aux([H | T], Acc, R) :-
    inverte_aux(T, [H | Acc], R).

% conta_ocorrencias(X, L, N): N e o numero de ocorrencias de X em L
conta_ocorrencias(_, [], 0).
conta_ocorrencias(X, [X | T], N) :-
    conta_ocorrencias(X, T, N1),
    N is N1 + 1.
conta_ocorrencias(X, [H | T], N) :-
    H \= X,
    conta_ocorrencias(X, T, N).

% ultimo(X, L): X e o ultimo elemento da lista L
ultimo(X, [X]).
ultimo(X, [_, H2 | T]) :-
    ultimo(X, [H2 | T]).
