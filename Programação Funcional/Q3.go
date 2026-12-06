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

func contem(alvo int, xs []int) bool {
	if len(xs) == 0 {
		return false
	}
	if xs[0] == alvo {
		return true
	}
	return contem(alvo, xs[1:])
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

func filtrarParesFreq3(todos []int, idx int) []string {
	if idx >= len(todos) {
		return []string{}
	}
	if todos[idx]%2 == 0 && contar(todos[idx], todos) >= 3 && !contem(todos[idx], todos[:idx]) {
		return append([]string{strconv.Itoa(todos[idx])}, filtrarParesFreq3(todos, idx+1)...)
	}
	return filtrarParesFreq3(todos, idx+1)
}

func resolver(nums []int) string {
	return strings.Join(filtrarParesFreq3(nums, 0), " ")
}

func main() {
	fmt.Print(resolver(parseInts(strings.Fields(lerLinha()))))
}
