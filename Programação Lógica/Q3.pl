% Questao 3 - Familia Almeida

% a) Relacoes de progenitor(X, Y): X e progenitor de Y

% Antonio e Beatriz sao pais de Rafael e Juliana
progenitor(antonio, rafael).
progenitor(antonio, juliana).
progenitor(beatriz, rafael).
progenitor(beatriz, juliana).

% Rafael e Camila sao pais de Felipe e Clara
progenitor(rafael, felipe).
progenitor(rafael, clara).
progenitor(camila, felipe).
progenitor(camila, clara).

% Juliana e Marcos sao pais de Helena
progenitor(juliana, helena).
progenitor(marcos, helena).

% Felipe e Helena sao pais de Miguel
progenitor(felipe, miguel).
progenitor(helena, miguel).

% b) Genero

masculino(antonio).
masculino(rafael).
masculino(marcos).
masculino(felipe).
masculino(miguel).

feminino(beatriz).
feminino(juliana).
feminino(camila).
feminino(clara).
feminino(helena).

% Auxiliar: X e Y sao irmaos (compartilham progenitor e sao pessoas diferentes)
irmaos(X, Y) :-
    progenitor(P, X),
    progenitor(P, Y),
    X \= Y.

% Irmao e irma
irmao(X, Y) :-
    masculino(X),
    irmaos(X, Y).

irma(X, Y) :-
    feminino(X),
    irmaos(X, Y).

% Pai e mae
pai(X, Y) :-
    masculino(X),
    progenitor(X, Y).

mae(X, Y) :-
    feminino(X),
    progenitor(X, Y).

% Avo masculino (avou) e avo feminino (avo)
avou(X, Y) :-
    masculino(X),
    progenitor(X, Z),
    progenitor(Z, Y).

avo(X, Y) :-
    feminino(X),
    progenitor(X, Z),
    progenitor(Z, Y).

% Tio e tia
tio(X, Y) :-
    progenitor(P, Y),
    irmao(X, P).

tia(X, Y) :-
    progenitor(P, Y),
    irma(X, P).

% Primo e prima
primo(X, Y) :-
    masculino(X),
    progenitor(P1, X),
    progenitor(P2, Y),
    irmaos(P1, P2),
    X \= Y.

prima(X, Y) :-
    feminino(X),
    progenitor(P1, X),
    progenitor(P2, Y),
    irmaos(P1, P2),
    X \= Y.

% Descendente: X descende de Y (Y e ancestral de X)
descendente(X, Y) :-
    progenitor(Y, X).
descendente(X, Y) :-
    progenitor(Y, Z),
    descendente(X, Z).
