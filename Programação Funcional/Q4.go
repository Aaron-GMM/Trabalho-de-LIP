package main

import (
	"bufio"
	"fmt"
	"math"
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

func parseFloats(tokens []string) []float64 {
	if len(tokens) == 0 {
		return []float64{}
	}
	return append([]float64{primeiro(strconv.ParseFloat(tokens[0], 64))}, parseFloats(tokens[1:])...)
}

func menor(xs []float64) float64 {
	if len(xs) == 1 {
		return xs[0]
	}
	return math.Min(xs[0], menor(xs[1:]))
}

func somaLogs(xs []float64) float64 {
	if len(xs) == 0 {
		return 0
	}
	return math.Log(xs[0]) + somaLogs(xs[1:])
}

func mediaGeometrica(xs []float64) float64 {
	return math.Exp(somaLogs(xs) / float64(len(xs)))
}

func formatar(v float64) string {
	return strconv.FormatFloat(v, 'g', 12, 64)
}

func resolver(nums []float64) string {
	if len(nums) == 0 {
		return ""
	}
	return formatar(menor(nums)) + " " + formatar(mediaGeometrica(nums))
}

func main() {
	fmt.Print(resolver(parseFloats(strings.Fields(lerLinha()))))
}
