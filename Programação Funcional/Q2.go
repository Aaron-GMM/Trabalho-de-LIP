package main

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"
)

func primeiro[A, B any](a A, _ B) A {
	return a
}

func lerLinha() string {
	return primeiro(bufio.NewReader(os.Stdin).ReadString('\n'))
}

func parseInts(tokens []string) []int {
	if len(tokens) == 0 {
		return []int{}
	}
	return append([]int{primeiro(strconv.Atoi(tokens[0]))}, parseInts(tokens[1:])...)
}

func contar(alvo int, xs []int) int {
	if len(xs) == 0 {
		return 0
	}
	if xs[0] == alvo {
		return 1 + contar(alvo, xs[1:])
	}
	return contar(alvo, xs[1:])
}

func filtrarUnicos(atual []int, todos []int) []string {
	if len(atual) == 0 {
		return []string{}
	}
	if contar(atual[0], todos) == 1 {
		return append([]string{strconv.Itoa(atual[0])}, filtrarUnicos(atual[1:], todos)...)
	}
	return filtrarUnicos(atual[1:], todos)
}

func resolver(nums []int) string {
	return strings.Join(filtrarUnicos(nums, nums), " ")
}

func main() {
	fmt.Print(resolver(parseInts(strings.Fields(lerLinha()))))
}
